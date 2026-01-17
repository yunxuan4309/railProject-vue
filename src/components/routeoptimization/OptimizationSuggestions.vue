<template>
  <div class="suggestion-section">
    <div class="section-header">
      <h3>线路优化建议</h3>
    </div>
    
    <el-card class="suggestion-card">
      <template #header>
        <div class="chart-header">
          <el-icon><TrendCharts /></el-icon>
          <span>优化建议报告</span>
        </div>
      </template>
      <div class="suggestion-content">
        <div class="suggestion-item" v-for="suggestion in optimizationSuggestions" :key="suggestion.id">
          <h4>{{ suggestion.title }}</h4>
          <p>{{ suggestion.description }}</p>
          <div class="suggestion-meta">
            <span class="suggestion-priority">优先级: 
              <el-tag :type="getPriorityTag(suggestion.priority)">{{ suggestion.priority }}</el-tag>
            </span>
            <span class="suggestion-impact">预期效果: {{ suggestion.impact }}</span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { TrendCharts } from '@element-plus/icons-vue'

defineProps({
  optimizationSuggestions: {
    type: Array,
    default: () => []
  },
  getPriorityTag: {
    type: Function,
    default: () => 'info'
  }
})
</script>

<style scoped>
.suggestion-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.suggestion-card {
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

.suggestion-content {
  height: auto;
  padding: 1rem;
}

.suggestion-item {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.suggestion-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.suggestion-item h4 {
  color: #1890ff;
  margin-bottom: 0.5rem;
}

.suggestion-item p {
  color: #666;
  line-height: 1.5;
  margin-bottom: 0.5rem;
}

.suggestion-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.9rem;
  color: #999;
}
</style>