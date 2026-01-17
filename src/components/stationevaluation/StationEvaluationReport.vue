<template>
  <div class="report-section">
    <div class="section-header">
      <h3>站点评估报告</h3>
    </div>
    
    <el-card class="report-card">
      <template #header>
        <div class="chart-header">
          <el-icon><Document /></el-icon>
          <span>综合评估报告</span>
        </div>
      </template>
      <div class="report-content">
        <div class="report-summary">
          <div class="summary-item">
            <div class="summary-title">繁忙指数</div>
            <div class="summary-value">{{ busynessIndex }}</div>
            <div class="summary-status">{{ getBusynessLevel(busynessIndex) }}</div>
          </div>
          <div class="summary-item">
            <div class="summary-title">容量匹配度</div>
            <div class="summary-value">{{ overallMatch }}%</div>
            <div class="summary-status">{{ getCapacityLevel(overallMatch) }}</div>
          </div>
          <div class="summary-item">
            <div class="summary-title">中转效率</div>
            <div class="summary-value">{{ transferEfficiency }}%</div>
            <div class="summary-status">{{ getEfficiencyLevel(transferEfficiency) }}</div>
          </div>
          <div class="summary-item">
            <div class="summary-title">客流压力</div>
            <div class="summary-value">{{ getPressureLevel() }}</div>
            <div class="summary-status">{{ getPressureDescription() }}</div>
          </div>
        </div>
        
        <div class="recommendations">
          <h4>优化建议</h4>
          <ul>
            <li v-for="(rec, index) in recommendations" :key="index">{{ rec }}</li>
          </ul>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { Document } from '@element-plus/icons-vue'

defineProps({
  busynessIndex: {
    type: Number,
    default: 0
  },
  overallMatch: {
    type: Number,
    default: 0
  },
  transferEfficiency: {
    type: Number,
    default: 0
  },
  getBusynessLevel: {
    type: Function,
    default: () => '较空闲'
  },
  getCapacityLevel: {
    type: Function,
    default: () => '待提升'
  },
  getEfficiencyLevel: {
    type: Function,
    default: () => '待优化'
  },
  getPressureLevel: {
    type: Function,
    default: () => '低'
  },
  getPressureDescription: {
    type: Function,
    default: () => '运行良好'
  },
  recommendations: {
    type: Array,
    default: () => []
  }
})
</script>

<style scoped>
.report-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.report-card {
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

.report-content {
  /* 内容样式将由父级定义 */
}

.report-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.summary-item {
  text-align: center;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
}

.summary-title {
  font-weight: 500;
  color: #666;
  margin-bottom: 0.5rem;
}

.summary-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #1890ff;
  margin: 0.5rem 0;
}

.summary-status {
  font-size: 0.9rem;
  color: #666;
}

.recommendations h4 {
  color: #1890ff;
  margin-bottom: 0.5rem;
}

.recommendations ul {
  padding-left: 1.5rem;
  color: #666;
}

.recommendations li {
  margin-bottom: 0.5rem;
  line-height: 1.5;
}
</style>