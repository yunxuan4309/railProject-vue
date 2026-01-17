<template>
  <div class="log-section">
    <div class="section-header">
      <h3>日志审计</h3>
      <div class="log-controls">
        <el-button type="primary" @click="exportLogs">导出日志</el-button>
        <el-button type="danger" @click="clearLogs">清空日志</el-button>
      </div>
    </div>
    
    <el-card class="log-card">
      <template #header>
        <div class="card-header">
          <el-icon><Document /></el-icon>
          <span>操作日志审计</span>
        </div>
      </template>
      <div class="log-content">
        <el-table :data="logs" style="width: 100%" stripe>
          <el-table-column prop="timestamp" label="时间" width="180" />
          <el-table-column prop="user" label="用户" width="120" />
          <el-table-column prop="action" label="操作" width="200" />
          <el-table-column prop="module" label="模块" width="150">
            <template #default="{ row }">
              <el-tag size="small">{{ row.module }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="ip" label="IP地址" width="150" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
                {{ row.status === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="详情" width="150">
            <template #default="{ row }">
              <el-button size="small" @click="viewLogDetails(row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalLogs"
          class="pagination"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Document } from '@element-plus/icons-vue'

// 定义props和emits
const props = defineProps({
  initialLogs: {
    type: Array,
    default: () => []
  },
  initialTotal: {
    type: Number,
    default: 100
  }
})

const emit = defineEmits(['export-logs', 'clear-logs', 'view-log-details', 'page-change'])

// 日志审计相关数据
const logs = ref(props.initialLogs.length > 0 ? props.initialLogs : [
  { timestamp: '2023-06-15 10:30:25', user: 'admin', action: '登录系统', module: '系统管理', ip: '192.168.1.100', status: 'success' },
  { timestamp: '2023-06-15 10:32:12', user: 'admin', action: '修改参数设置', module: '系统管理', ip: '192.168.1.100', status: 'success' },
  { timestamp: '2023-06-15 11:15:45', user: 'operator1', action: '查看客流分析', module: '客流分析', ip: '192.168.1.101', status: 'success' },
  { timestamp: '2023-06-15 11:45:22', user: 'analyst1', action: '导出数据报告', module: '数据管理', ip: '192.168.1.102', status: 'success' },
  { timestamp: '2023-06-15 13:20:18', user: 'guest1', action: '访问系统', module: '首页', ip: '192.168.1.103', status: 'failed' },
  { timestamp: '2023-06-15 14:10:33', user: 'admin', action: '添加新用户', module: '系统管理', ip: '192.168.1.100', status: 'success' },
  { timestamp: '2023-06-15 15:05:41', user: 'operator1', action: '数据导入操作', module: '数据管理', ip: '192.168.1.101', status: 'success' },
  { timestamp: '2023-06-15 16:30:17', user: 'analyst1', action: '生成分析报告', module: '客流分析', ip: '192.168.1.102', status: 'success' }
])

const currentPage = ref(1)
const pageSize = ref(10)
const totalLogs = ref(props.initialTotal)

// 监听日志数据变化
watch(() => props.initialLogs, (newLogs) => {
  if(newLogs && newLogs.length > 0) {
    logs.value = [...newLogs];
  }
}, { deep: true })

// 监听总数变化
watch(() => props.initialTotal, (newTotal) => {
  totalLogs.value = newTotal;
})

/**
 * 导出日志
 */
const exportLogs = () => {
  console.log('导出日志')
  emit('export-logs')
}

/**
 * 清空日志
 */
const clearLogs = () => {
  console.log('清空日志')
  emit('clear-logs')
}

/**
 * 查看日志详情
 */
const viewLogDetails = (log) => {
  console.log('查看日志详情', log)
  emit('view-log-details', log)
}

/**
 * 分页相关方法
 */
const handleSizeChange = (val) => {
  pageSize.value = val
  console.log(`每页 ${val} 条`)
  emit('page-change', { currentPage: currentPage.value, pageSize: val })
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  console.log(`当前页: ${val}`)
  emit('page-change', { currentPage: val, pageSize: pageSize.value })
}
</script>

<style scoped>
.log-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.log-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.log-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.log-content {
  height: 500px;
  display: flex;
  flex-direction: column;
}

.pagination {
  margin-top: 1.5rem;
  text-align: center;
}
</style>