<template>
  <div class="peak-hour-analysis">
    <div class="header-section">
      <h3><el-icon><Timer /></el-icon> 高峰时段分析</h3>
      <div class="date-controls">
        <el-date-picker
          v-model="selectedDate"
          type="date"
          placeholder="选择日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          class="date-picker"
        />
        <el-button type="primary" @click="fetchPeakHourData" :loading="loading">查询</el-button>
      </div>
    </div>

    <div class="content-section">
      <!-- 高峰时段表格 -->
      <div class="peak-hour-table-section">
        <el-card class="table-card">
          <template #header>
            <div class="card-header">
              <span>高峰时段统计</span>
            </div>
          </template>
          <el-table 
            :data="peakHourData" 
            stripe 
            style="width: 100%"
            :loading="loading"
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
              <span>最拥挤的三个连续时段</span>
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
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Timer, Trophy, Top, Bottom } from '@element-plus/icons-vue'
import { getPeakHours, getTop3ConsecutivePeaks } from '../../api/peakhour.js'

const loading = ref(false)
const selectedDate = ref('')
const peakHourData = ref([])
const top3Peaks = ref([])

// 默认使用2015-01-01日期
selectedDate.value = '2015-01-01'

/**
 * 获取高峰时段数据
 */
const fetchPeakHourData = async () => {
  if (!selectedDate.value) {
    ElMessage.warning('请选择日期')
    return
  }

  loading.value = true
  try {
    // 并行请求两个接口
    const [peakHoursResponse, top3Response] = await Promise.all([
      getPeakHours({ date: selectedDate.value }),
      getTop3ConsecutivePeaks({ date: selectedDate.value })
    ])

    if (peakHoursResponse.success) {
      peakHourData.value = peakHoursResponse.data || []
    } else {
      console.error('获取高峰时段统计失败:', peakHoursResponse.message)
      ElMessage.error(peakHoursResponse.message || '获取高峰时段统计失败')
      peakHourData.value = []
    }

    if (top3Response.success) {
      top3Peaks.value = top3Response.data || []
    } else {
      console.error('获取最拥挤三个连续时段失败:', top3Response.message)
      ElMessage.error(top3Response.message || '获取最拥挤三个连续时段失败')
      top3Peaks.value = []
    }
  } catch (error) {
    console.error('获取高峰时段数据失败:', error)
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

// 页面加载时获取默认日期的数据
onMounted(() => {
  fetchPeakHourData()
})
</script>

<style scoped>
.peak-hour-analysis {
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

.date-picker {
  width: 200px;
}

.content-section {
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
  .content-section {
    flex-direction: column;
  }
  
  .top3-section {
    width: 100%;
  }
}
</style>