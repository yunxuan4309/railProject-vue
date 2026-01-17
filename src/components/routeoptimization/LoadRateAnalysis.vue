<template>
  <div class="load-rate-analysis">
    <h3>区间每小时满载率分析</h3>
    
    <div class="query-form">
      <el-form :model="queryParams" inline>
        <el-form-item label="统计日期">
          <el-date-picker
            v-model="queryParams.flowDate"
            type="date"
            placeholder="选择统计日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        
        <el-form-item label="线路编码">
          <el-input v-model="queryParams.lineCode" placeholder="请输入线路编码" />
        </el-form-item>
        
        <el-form-item label="起始站点">
          <el-select v-model="queryParams.startStationName" placeholder="请选择起始站点" clearable>
            <el-option
              v-for="station in availableStations"
              :key="station.id"
              :label="station.name"
              :value="station.name"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="终点站点">
          <el-select v-model="queryParams.endStationName" placeholder="请选择终点站点" clearable>
            <el-option
              v-for="station in availableStations"
              :key="station.id"
              :label="station.name"
              :value="station.name"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="开始小时">
          <el-input-number
            v-model="queryParams.startHour"
            :min="0"
            :max="23"
            placeholder="0-23"
          />
        </el-form-item>
        
        <el-form-item label="结束小时">
          <el-input-number
            v-model="queryParams.endHour"
            :min="0"
            :max="23"
            placeholder="0-23"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <div class="result-table">
      <el-table
        :data="tableData"
        :loading="loading"
        style="width: 100%"
        border
      >
        <el-table-column prop="lineCode" label="线路编码" width="120" />
        <el-table-column prop="startStationName" label="起始站" width="120" />
        <el-table-column prop="endStationName" label="终点站" width="120" />
        <el-table-column prop="timeRange" label="时间范围" width="120" />
        <el-table-column prop="passengerCount" label="客流量" width="100" />
        <el-table-column prop="trainCapacity" label="列车运力" width="100" />
        <el-table-column prop="loadRate" label="满载率(%)" width="120">
          <template #default="{ row }">
            <el-tag :type="getLoadRateType(row.loadRate)">
              {{ row.loadRate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="trainType" label="列车类型" width="120" />
        <el-table-column prop="trainNumber" label="车次" width="120" />
      </el-table>
      
      <!-- 无数据提示 -->
      <div v-if="noData && !loading" class="no-data-message">
        <el-empty description="没有这样的数据，请更换查询条件" :image-size="100" />
      </div>
      
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        class="pagination"
        style="margin-top: 20px; text-align: right"
      />
    </div>
  </div>
</template>

<script>
import { getHourlyLoadRate } from '@/api/loadrate.js';
import { ElMessage } from 'element-plus';

export default {
  name: 'LoadRateAnalysis',
  data() {
    return {
      loading: false,
      tableData: [],
      total: 0,
      currentPage: 1,
      pageSize: 10,
      noData: false,
      queryParams: {
        flowDate: '2015-01-01',  // 设置默认日期为2015-01-01
        lineCode: '',
        startStationName: '',
        endStationName: '',
        startHour: null,
        endHour: null,
        page: 1,
        size: 10
      },
      // 预定义的站点列表
      availableStations: [
        { id: 1, name: '重庆北' },
        { id: 2, name: '成都东' },
        { id: 3, name: '成都' },
        { id: 4, name: '遂宁' },
        { id: 5, name: '合川' },
        { id: 6, name: '潼南' },
        { id: 7, name: '大英东' }
      ]
    };
  },
  mounted() {
    this.fetchLoadRateData();
  },
  methods: {
    // 获取满载率数据
    async fetchLoadRateData() {
      this.loading = true;
      try {
        // 构建请求参数，使用与当前分页状态一致的参数
        const params = {
          flowDate: this.queryParams.flowDate,
          lineCode: this.queryParams.lineCode,
          startStationName: this.queryParams.startStationName,
          endStationName: this.queryParams.endStationName,
          startHour: this.queryParams.startHour,
          endHour: this.queryParams.endHour,
          page: this.currentPage,
          size: this.pageSize
        };
        
        // 过滤掉空值参数，但保留分页参数
        Object.keys(params).forEach(key => {
          if (params[key] === null || params[key] === '') {
            if (key !== 'page' && key !== 'size') { // 不删除分页参数
              delete params[key];
            }
          }
        });
        
        const response = await getHourlyLoadRate(params);
        if (response.success) {
          // 根据新的接口文档，后端现在返回标准的分页对象
          if (response.data && response.data.records !== undefined) {
            // 后端返回标准分页对象 { records: [], total: 100, current: 1, size: 10, ... }
            this.tableData = response.data.records || [];
            this.total = response.data.total || 0;
            this.currentPage = response.data.current || 1;
            this.pageSize = response.data.size || 10;
          } else {
            // 其他情况，数据为空
            this.tableData = [];
            this.total = 0;
            this.currentPage = 1;
            this.pageSize = 10;
          }
          
          // 检查是否有数据返回
          this.noData = !this.tableData || this.tableData.length === 0;
        } else {
          console.error('获取满载率数据失败:', response.message);
          this.$message.error(response.message || '获取满载率数据失败');
          this.noData = true;
          this.total = 0;
          this.tableData = [];
        }
      } catch (error) {
        console.error('获取满载率数据异常:', error);
        ElMessage.error('获取满载率数据异常');
        this.noData = true;
        this.total = 0;
        this.tableData = [];
      } finally {
        this.loading = false;
      }
    },
    
    // 查询按钮操作
    handleQuery() {
      this.currentPage = 1; // 查询时重置到第一页
      this.fetchLoadRateData();
    },
    
    // 重置查询条件
    resetQuery() {
      this.queryParams = {
        flowDate: '2015-01-01',  // 重置时也设置为默认日期
        lineCode: '',
        startStationName: '',
        endStationName: '',
        startHour: null,
        endHour: null,
        page: 1,
        size: 10
      };
      this.currentPage = 1;
      this.pageSize = 10;
      this.fetchLoadRateData();
    },
    
    // 每页条数改变
    async handleSizeChange(newSize) {
      this.pageSize = newSize;
      this.currentPage = 1; // 改变每页显示数量时回到第一页
      await this.fetchLoadRateData();
    },
    
    // 当前页改变
    async handleCurrentChange(newPage) {
      this.currentPage = newPage;
      await this.fetchLoadRateData();
    },
    
    // 根据满载率返回标签类型
    getLoadRateType(loadRate) {
      if (loadRate >= 100) {
        return 'danger'; // 超载
      } else if (loadRate >= 80) {
        return 'warning'; // 高负载
      } else {
        return 'success'; // 正常
      }
    }
  }
};
</script>

<style scoped>
.load-rate-analysis {
  padding: 20px;
}

.query-form {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.result-table {
  margin-top: 20px;
}

.pagination {
  margin-top: 1.5rem;
  text-align: center;
}

.no-data-message {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem 0;
  min-height: 200px;
}
</style>