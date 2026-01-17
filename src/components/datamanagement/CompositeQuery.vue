<template>
  <div class="composite-query-section">
    <h3>票务组合查询</h3>
    <el-form :model="queryForm" label-width="120px" class="query-form">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="开始日期">
            <el-date-picker
              v-model="queryForm.startDate"
              type="date"
              placeholder="选择开始日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="结束日期">
            <el-date-picker
              v-model="queryForm.endDate"
              type="date"
              placeholder="选择结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="列车车次">
            <el-input v-model="queryForm.trainNumber" placeholder="请输入列车车次，如G1234" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="起点站名称">
            <el-select
              v-model="queryForm.originStation"
              placeholder="请选择起点站"
              clearable
              filterable
              style="width: 100%"
            >
              <el-option
                v-for="station in stationOptions"
                :key="station.code"
                :label="station.name"
                :value="station.name"
              >
                {{ station.name }}
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="终到站名称">
            <el-select
              v-model="queryForm.destStation"
              placeholder="请选择终到站"
              clearable
              filterable
              style="width: 100%"
            >
              <el-option
                v-for="station in stationOptions"
                :key="station.code"
                :label="station.name"
                :value="station.name"
              >
                {{ station.name }}
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="车票类型">
            <el-select
              v-model="queryForm.ticketType"
              placeholder="请选择车票类型"
              clearable
              filterable
              style="width: 100%"
            >
              <el-option
                v-for="type in ticketTypes"
                :key="type"
                :label="type"
                :value="type"
              >
                {{ type }}
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="列车类型">
            <el-select
              v-model="queryForm.trainType"
              placeholder="请选择列车类型"
              clearable
              style="width: 100%"
            >
              <el-option
                v-for="type in trainTypes"
                :key="type"
                :label="type"
                :value="type"
              >
                {{ type }}
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="座位类型">
            <el-select
              v-model="queryForm.seatTypeCode"
              placeholder="请选择座位类型"
              clearable
              style="width: 100%"
            >
              <el-option
                v-for="type in seatTypes"
                :key="type"
                :label="type"
                :value="type"
              >
                {{ type }}
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="页码/页大小">
            <el-row :gutter="10">
              <el-col :span="12">
                <el-input v-model="queryForm.current" placeholder="当前页码" type="number" />
              </el-col>
              <el-col :span="12">
                <el-input v-model="queryForm.size" placeholder="每页记录数" type="number" />
              </el-col>
            </el-row>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item>
            <el-button type="primary" @click="executeQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
            <el-button type="success" @click="exportData">导出</el-button>
            <el-popover
              placement="top-start"
              title="票务组合查询说明"
              width="400"
              trigger="hover"
            >
              <template #reference>
                <el-button>帮助</el-button>
              </template>
              <div class="help-content">
                <p><strong>查询说明：</strong></p>
                <ul>
                  <li>日期范围：开始日期和结束日期，格式为yyyy-MM-dd</li>
                  <li>列车车次：如G1234，支持模糊匹配</li>
                  <li>站点名称：从下拉列表中选择（重庆北、成都东、成都、遂宁、合川、潼南、大英东）</li>
                  <li>车票类型：从下拉列表中选择</li>
                  <li>列车类型：包括高铁、城际、普速</li>
                  <li>座位类型：包括一等座、二等座、商务座等</li>
                  <li>默认分页：当前页为第1页，每页10条记录</li>
                  <li>返回结果按乘车日期和出发时间降序排列</li>
                </ul>
              </div>
            </el-popover>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <div class="query-results">
      <el-table :data="queryResults" style="width: 100%" stripe :loading="loading">
        <el-table-column prop="ticketId" label="车票ID" width="180" />
        <el-table-column prop="trainCode" label="列车编码" width="100" />
        <el-table-column prop="trainNumber" label="车次" width="100" />
        <el-table-column prop="originStation" label="起点站" width="120" />
        <el-table-column prop="destStation" label="终到站" width="120" />
        <el-table-column prop="departTime" label="出发时间" width="120" />
        <el-table-column prop="ticketType" label="票种类型" width="100" />
        <el-table-column prop="seatTypeCode" label="座位类型" width="100" />
        <el-table-column prop="trainCompanyCode" label="列车公司" width="120" />
        <el-table-column prop="ticketPrice" label="票价" width="100">
          <template #default="{ row }">
            ¥{{ row.ticketPrice }}
          </template>
        </el-table-column>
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
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { queryTicketData, getTicketTypes, getSeatTypes, getTrainTypes } from '@/api/ticket.js'  // 导入票务查询API

