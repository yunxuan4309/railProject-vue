<template>
  <div class="od-analysis">
    <!-- 短期客流预测部分 -->
    <div class="prediction-section">
      <div class="section-header">
        <h3>短期客流预测</h3>
        <div class="prediction-controls">
          <el-select v-model="localPredictionModel" placeholder="预测模型" class="model-filter">
            <el-option label="移动平均算法" value="movingAverage" />
            <el-option label="周期性分析算法" value="periodicity" />
          </el-select>
          <el-select v-model="selectedSiteId" placeholder="选择站点" class="site-filter" clearable>
            <el-option
              v-for="station in uniqueStations"
              :key="station.id"
              :label="station.name"
              :value="station.id"
            >
            </el-option>
          </el-select>
          <el-date-picker
            v-model="predictionDate"
            type="date"
            placeholder="选择预测日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="date-picker"
          />
          <el-button type="primary" @click="fetchPredictionData" :loading="predictionLoading">预测</el-button>
          <el-button type="warning" @click="openAlertSettings">告警设置</el-button>
        </div>
      </div>

      <el-card class="prediction-card">
        <template #header>
          <div class="chart-header">
            <el-icon><TrendCharts /></el-icon>
            <span>客流预测图表</span>
          </div>
        </template>
        <div class="prediction-container">
          <div class="prediction-layout">
            <div class="prediction-table-section">
              <div v-if="predictionData && predictionData.length > 0" class="prediction-results">
                <el-table 
                  :data="predictionData" 
                  stripe 
                  style="width: 100%"
                  :loading="predictionLoading">
                  <el-table-column label="站点名称" width="150">
                    <template #default="{ row }">
                      {{ row.siteName || getStationNameById(row.siteId) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="predictionDate" label="预测日期" width="120" />
                  <el-table-column prop="predictionTime" label="预测时段" width="120" />
                  <el-table-column prop="predictedBoardingCount" label="预测上客量" width="120" />
                  <el-table-column prop="predictedAlightingCount" label="预测下客量" width="120" />
                  <el-table-column prop="predictedTotalFlow" label="预测总客流" width="120" />
                  <el-table-column prop="predictionMethod" label="预测方法" width="150" />
                  <el-table-column prop="accuracy" label="准确度" width="100">
                    <template #default="{ row }">
                      {{ (row.accuracy * 100).toFixed(2) }}%
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <div v-else class="prediction-placeholder">
                <el-icon><TrendCharts /></el-icon>
                <p>客流预测图表区域</p>
                <small>请先选择站点和预测日期，然后点击预测按钮</small>
              </div>
            </div>
            
            <!-- 预测数据统计摘要 -->
            <div class="prediction-summary-section">
              <el-card class="summary-card">
                <template #header>
                  <div class="summary-header">
                    <span>预测数据统计摘要</span>
                  </div>
                </template>
                <div class="summary-content">
                  <div class="summary-item">
                    <span class="summary-label">平均预测上客量:</span>
                    <span class="summary-value">{{ averageBoardingCount }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">平均预测下客量:</span>
                    <span class="summary-value">{{ averageAlightingCount }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">平均预测总客流:</span>
                    <span class="summary-value">{{ averageTotalFlow }}</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">平均预测准确度:</span>
                    <span class="summary-value">{{ averageAccuracy }}%</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-label">预测数据条数:</span>
                    <span class="summary-value">{{ predictionData.length }}</span>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- OD热力图部分 -->
    <div class="od-heatmap">
      <div class="header-section">
        <h3><el-icon><Histogram /></el-icon> OD热力图分析</h3>
        <div class="controls">
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="date-picker"
          />
          <el-button type="primary" @click="fetchODHeatmapData" :loading="loading">查询</el-button>
        </div>
      </div>

      <div class="content-section">
        <!-- 日期范围查询 -->
        <div class="date-range-section">
          <el-card class="date-range-card">
            <template #header>
              <div class="card-header">
                <span>日期范围查询</span>
              </div>
            </template>
            <div class="date-range-controls">
              <el-date-picker
                v-model="dateRange.startDate"
                type="date"
                placeholder="开始日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                class="date-picker"
              />
              <el-date-picker
                v-model="dateRange.endDate"
                type="date"
                placeholder="结束日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                class="date-picker"
              />
              <el-button type="primary" @click="fetchODHeatmapByDateRange" :loading="loading">查询范围</el-button>
            </div>
          </el-card>
        </div>

        <!-- OD热力图表格 -->
        <div class="heatmap-section">
          <el-card class="heatmap-card">
            <template #header>
              <div class="card-header">
                <span>OD热力图数据</span>
                <div class="legend">
                  <span>热力值:</span>
                  <span class="legend-item low">低</span>
                  <span class="legend-item medium">中</span>
                  <span class="legend-item high">高</span>
                </div>
              </div>
            </template>
            
            <div v-if="odData.length > 0" class="heatmap-container">
              <el-table 
                :data="odData" 
                stripe 
                style="width: 100%"
                :loading="loading"
                empty-text="暂无数据，请先选择日期并查询">
                <el-table-column prop="originStationName" label="出发站点" width="150" />
                <el-table-column prop="destStationName" label="到达站点" width="150" />
                <el-table-column prop="passengerFlow" label="客流量" width="120">
                  <template #default="{ row }">
                    {{ formatNumber(row.passengerFlow) }}
                  </template>
                </el-table-column>
                <el-table-column prop="heatValue" label="热力值" width="120">
                  <template #default="{ row }">
                    <div class="heat-value">
                      <div class="heat-bar" :style="{ width: `${Math.min(row.heatValue * 100, 100)}%` }">
                        <span class="heat-color" :style="{ backgroundColor: getHeatColor(row.heatValue) }"></span>
                      </div>
                      <span class="heat-text">{{ (row.heatValue * 100).toFixed(2) }}%</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="rank" label="排名" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getRankType(row.rank)">
                      {{ row.rank }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else class="no-data">
              <el-empty description="暂无数据，请先查询" />
            </div>
          </el-card>
        </div>

        <!-- DTO格式数据展示 -->
        <div class="dto-section">
          <el-card class="dto-card">
            <template #header>
              <div class="card-header">
                <span>OD数据统计</span>
              </div>
            </template>
            <div v-if="dtoData" class="dto-content">
              <div class="stat-item">
                <span class="stat-label">查询日期:</span>
                <span class="stat-value">{{ dtoData.dateRange }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">总记录数:</span>
                <span class="stat-value">{{ dtoData.totalRecords }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">平均客流量:</span>
                <span class="stat-value">{{ calculateAverageFlow.toFixed(2) }}</span>
              </div>
            </div>
            <div v-else class="no-data">
              <el-empty description="暂无统计数据" />
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Histogram, TrendCharts } from '@element-plus/icons-vue'
import { getODHeatmapByDate, getODHeatmapByDateRange, getODHeatmapDtoByDate } from '../../api/odheatmap.js'
// 导入客流预测API
import { 
  predictByMovingAverage, 
  predictByPeriodicity, 
  getPredictionsByDateRange, 
  getPredictionsByDate 
} from '../../api/passengerflowprediction.js'

const loading = ref(false)
const selectedDate = ref('')
const dateRange = ref({
  startDate: '2015-01-01',
  endDate: '2015-01-01'
})
const odData = ref([])
const dtoData = ref(null)

// 预测模型相关
const props = defineProps({
  predictionModel: {
    type: String,
    default: 'arima'
  }
})

const emit = defineEmits(['update:predictionModel'])

const localPredictionModel = ref(props.predictionModel && ['movingAverage', 'periodicity'].includes(props.predictionModel) ? props.predictionModel : 'movingAverage')
const predictionLoading = ref(false)
const predictionData = ref([])
const selectedSiteId = ref('')
const predictionDate = ref('2015-01-08') // 默认预测日期

// 监听本地状态变化并同步到父组件
watch(localPredictionModel, (newVal) => {
  emit('update:predictionModel', newVal)
})

// 监听父组件传递的值变化并更新本地状态
watch(() => props.predictionModel, (newVal) => {
  localPredictionModel.value = newVal
})

// 打开告警设置
const openAlertSettings = () => {
  console.log('打开告警设置')
  emit('open-alert-settings')
}

// 从OD数据中提取唯一站点列表
const uniqueStations = computed(() => {
  const stations = new Set()
  const stationMap = new Map()
  
  // 添加起始站点
  odData.value.forEach(item => {
    if (item.originStationId && item.originStationName) {
      const key = `${item.originStationId}-${item.originStationName}`
      if (!stations.has(key)) {
        stations.add(key)
        stationMap.set(key, {
          id: item.originStationId,
          name: item.originStationName
        })
      }
    }
  })
  
  // 添加目标站点
  odData.value.forEach(item => {
    if (item.destStationId && item.destStationName) {
      const key = `${item.destStationId}-${item.destStationName}`
      if (!stations.has(key)) {
        stations.add(key)
        stationMap.set(key, {
          id: item.destStationId,
          name: item.destStationName
        })
      }
    }
  })
  
  return Array.from(stationMap.values())
})

// 根据站点ID获取站点名称
const getStationNameById = (stationId) => {
  if (!stationId) return '未知站点'
  const station = uniqueStations.value.find(s => s.id === stationId)
  return station ? station.name : '未知站点'
}

// 计算预测数据的平均值
const averageBoardingCount = computed(() => {
  if (!predictionData.value || predictionData.value.length === 0) return 0
  const total = predictionData.value.reduce((sum, item) => sum + (item.predictedBoardingCount || 0), 0)
  return (total / predictionData.value.length).toFixed(2)
})

const averageAlightingCount = computed(() => {
  if (!predictionData.value || predictionData.value.length === 0) return 0
  const total = predictionData.value.reduce((sum, item) => sum + (item.predictedAlightingCount || 0), 0)
  return (total / predictionData.value.length).toFixed(2)
})

const averageTotalFlow = computed(() => {
  if (!predictionData.value || predictionData.value.length === 0) return 0
  const total = predictionData.value.reduce((sum, item) => sum + (item.predictedTotalFlow || 0), 0)
  return (total / predictionData.value.length).toFixed(2)
})

const averageAccuracy = computed(() => {
  if (!predictionData.value || predictionData.value.length === 0) return 0
  const total = predictionData.value.reduce((sum, item) => sum + (item.accuracy || 0), 0)
  return ((total / predictionData.value.length) * 100).toFixed(2)
})

/**
 * 获取客流预测数据
 */
const fetchPredictionData = async () => {
  if (!selectedSiteId.value) {
    ElMessage.warning('请选择站点')
    return
  }
  
  if (!predictionDate.value) {
    ElMessage.warning('请选择预测日期')
    return
  }

  predictionLoading.value = true
  try {
    let response
    
    // 根据选择的预测模型调用不同的API
    switch(localPredictionModel.value) {
      case 'movingAverage':
        response = await predictByMovingAverage({
          siteId: selectedSiteId.value,
          predictionDate: predictionDate.value,
          daysForPrediction: 7
        })
        break
      case 'periodicity':
        response = await predictByPeriodicity({
          siteId: selectedSiteId.value,
          predictionDate: predictionDate.value
        })
        break
      default:
        // 如果选择的是其他模型，可以使用移动平均算法作为默认
        response = await predictByMovingAverage({
          siteId: selectedSiteId.value,
          predictionDate: predictionDate.value,
          daysForPrediction: 7
        })
    }

    if (response.success) {
      predictionData.value = response.data || []
      ElMessage.success('预测成功')
    } else {
      console.error('客流预测失败:', response.message)
      ElMessage.error(response.message || '客流预测失败')
      predictionData.value = []
    }
  } catch (error) {
    console.error('客流预测失败:', error)
    ElMessage.error('客流预测失败: ' + error.message)
    predictionData.value = []
  } finally {
    predictionLoading.value = false
  }
}

// 默认使用2015-01-01日期
selectedDate.value = '2015-01-01'

// 计算平均客流量
const calculateAverageFlow = computed(() => {
  if (odData.value.length === 0) return 0
  const total = odData.value.reduce((sum, item) => sum + item.passengerFlow, 0)
  return total / odData.value.length
})

/**
 * 获取指定日期的OD热力图数据
 */
const fetchODHeatmapData = async () => {
  if (!selectedDate.value) {
    ElMessage.warning('请选择日期')
    return
  }

  loading.value = true
  try {
    // 分别请求两个接口，避免一个失败影响另一个
    const heatmapPromise = getODHeatmapByDate({ date: selectedDate.value })
    const dtoPromise = getODHeatmapDtoByDate({ date: selectedDate.value })
    
    // 等待两个请求完成
    const [heatmapResult, dtoResult] = await Promise.allSettled([heatmapPromise, dtoPromise])
    
    // 处理热力图数据请求结果
    if (heatmapResult.status === 'fulfilled' && heatmapResult.value.success) {
      odData.value = heatmapResult.value.data || []
    } else {
      const errorMessage = heatmapResult.status === 'rejected' ? '请求失败' : heatmapResult.value.message
      console.error('获取OD热力图数据失败:', errorMessage)
      ElMessage.error(errorMessage || '获取OD热力图数据失败')
      odData.value = []
    }
    
    // 处理DTO数据请求结果
    if (dtoResult.status === 'fulfilled' && dtoResult.value.success) {
      dtoData.value = dtoResult.value.data
    } else {
      const errorMessage = dtoResult.status === 'rejected' ? '请求失败' : dtoResult.value.message
      console.error('获取OD DTO数据失败:', errorMessage)
      // 只在开发环境下显示详细错误信息
      if (process.env.NODE_ENV === 'development') {
        ElMessage.error(`获取OD DTO数据失败: ${errorMessage}（开发过程中，如果看到此提示，请检查控制台的信息，并补充处理异常的方法）`)
      } else {
        ElMessage.error('获取OD DTO数据失败')
      }
      dtoData.value = null
    }
  } catch (error) {
    console.error('获取OD热力图数据失败:', error)
    ElMessage.error('获取OD热力图数据失败')
  } finally {
    loading.value = false
  }
}

/**
 * 获取日期范围的OD热力图数据
 */
const fetchODHeatmapByDateRange = async () => {
  if (!dateRange.value.startDate || !dateRange.value.endDate) {
    ElMessage.warning('请选择开始和结束日期')
    return
  }

  if (new Date(dateRange.value.startDate) > new Date(dateRange.value.endDate)) {
    ElMessage.error('开始日期不能晚于结束日期')
    return
  }

  loading.value = true
  try {
    const response = await getODHeatmapByDateRange({
      startDate: dateRange.value.startDate,
      endDate: dateRange.value.endDate
    })

    if (response.success) {
      odData.value = response.data || []
      ElMessage.success('查询成功')
    } else {
      console.error('获取日期范围OD热力图数据失败:', response.message)
      ElMessage.error(response.message || '获取日期范围OD热力图数据失败')
      odData.value = []
    }
  } catch (error) {
    console.error('获取日期范围OD热力图数据失败:', error)
    ElMessage.error('获取日期范围OD热力图数据失败')
  } finally {
    loading.value = false
  }
}

/**
 * 根据热力值获取颜色
 */
const getHeatColor = (heatValue) => {
  if (heatValue < 0.1) return '#e6f7ff' // 浅蓝
  if (heatValue < 0.3) return '#91d5ff' // 中蓝
  if (heatValue < 0.5) return '#52c41a' // 绿色
  if (heatValue < 0.7) return '#faad14' // 黄色
  return '#f5222d' // 红色
}

/**
 * 根据排名获取标签类型
 */
const getRankType = (rank) => {
  if (rank === 1) return 'danger'
  if (rank <= 3) return 'warning'
  if (rank <= 10) return 'primary'
  return 'info'
}

/**
 * 数字格式化（千分位）
 */
const formatNumber = (num) => {
  if (!num) return 0
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 页面加载时获取默认日期的数据
fetchODHeatmapData()
</script>

<style scoped>
.od-analysis {
  margin-top: 2rem;
}

.prediction-section {
  margin-top: 2rem;
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.prediction-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.model-filter, .site-filter {
  width: 180px;
}

.date-picker {
  width: 200px;
}

.prediction-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.prediction-container {
  height: 500px; /* 增加容器高度以容纳并排布局 */
  display: flex;
  flex-direction: column;
}

.prediction-layout {
  display: flex;
  flex: 1;
  gap: 20px; /* 添加间距 */
}

.prediction-table-section {
  flex: 3; /* 表格占3份 */
  display: flex;
  flex-direction: column;
}

.prediction-summary-section {
  flex: 1; /* 摘要占1份 */
  min-width: 300px; /* 设置最小宽度以确保摘要内容可读 */
}

.prediction-placeholder {
  text-align: center;
  color: #999;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.prediction-results {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.summary-card {
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1890ff;
}

.summary-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
  flex-wrap: wrap;
}

.summary-label {
  font-weight: 600;
  color: #666;
  flex: 1;
}

.summary-value {
  color: #333;
  font-weight: 500;
  flex: 1;
  text-align: right;
  margin-left: 1rem;
}

.od-heatmap {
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

.controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.date-range-section {
  width: 100%;
}

.date-range-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.date-range-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.heatmap-section {
  width: 100%;
}

.heatmap-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.dto-section {
  width: 100%;
}

.dto-card {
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

.legend {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.8rem;
}

.legend-item {
  padding: 0.1rem 0.5rem;
  border-radius: 4px;
}

.legend-item.low {
  background-color: #e6f7ff;
}

.legend-item.medium {
  background-color: #52c41a;
}

.legend-item.high {
  background-color: #f5222d;
}

.heatmap-container {
  max-height: 500px;
  overflow-y: auto;
}

.heat-value {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.heat-bar {
  position: relative;
  width: 100px;
  height: 10px;
  background-color: #f0f0f0;
  border-radius: 5px;
  overflow: hidden;
}

.heat-color {
  display: block;
  height: 100%;
  width: 100%;
}

.heat-text {
  font-size: 0.8rem;
  color: #666;
}

.dto-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.stat-label {
  font-weight: 600;
  color: #666;
}

.stat-value {
  color: #333;
  font-weight: 500;
}

.no-data {
  text-align: center;
  padding: 2rem;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .controls {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .date-range-controls {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .prediction-controls {
    width: 100%;
    flex-wrap: wrap;
    justify-content: flex-start;
  }
  
  .model-filter, .site-filter, .date-picker {
    width: 100%;
  }
}
</style>
