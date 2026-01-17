<template>
  <div class="transfer-section">
    <div class="section-header">
      <h3>中转效率</h3>
      <div class="transfer-controls">
        <el-switch 
          :model-value="showSameCity" 
          @update:model-value="$emit('update:showSameCity', $event)" 
          active-text="同城换乘<120分钟" 
          class="filter-switch" />
      </div>
    </div>
    
    <el-card class="transfer-card">
      <template #header>
        <div class="chart-header">
          <el-icon><Position /></el-icon>
          <span>中转换乘统计</span>
        </div>
      </template>
      <div class="transfer-content">
        <el-table :data="transferData" style="width: 100%" stripe>
          <el-table-column prop="fromStation" label="出发站" width="120" />
          <el-table-column prop="toStation" label="到达站" width="120" />
          <el-table-column prop="transferTime" label="换乘时间(分钟)" width="150">
            <template #default="{ row }">
              <span :class="row.transferTime < 60 ? 'fast-transfer' : row.transferTime < 120 ? 'medium-transfer' : 'slow-transfer'">
                {{ row.transferTime }}分钟
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="transferCount" label="换乘人数" width="100" align="right" />
          <el-table-column prop="successRate" label="换乘成功率" width="120">
            <template #default="{ row }">
              <el-progress :percentage="row.successRate" :color="getTransferColor(row.successRate)" :show-text="false" />
              <span>{{ row.successRate }}%</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === '高效' ? 'success' : row.status === '一般' ? 'warning' : 'danger'">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { Position } from '@element-plus/icons-vue'

defineProps({
  transferData: {
    type: Array,
    default: () => []
  },
  showSameCity: {
    type: Boolean,
    default: true
  },
  getTransferColor: {
    type: Function,
    default: () => '#67c23a'
  }
})

defineEmits(['update:showSameCity'])
</script>

<style scoped>
.transfer-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.transfer-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.filter-switch {
  margin-left: 1rem;
}

.transfer-card {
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

.transfer-content {
  height: 300px;
}

.fast-transfer {
  color: #67c23a;
}

.medium-transfer {
  color: #e6a23c;
}

.slow-transfer {
  color: #f56c6c;
}
</style>