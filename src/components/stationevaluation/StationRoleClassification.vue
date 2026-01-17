<template>
  <div class="role-section">
    <div class="section-header">
      <h3>站点角色分类</h3>
      <div class="role-controls">
        <el-button type="primary" @click="$emit('edit-role')">标签覆写</el-button>
      </div>
    </div>
    
    <el-card class="role-card">
      <template #header>
        <div class="chart-header">
          <el-icon><User /></el-icon>
          <span>站点角色分析</span>
        </div>
      </template>
      <div class="role-content">
        <div class="role-display">
          <el-tag v-for="role in stationRoles" :key="role" :type="getRoleTagType(role)" size="large" class="role-tag">
            {{ role }}
          </el-tag>
        </div>
        
        <div class="role-description">
          <p><strong>站点名称:</strong> {{ selectedStationName }}</p>
          <p><strong>功能定位:</strong> {{ stationFunction }}</p>
          <p><strong>服务范围:</strong> {{ serviceArea }}</p>
          <p><strong>辐射人口:</strong> {{ population }}</p>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { User } from '@element-plus/icons-vue'

defineProps({
  stationRoles: {
    type: Array,
    default: () => []
  },
  selectedStationName: {
    type: String,
    default: ''
  },
  stationFunction: {
    type: String,
    default: ''
  },
  serviceArea: {
    type: String,
    default: ''
  },
  population: {
    type: String,
    default: ''
  },
  getRoleTagType: {
    type: Function,
    default: () => 'info'
  }
})

defineEmits(['edit-role'])
</script>

<style scoped>
.role-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.role-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.role-card {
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

.role-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.role-display {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.role-tag {
  margin-bottom: 0.5rem;
}

.role-description p {
  margin: 0.3rem 0;
  color: #666;
}
</style>