<template>
  <div class="data-maintenance-section">
    <div class="maintenance-section">
      <el-table :data="maintenanceData" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="trainNumber" label="车次" width="100" />
        <el-table-column prop="departure" label="出发站" width="120" />
        <el-table-column prop="arrival" label="到达站" width="120" />
        <el-table-column prop="departureTime" label="出发时间" width="120" />
        <el-table-column prop="arrivalTime" label="到达时间" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="editItem(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteItem(row)">删除</el-button>
            <el-button size="small" type="warning" @click="auditItem(row)">审核</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  maintenanceData: {
    type: Array,
    default: () => []
  }
})

defineEmits(['edit-item', 'delete-item', 'audit-item'])

const editItem = (row) => {
  emit('edit-item', row)
}

const deleteItem = (row) => {
  emit('delete-item', row)
}

const auditItem = (row) => {
  emit('audit-item', row)
}
</script>

<style scoped>
.maintenance-section {
  margin-top: 1rem;
}
</style>