<template>
  <div class="peak-hour-station-ranking">
    <div class="header-section">
      <h3><el-icon><Timer /></el-icon> 高峰时段与站点排名分析</h3>
    </div>

    <div class="content-section">
      <!-- 高峰时段分析区域 -->
      <div class="analysis-section">
        <div class="section-title">高峰时段分析</div>
        <div class="date-controls">
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="date-picker"
          />
          <el-select 
            v-model="selectedStationId" 
            placeholder="选择站点（可选）"
            class="station-select"
            clearable
          >
            <el-option
              v-for="station in stationOptions"
              :key="station.value"
              :label="station.label"
              :value="station.value"
            />
          </el-select>
          <el-button type="primary" @click="fetchPeakHourData" :loading="peakHourLoading">查询高峰时段</el-button>
          <el-button @click="resetStationSelection" v-if="selectedStationId">重置选择</el-button>
        </div>

        <div class="analysis-content">
          <!-- 高峰时段表格 -->
          <div class="peak-hour-table-section">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>{{ selectedStationId ? `站点【${getStationNameById(selectedStationId)}】时段客流统计` : '高峰时段统计' }}</span>
                </div>
              </template>
              <el-table 
                :data="peakHourData" 
                stripe 
                style="width: 100%"
                :loading="peakHourLoading"
                empty-text="暂无数据，请先选择日期并查询">
                <el-table-column prop="startTime" label="开始时间" width="120" />
                <el-table-column prop="endTime" label="结束时间" width="120" />
                <el-table-column prop="passengerCount" label="客流量" width="120">
                  <template #default="{ row }">
                    {{ formatNumber(row.passengerCount) }}
                  </template>
                </el-table-column>
                <el-table-column prop="isPeak" label="是否高峰" width="120">
                  <template #default="{ row }">
                    <el-tag :type="row.isPeak ? 'danger' : 'success'">
                      {{ row.isPeak ? '高峰' : '非高峰' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="sensitivity" label="灵敏度" width="120" />
              </el-table>
            </el-card>
          </div>

          <!-- 最拥挤的三个连续时段 -->
          <div class="top3-section">
            <el-card class="top3-card">
              <template #header>
                <div class="card-header">
                  <span>{{ selectedStationId ? `站点【${getStationNameById(selectedStationId)}】最拥挤的三个连续时段` : '最拥挤的三个连续时段' }}</span>
                </div>
              </template>
              <div class="top3-list" v-if="top3Peaks.length > 0">
                <div 
                  v-for="(item, index) in top3Peaks" 
                  :key="index" 
                  class="top3-item"
                  :class="{ 'top3-item-first': index === 0, 'top3-item-second': index === 1, 'top3-item-third': index === 2 }"
                >
                  <div class="rank-badge">
                    <el-icon v-if="index === 0"><Trophy /></el-icon>
                    <el-icon v-else-if="index === 1"><Top /></el-icon>
                    <el-icon v-else-if="index === 2"><Bottom /></el-icon>
                    <span>{{ index + 1 }}</span>
                  </div>
                  <div class="time-info">
                    <div class="time-period">{{ item.startTime }} - {{ item.endTime }}</div>
                    <div class="passenger-count">客流量: {{ formatNumber(item.passengerCount) }}</div>
                  </div>
                </div>
              </div>
              <div v-else class="no-data">
                <el-empty description="暂无数据，请先查询" />
              </div>
            </el-card>
          </div>
        </div>
      </div>

      <!-- 站点排名分析区域 -->
      <div class="analysis-section">
        <div class="section-title">站点客流排名</div>
        <div class="date-controls">
          <el-date-picker
            v-model="stationDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="date-range-picker"
          />
          <el-button type="primary" @click="fetchStationRanking" :loading="stationLoading">查询站点排名</el-button>
        </div>

        <div class="analysis-content">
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
              :loading="stationLoading"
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
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Timer, Trophy, Top, Bottom } from '@element-plus/icons-vue'
import { getPeakHours, getTop3ConsecutivePeaks, getHourlyStatByStation } from '../../api/peakhour.js'
import { getTop20StationsByDate } from '../../api/stationpassengerflow.js'

// 高峰时段相关数据
const peakHourLoading = ref(false)
const selectedDate = ref('')
const peakHourData = ref([])
const top3Peaks = ref([])

// 站点选择相关数据
const selectedStationId = ref(null)
const stationOptions = ref([])

// 站点排名相关数据
const stationLoading = ref(false)
const stationDateRange = ref([])
const stationRankingData = ref([])

// 默认使用2015-01-01日期
selectedDate.value = '2015-01-01'
stationDateRange.value = ['2015-01-01', '2015-01-02']

/**
 * 获取所有站点列表
 */
const fetchStationList = async () => {
  try {
    const params = {
      startDate: '2015-01-01',
      endDate: '2015-01-02'  // 使用固定日期获取站点列表
    }
    const response = await getTop20StationsByDate(params)
    
    if (response.success) {
      stationOptions.value = response.data?.map(station => ({
        value: station.siteId,
        label: station.siteName
      })) || []
    } else {
      console.error('获取站点列表失败:', response.message)
      stationOptions.value = []
    }
  } catch (error) {
    console.error('获取站点列表失败:', error)
    stationOptions.value = []
  }
}

/**
 * 获取站点名称通过ID
 */
const getStationNameById = (stationId) => {
  const station = stationOptions.value.find(option => option.value === stationId)
  return station ? station.label : '未知站点'
}

/**
 * 获取高峰时段数据
 */
const fetchPeakHourData = async () => {
  if (!selectedDate.value) {
    ElMessage.warning('请选择日期')
    return
  }

  peakHourLoading.value = true
  try {
    if (selectedStationId.value) {
      // 如果选择了站点，使用新接口获取该站点的时段客流数据
      const peakHoursResponse = await getHourlyStatByStation({
        stationId: selectedStationId.value,
        date: selectedDate.value
      })

      if (peakHoursResponse.success) {
        peakHourData.value = peakHoursResponse.data || []
      } else {
        console.error('获取站点时段客流数据失败:', peakHoursResponse.message)
        ElMessage.error(peakHoursResponse.message || '获取站点时段客流数据失败')
        peakHourData.value = []
      }

      // 对于站点特定的最拥挤时段，我们使用相同的时段数据来找出最拥挤的时段
      // 将时段数据按客流量排序，找出前3个最拥挤的时段
      if (peakHourData.value && peakHourData.value.length > 0) {
        const sortedData = [...peakHourData.value].sort((a, b) => b.passengerCount - a.passengerCount)
        top3Peaks.value = sortedData.slice(0, 3)
      } else {
        top3Peaks.value = []
      }
    } else {
      // 如果没有选择站点，使用原接口获取整体高峰时段数据
      const [peakHoursResponseAll, top3Response] = await Promise.all([
        getPeakHours({ date: selectedDate.value }),
        getTop3ConsecutivePeaks({ date: selectedDate.value })
      ])
      
      if (top3Response.success) {
        top3Peaks.value = top3Response.data || []
      } else {
        console.error('获取最拥挤三个连续时段失败:', top3Response.message)
        ElMessage.error(top3Response.message || '获取最拥挤三个连续时段失败')
        top3Peaks.value = []
      }
      
      if (peakHoursResponseAll.success) {
        peakHourData.value = peakHoursResponseAll.data || []
      } else {
        console.error('获取高峰时段统计失败:', peakHoursResponseAll.message)
        ElMessage.error(peakHoursResponseAll.message || '获取高峰时段统计失败')
        peakHourData.value = []
      }
    }
  } catch (error) {
    console.error('获取高峰时段数据失败:', error)
    ElMessage.error('获取高峰时段数据失败')
  } finally {
    peakHourLoading.value = false
  }
}

/**
 * 重置站点选择
 */
const resetStationSelection = () => {
  selectedStationId.value = null
}

/**
 * 获取站点排名数据
 */
const fetchStationRanking = async () => {
  if (!stationDateRange.value || stationDateRange.value.length !== 2) {
    ElMessage.warning('请选择开始和结束日期')
    return
  }

  const [startDate, endDate] = stationDateRange.value
  const params = {
    startDate,
    endDate
  }

  stationLoading.value = true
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
    ElMessage.error('获取站点排名数据失败')
  } finally {
    stationLoading.value = false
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
  fetchStationList() // 获取站点列表
  fetchPeakHourData()
  fetchStationRanking()
})
</script>