const props = defineProps({
  // queryForm现在只包含查询条件，不包含分页参数
  queryForm: {
    type: Object,
    default: () => ({
      startDate: '',
      endDate: '',
      trainNumber: '',
      originStation: '',
      destStation: '',
      ticketType: '',
      trainType: '',
      trainTypeCode: '',
      seatTypeCode: '',
      current: 1,
      size: 10
    })
  },
  // 查询结果，从API响应的data.records获取
  queryResults: {
    type: Array,
    default: () => []
  },
  // 当前页码
  currentPage: {
    type: Number,
    default: 1
  },
  // 每页记录数
  pageSize: {
    type: Number,
    default: 10
  },
  // 总记录数，从API响应的data.total获取
  total: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['execute-query', 'reset-query', 'export-data', 'handle-size-change', 'handle-current-change', 'error'])

// 创建响应式数据
const localQueryForm = ref({ ...props.queryForm })
// 添加loading状态
const loading = ref(false)
// 添加无数据状态
const noData = ref(false)

// 选项列表
const ticketTypes = ref([])
const seatTypes = ref([])
const trainTypes = ref([])

// 预定义的站点列表
const stationOptions = ref([
  { name: '重庆北', code: 'cqbei' },
  { name: '成都东', code: 'cdeast' },
  { name: '成都', code: 'chengdu' },
  { name: '遂宁', code: 'suining' },
  { name: '合川', code: 'hechuan' },
  { name: '潼南', code: 'tongnan' },
  { name: '大英东', code: 'dayingdong' }
])

// 监听 props 变化
watch(() => props.queryForm, (newVal) => {
  localQueryForm.value = { ...newVal }
})

// 监听 currentPage 变化，更新 localQueryForm
watch(() => props.currentPage, (newVal) => {
  localQueryForm.value.current = newVal
})

// 监听 pageSize 变化，更新 localQueryForm  
watch(() => props.pageSize, (newVal) => {
  localQueryForm.value.size = newVal
})

// 初始化选项列表
onMounted(async () => {
  await loadOptions()
})

// 加载选项列表
const loadOptions = async () => {
  try {
    const [ticketTypesRes, seatTypesRes, trainTypesRes] = await Promise.all([
      getTicketTypes(),
      getSeatTypes(),
      getTrainTypes()
    ])
    
    if (ticketTypesRes.success) {
      ticketTypes.value = ticketTypesRes.data || []
    }
    
    if (seatTypesRes.success) {
      seatTypes.value = seatTypesRes.data || []
    }
    
    if (trainTypesRes.success) {
      trainTypes.value = trainTypesRes.data || []
    }
  } catch (error) {
    console.error('加载选项列表失败:', error)
  }
}

const executeQuery = async () => {
  loading.value = true
  try {
    // 调用票务查询API
    const response = await queryTicketData(localQueryForm.value)
    if (response.success) {
      // 检查是否有数据返回
      if (response.data && response.data.records && response.data.records.length > 0) {
        noData.value = false; // 有数据
      } else {
        noData.value = true; // 没有数据
      }
      // 更新查询结果
      emit('execute-query', localQueryForm.value, response.data)
    } else {
      console.error('查询失败:', response.message)
      noData.value = true; // 查询失败也视为无有效数据
    }
  } catch (error) {
    console.error('查询出错:', error)
    noData.value = true; // 发生错误也显示无数据提示
    // 发出错误事件，以便父组件处理
    emit('error', error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  localQueryForm.value = {
    startDate: '',
    endDate: '',
    trainNumber: '',
    originStation: '',
    destStation: '',
    ticketType: '',
    trainType: '',
    trainTypeCode: '',
    seatTypeCode: '',
    current: 1,
    size: 10
  };
  emit('reset-query')
}

const exportData = () => {
  emit('export-data')
}

const handleSizeChange = (val) => {
  localQueryForm.value.size = val;
  // 通知父组件分页大小已更改，父组件将自动触发查询
  emit('handle-size-change', val)
}

const handleCurrentChange = (val) => {
  localQueryForm.value.current = val;
  // 通知父组件当前页已更改，父组件将自动触发查询
  emit('handle-current-change', val)
}
</script>

<style scoped>
.query-form {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-bottom: 1.5rem;
}

.query-results {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 1.5rem;
}

.pagination {
  margin-top: 1.5rem;
  text-align: center;
}

.help-content {
  max-height: 300px;
  overflow-y: auto;
}

.help-content ul {
  padding-left: 20px;
  margin: 10px 0;
}

.help-content li {
  margin-bottom: 8px;
  line-height: 1.5;
}

.no-data-message {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem 0;
  min-height: 200px;
}
</style>