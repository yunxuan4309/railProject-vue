<template>
  <div class="station-ranking">
    <div class="header-section">
      <h3><el-icon><TrendCharts /></el-icon> 站点客流排名</h3>
      <div class="date-controls">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          class="date-range-picker"
        />
        <el-button type="primary" @click="fetchStationRanking" :loading="loading">查询</el-button>
      </div>
    </div>

    <div class="content-section">
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span>站点客流统计前20名</span>
          </div>
        </template>
        <el-table 
          :data="stationRankingData" 
          stripe 
          style="width: 100%"
          :loading="loading"
          empty-text="暂无数据，请先选择日期并查询">
          <el-table-column prop="siteName" label="站点名称" width="200" />
          <el-table-column prop="totalPassengerCount" label="客流量" width="120">
            <template #default="{ row }">
              {{ formatNumber(row.totalPassengerCount) }}
            </template>
          </el-table-column>
          <el-table-column prop="boardingCount" label="上客量" width="120">
            <template #default="{ row }">
              {{ formatNumber(row.boardingCount) }}
            </template>
          </el-table-column>
          <el-table-column prop="alightingCount" label="下客量" width="120">
            <template #default="{ row }">
              {{ formatNumber(row.alightingCount) }}
            </template>
          </el-table-column>
          <el-table-column label="排名" width="100">
            <template #default="{ $index }">
              <el-tag :type="getRankType($index)">
                {{ $index + 1 }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts } from '@element-plus/icons-vue'
import { getTop20StationsByDate } from '../../api/stationpassengerflow.js'

const loading = ref(false)
const dateRange = ref([])
const stationRankingData = ref([])

// 默认使用2015-01-01开始和2015-01-02结束
dateRange.value = ['2015-01-01', '2015-01-02']

/**
 * 获取站点排名数据
 */
const fetchStationRanking = async () => {
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.warning('请选择开始和结束日期')
    return
  }

  const [startDate, endDate] = dateRange.value
  const params = {
    startDate,
    endDate
  }

  loading.value = true
  try {
    const response = await getTop20StationsByDate(params)

    if (response.success) {
      stationRankingData.value = response.data || []
    } else {
      console.error('获取站点客流排名失败:', response.message)
      ElMessage.error(response.message || '获取站点客流排名失败')
      stationRankingData.value = []
    }
  } catch (error) {
    console.error('获取站点排名数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

/**
 * 数字格式化（千分位）
 */
const formatNumber = (num) => {
  if (!num) return 0
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * 根据排名获取标签类型
 */
const getRankType = (index) => {
  if (index === 0) return 'danger' // 第一名使用红色
  if (index === 1) return 'warning' // 第二名使用橙色
  if (index === 2) return 'primary' // 第三名使用蓝色
  return 'info' // 其他使用灰色
}

// 页面加载时获取默认日期的数据
onMounted(() => {
  fetchStationRanking()
})
</script>

<style scoped>
.station-ranking {
  margin-top: 2rem;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.header-section h3 {
  display: flex;
  align-items: center;
  color: #1890ff;
  font-weight: 600;
  font-size: 1.2rem;
}

.header-section h3 .el-icon {
  margin-right: 0.5rem;
}

.date-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.date-range-picker {
  width: 300px;
}

.content-section {
  margin-top: 1rem;
}

.table-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1890ff;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .date-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  .date-range-picker {
    width: 60%;
  }
}
</style>