<style scoped>
.peak-hour-station-ranking {
  margin-top: 2rem;
}

.header-section h3 {
  display: flex;
  align-items: center;
  color: #1890ff;
  font-weight: 600;
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.header-section h3 .el-icon {
  margin-right: 0.5rem;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.analysis-section {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 1rem;
}

.date-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.date-picker {
  width: 200px;
}

.date-range-picker {
  width: 300px;
}

.station-select {
  width: 200px;
}

.analysis-content {
  display: flex;
  gap: 2rem;
}

.peak-hour-table-section {
  flex: 1;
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

.top3-section {
  width: 350px;
}

.top3-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.top3-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.top3-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  background: #f8f9fa;
  transition: all 0.3s ease;
}

.top3-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.top3-item-first {
  background: linear-gradient(135deg, #fff0f0, #ffe0e0);
  border-color: #ffccc7;
}

.top3-item-second {
  background: linear-gradient(135deg, #f0f7ff, #e6f3ff);
  border-color: #91d5ff;
}

.top3-item-third {
  background: linear-gradient(135deg, #f9f7e6, #f0ecce);
  border-color: #ffe58f;
}

.rank-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  margin-right: 1rem;
  font-weight: bold;
  color: #666;
}

.rank-badge .el-icon {
  font-size: 1rem;
  margin-bottom: 0.1rem;
}

.time-info {
  flex: 1;
}

.time-period {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.passenger-count {
  color: #666;
  font-size: 0.9rem;
}

.no-data {
  text-align: center;
  padding: 2rem;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .analysis-content {
    flex-direction: column;
  }
  
  .top3-section {
    width: 100%;
  }
}
</style>