<template>
  <div class="capacity-section">
<!--合并版页面组件-->
    <div class="section-header">
      <h3>容量匹配度</h3>
      <div class="capacity-controls">
        <el-button type="warning" @click="$emit('view-capacity-report')">预警报告</el-button>
      </div>
    </div>
    
    <el-card class="capacity-card">
      <template #header>
        <div class="chart-header">
          <el-icon><Histogram /></el-icon>
          <span>容量匹配度分析</span>
        </div>
      </template>
      <div class="capacity-content">
        <div class="capacity-metrics">
          <div class="metric-item">
            <div class="metric-title">站台容量利用率</div>
            <div class="metric-value">{{ platformUtilization }}%</div>
            <el-progress :percentage="platformUtilization" :color="getCapacityColor(platformUtilization)" :show-text="false" class="metric-progress" />
          </div>
          <div class="metric-item">
            <div class="metric-title">候车厅容量利用率</div>
            <div class="metric-value">{{ waitingUtilization }}%</div>
            <el-progress :percentage="waitingUtilization" :color="getCapacityColor(waitingUtilization)" :show-text="false" class="metric-progress" />
          </div>
          <div class="metric-item">
            <div class="metric-title">进出站通道利用率</div>
            <div class="metric-value">{{ passageUtilization }}%</div>
            <el-progress :percentage="passageUtilization" :color="getCapacityColor(passageUtilization)" :show-text="false" class="metric-progress" />
          </div>
          <div class="metric-item">
            <div class="metric-title">综合匹配度</div>
            <div class="metric-value">{{ overallMatch }}%</div>
            <el-progress :percentage="overallMatch" :color="getCapacityColor(overallMatch)" :show-text="false" class="metric-progress" />
          </div>
        </div>
        
        <!-- 红灯站点警告区域 -->
        <div class="red-light-warning" v-if="redLightStations && redLightStations.length > 0">
          <el-alert
            title="红灯站点警告"
            type="error"
            description="以下站点容量匹配度过低，建议调整站点等级以提高容量"
            :closable="false"
            show-icon
          >
            <div class="red-light-stations-list">
              <el-table :data="redLightStations" style="width: 100%; margin-top: 10px;">
                <el-table-column prop="siteId" label="站点ID" width="100"></el-table-column>
                <el-table-column prop="siteName" label="站点名称"></el-table-column>
                <el-table-column prop="busyIndex" label="繁忙指数" :formatter="formatBusyIndex"></el-table-column>
                <el-table-column prop="matchingPercentage" label="匹配百分比" :formatter="formatPercentage"></el-table-column>

              </el-table>
            </div>
          </el-alert>
        </div>
        
        <div class="capacity-analysis">
          <h4>容量分析报告</h4>
          <p>{{ capacityAnalysis }}</p>
          <el-button type="primary" @click="$emit('view-capacity-report')">查看详细报告</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { Histogram } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'

defineProps({
  platformUtilization: {
    type: Number,
    default: 0
  },
  waitingUtilization: {
    type: Number,
    default: 0
  },
  passageUtilization: {
    type: Number,
    default: 0
  },
  overallMatch: {
    type: Number,
    default: 0
  },
  capacityAnalysis: {
    type: String,
    default: ''
  },
  getCapacityColor: {
    type: Function,
    default: () => '#67c23a'
  },
  // 新增属性：繁忙指数Top20站点数据
  busyStations: {
    type: Array,
    default: () => []
  }
})

defineEmits(['view-capacity-report'])

// 格式化繁忙指数显示
const formatBusyIndex = (row, column, cellValue) => {
  if (typeof cellValue === 'number') {
    return cellValue.toFixed(2)
  }
  return cellValue
}

// 格式化百分比显示
const formatPercentage = (row, column, cellValue) => {
  if (typeof cellValue === 'number') {
    return cellValue.toFixed(2) + '%'
  }
  return cellValue
}

// 获取红灯站点
const redLightStations = computed(() => {
  if (!props.busyStations || props.busyStations.length === 0) {
    return []
  }
  
  // 筛选出容量匹配度为红灯的站点
  return props.busyStations.filter(station => {
    // 检查是否存在容量匹配数据，且匹配状态为红灯
    return station.capacityMatching && 
           (station.capacityMatching.matchingStatus?.toUpperCase() === 'RED' || 
            station.capacityMatching.matchingStatus?.toUpperCase() === 'RED_LIGHT' ||
            station.capacityMatching.matchingStatus?.toUpperCase() === '红灯')
  })
})



</script>

<style scoped>
.capacity-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.capacity-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.capacity-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.chart-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.capacity-content {
  /* 内容样式将由父级定义 */
}

.capacity-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-item {
  text-align: center;
}

.metric-title {
  font-weight: 500;
  color: #666;
  margin-bottom: 0.5rem;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 0.5rem;
}

.metric-progress {
  margin: 0.5rem auto;
  width: 80%;
}

.capacity-analysis {
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.capacity-analysis h4 {
  color: #1890ff;
  margin-bottom: 0.5rem;
}

.capacity-analysis p {
  color: #666;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.red-light-warning {
  margin-bottom: 2rem;
}

.red-light-stations-list {
  margin-top: 1rem;
}
</style>
