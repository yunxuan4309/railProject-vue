<template>
  <div class="stats-grid">
    <el-card class="stat-card">
      <template #header>
        <div class="card-header">
          <el-icon><UserFilled /></el-icon>
          <span>{{ getPeriodText() }}总客流量</span>
        </div>
      </template>
      <div class="stat-value">{{ formatNumber(stats.total) }}</div>
      <div class="stat-label">人次</div>
      <div class="stat-trend" :class="getTrendClass(stats.comparisonRate)">
        <el-icon v-if="stats.comparisonRate > 0"><Top /></el-icon>
        <el-icon v-else><Bottom /></el-icon>
        {{ Math.abs(stats.comparisonRate) }}%
      </div>
    </el-card>

    <el-card class="stat-card">
      <template #header>
        <div class="card-header">
          <el-icon><TrendCharts /></el-icon>
          <span>同比增长</span>
        </div>
      </template>
      <div class="stat-value">{{ stats.yearOnYearRate }}%</div>
      <div class="stat-label">较去年同期</div>
      <div class="stat-trend" :class="getTrendClass(stats.yearOnYearRate)">
        <el-icon v-if="stats.yearOnYearRate > 0"><Top /></el-icon>
        <el-icon v-else><Bottom /></el-icon>
        {{ stats.yearOnYearRate > 0 ? '增长' : '下降' }}
      </div>
    </el-card>

    <el-card class="stat-card">
      <template #header>
        <div class="card-header">
          <el-icon><Timer /></el-icon>
          <span>{{ getPeakTitle() }}</span>
        </div>
      </template>
      <div class="stat-value">{{ stats.peakHours || stats.peakDay || stats.peakWeek }}</div>
      <div class="stat-label">{{ getPeakLabel() }}</div>
      <div class="peak-time">{{ stats.peakTimeRange || stats.peakDayName || stats.peakWeekName || '--:-- - --:--' }}</div>
    </el-card>

    <el-card class="stat-card">
      <template #header>
        <div class="card-header">
          <el-icon><LocationInformation /></el-icon>
          <span>{{ getTopTitle() }}</span>
        </div>
      </template>
      <div class="stat-value">{{ stats.topStationCount || stats.topRouteCount || stats.holidayCount || 0 }}</div>
      <div class="stat-label">{{ getTopLabel() }}</div>
      <div class="top-station">{{ stats.topStationName || stats.topRouteName || stats.holidayName || '--' }}</div>
    </el-card>
  </div>
</template>

<script setup>
import { UserFilled, TrendCharts, Timer, LocationInformation, Top, Bottom } from '@element-plus/icons-vue'

const props = defineProps({
  stats: {
    type: Object,
    required: true
  },
  timeTab: {
    type: String,
    required: true
  }
})

// 根据时间标签获取周期文本
const getPeriodText = () => {
  switch(props.timeTab) {
    case 'daily': return '日';
    case 'weekly': return '周';
    case 'monthly': return '月';
    default: return '';
  }
}

// 获取峰值标题
const getPeakTitle = () => {
  switch(props.timeTab) {
    case 'daily': return '高峰时段';
    case 'weekly': return '高峰日';
    case 'monthly': return '高峰周';
    default: return '峰值';
  }
}

// 获取峰值标签
const getPeakLabel = () => {
  switch(props.timeTab) {
    case 'daily': return '个高峰时段';
    case 'weekly': return '客流高峰日';
    case 'monthly': return '客流高峰周';
    default: return '峰值';
  }
}

// 获取顶部标题
const getTopTitle = () => {
  switch(props.timeTab) {
    case 'daily': return '热门站点';
    case 'weekly': return '热门线路';
    case 'monthly': return '节假日客流';
    default: return '热门';
  }
}

// 获取顶部标签
const getTopLabel = () => {
  switch(props.timeTab) {
    case 'daily': return '个站点超负荷';
    case 'weekly': return '条线路超负荷';
    case 'monthly': return '个节假日';
    default: return '超负荷';
  }
}

// 数字格式化（千分位）
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 获取趋势样式类名
const getTrendClass = (rate) => {
  return rate > 0 ? 'trend-up' : rate < 0 ? 'trend-down' : 'trend-neutral'
}
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1890ff;
  margin: 0.5rem 0;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.trend-up {
  color: #f56c6c;
}

.trend-down {
  color: #67c23a;
}

.trend-neutral {
  color: #909399;
}

.peak-time, .top-station {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.5rem;
}
</style>