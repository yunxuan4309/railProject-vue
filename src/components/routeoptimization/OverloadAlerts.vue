<template>
  <div class="alerts-section">
    <div class="section-header">
      <h3>过载告警</h3>
      <div class="alerts-controls">
        <el-button type="warning" @click="$emit('generate-draft')">调图草案生成</el-button>
      </div>
    </div>
    
    <div class="alerts-grid">
      <el-card class="alert-card" v-for="alert in overloadAlerts" :key="alert.id">
        <template #header>
          <div class="alert-header">
            <div class="alert-title">
              <el-icon :class="alert.level === 'high' ? 'high-alert' : alert.level === 'medium' ? 'medium-alert' : 'low-alert'">
                <Warning />
              </el-icon>
              <span>{{ alert.title }}</span>
            </div>
            <div class="alert-actions">
              <el-button type="primary" size="small" @click="$emit('view-trend', alert)">查看趋势</el-button>
              <el-button type="warning" size="small" @click="$emit('suggest-increase', alert)">建议增开</el-button>
            </div>
          </div>
        </template>
        <div class="alert-content">
          <p><strong>线路:</strong> {{ alert.route }}</p>
          <p><strong>满载率:</strong> {{ alert.loadRate }}%</p>
          <p><strong>持续时间:</strong> {{ alert.duration }}</p>
          <p><strong>影响站点:</strong> {{ alert.stations }}</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { Warning } from '@element-plus/icons-vue'

defineProps({
  overloadAlerts: {
    type: Array,
    default: () => []
  }
})

defineEmits(['generate-draft', 'view-trend', 'suggest-increase'])
</script>

<style scoped>
.alerts-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.alerts-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.alerts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.alert-card {
  transition: transform 0.3s ease;
}

.alert-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.high-alert {
  color: #f56c6c;
}

.medium-alert {
  color: #e6a23c;
}

.low-alert {
  color: #909399;
}

.alert-actions {
  display: flex;
  gap: 0.5rem;
}

.alert-content p {
  margin: 0.3rem 0;
  color: #666;
}
</style>