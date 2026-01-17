<template>
  <div class="data-import-section">
    <div class="upload-section">
      <el-upload
        class="upload-demo"
        drag
        :auto-upload="false"
        :show-file-list="true"
        :on-change="handleFileChange"
        :before-upload="beforeUpload"
        accept=".csv,.xlsx,.xls"
        multiple
      >
        <el-icon class="upload-icon"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持上传CSV/Excel文件，单个文件不超过200MB
          </div>
        </template>
      </el-upload>
      <div class="upload-actions">
        <el-button type="primary" @click="startAsyncImport" :disabled="!selectedFile || importStatus === 'RUNNING' || importStatus === 'PENDING'">
          {{ importStatus === 'RUNNING' || importStatus === 'PENDING' ? '导入中...' : '开始异步导入' }}
        </el-button>
        <el-button @click="resetImport" :disabled="importStatus === 'RUNNING' || importStatus === 'PENDING'">重置</el-button>
      </div>
    </div>
    
    <!-- 导入进度显示 -->
    <div v-if="importStatus" class="progress-section">
      <div class="progress-header">
        <h3>导入进度</h3>
        <el-tag :type="getProgressTagType()">{{ importStatus }}</el-tag>
      </div>
      <el-progress
        :percentage="progressPercentage"
        :status="getProgressStatus()"
        :stroke-width="20"
        class="progress-bar"
      />
      <div class="progress-details">
        <p>总记录数: {{ totalRecords }}</p>
        <p>已处理: {{ processedRecords }} / {{ totalRecords }}</p>
        <p>成功: {{ successCount }} | 失败: {{ failedCount }}</p>
        <p>状态信息: {{ statusMessage }}</p>
      </div>
    </div>
    
    <!-- 导入结果显示 -->
    <div v-if="importResult && importStatus === 'COMPLETED'" class="result-section">
      <h3>导入结果</h3>
      <el-card class="result-card">
        <div class="result-content">
          <p><strong>成功记录数:</strong> {{ importResult.successCount }}</p>
          <p><strong>失败记录数:</strong> {{ importResult.failedCount }}</p>
          <p><strong>处理信息:</strong> {{ importResult.message }}</p>
        </div>
      </el-card>
    </div>
    
    <div class="import-actions">
      <el-button type="warning" @click="handleDataClean" :disabled="importStatus === 'RUNNING' || importStatus === 'PENDING'">执行清洗</el-button>
      <el-button type="success" @click="$emit('validate-data')">数据验证</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessage, ElNotification } from 'element-plus'
import { importHighSpeedPassengerAsync, getImportProgress, triggerDataClean } from '@/api/import.js'

// 定义 emits
const emit = defineEmits(['handle-upload-success', 'handle-upload-error', 'before-upload', 'continue-upload', 'download-report', 'start-cleaning', 'validate-data'])

// 定义 props
defineProps({
  handleUploadSuccess: {
    type: Function,
    default: () => {}
  },
  handleUploadError: {
    type: Function,
    default: () => {}
  },
  beforeUpload: {
    type: Function,
    default: () => {}
  }
})

// 组件状态
const selectedFile = ref(null)
const importStatus = ref('') // PENDING, RUNNING, COMPLETED, FAILED
const progressPercentage = ref(0)
const totalRecords = ref(0)
const processedRecords = ref(0)
const successCount = ref(0)
const failedCount = ref(0)
const statusMessage = ref('')
const importResult = ref(null)
const progressTimer = ref(null)
const taskId = ref('')

// 处理文件选择
const handleFileChange = (file) => {
  selectedFile.value = file.raw
  importStatus.value = ''
  progressPercentage.value = 0
  totalRecords.value = 0
  processedRecords.value = 0
  successCount.value = 0
  failedCount.value = 0
  statusMessage.value = ''
  importResult.value = null
}

// 重置导入状态
const resetImport = () => {
  selectedFile.value = null
  importStatus.value = ''
  progressPercentage.value = 0
  totalRecords.value = 0
  processedRecords.value = 0
  successCount.value = 0
  failedCount.value = 0
  statusMessage.value = ''
  importResult.value = null
  taskId.value = ''
  
  if (progressTimer.value) {
    clearInterval(progressTimer.value)
    progressTimer.value = null
  }
}

// 开始异步导入
const startAsyncImport = async () => {
  if (!selectedFile.value) {
    ElMessage.error('请先选择要上传的文件')
    return
  }

  try {
    // 创建FormData对象
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    
    // 调用异步导入接口
    const response = await importHighSpeedPassengerAsync(formData)
    
    if (response.success) {
      taskId.value = response.data
      ElMessage.success('导入任务已启动')
      
      // 开始轮询进度
      startProgressPolling()
    } else {
      ElMessage.error(response.message || '导入任务启动失败')
    }
  } catch (error) {
    console.error('异步导入失败:', error)
    ElMessage.error('导入任务启动失败: ' + (error.message || '未知错误'))
  }
}

// 开始轮询进度
const startProgressPolling = () => {
  // 首次获取进度
  fetchProgress()
  
  // 设置定时器持续获取进度
  progressTimer.value = setInterval(async () => {
    if (importStatus.value === 'COMPLETED' || importStatus.value === 'FAILED') {
      // 导入完成，停止轮询
      clearInterval(progressTimer.value)
      progressTimer.value = null
      return
    }
    
    await fetchProgress()
  }, 2000) // 每2秒轮询一次
}

// 获取导入进度
const fetchProgress = async () => {
  if (!taskId.value) return
  
  try {
    const response = await getImportProgress({ taskId: taskId.value })
    
    if (response.success) {
      const progressData = response.data
      
      // 更新进度信息
      importStatus.value = progressData.status
      progressPercentage.value = progressData.progressPercentage || 0
      totalRecords.value = progressData.totalRecords || 0
      processedRecords.value = progressData.processedRecords || 0
      successCount.value = progressData.successCount || 0
      failedCount.value = progressData.failedCount || 0
      statusMessage.value = progressData.message || ''
      
      // 根据状态显示通知
      if (progressData.status === 'COMPLETED') {
        ElNotification({
          title: '导入完成',
          message: `成功导入 ${progressData.successCount} 条记录，失败 ${progressData.failedCount} 条`,
          type: 'success',
          duration: 5000
        })
      } else if (progressData.status === 'FAILED') {
        ElNotification({
          title: '导入失败',
          message: progressData.message,
          type: 'error',
          duration: 5000
        })
      }
    } else {
      console.error('获取进度失败:', response.message)
    }
  } catch (error) {
    console.error('获取进度失败:', error)
  }
}

// 获取进度条状态
const getProgressStatus = () => {
  if (importStatus.value === 'FAILED') return 'exception'
  if (importStatus.value === 'COMPLETED') return 'success'
  return importStatus.value === 'RUNNING' ? '' : ''
}

// 获取进度标签类型
const getProgressTagType = () => {
  switch (importStatus.value) {
    case 'PENDING': return 'info'
    case 'RUNNING': return 'primary'
    case 'COMPLETED': return 'success'
    case 'FAILED': return 'danger'
    default: return 'info'
  }
}

// 手动触发数据清洗
const handleDataClean = async () => {
  try {
    // 使用默认文件名
    const response = await triggerDataClean({ filename: selectedFile.value ? selectedFile.value.name : 'default.csv' })
    
    if (response.success) {
      importResult.value = response.data
      ElMessage.success('数据清洗完成')
      
      // 显示清洗结果
      ElNotification({
        title: '数据清洗完成',
        message: `总处理: ${response.data.totalProcessed}, 成功: ${response.data.successCount}, 失败: ${response.data.failedCount}, 跳过: ${response.data.skippedCount}`,
        type: 'success',
        duration: 8000
      })
    } else {
      ElMessage.error(response.message || '数据清洗失败')
    }
  } catch (error) {
    console.error('数据清洗失败:', error)
    ElMessage.error('数据清洗失败: ' + (error.message || '未知错误'))
  }
}

// 组件卸载时清理定时器
onUnmounted(() => {
  if (progressTimer.value) {
    clearInterval(progressTimer.value)
    progressTimer.value = null
  }
})
</script>

<style scoped>
.upload-section {
  margin-bottom: 2rem;
}

.upload-actions {
  margin-top: 1rem;
  display: flex;
  gap: 1rem;
}

.import-actions {
  margin-top: 2rem;
  display: flex;
  gap: 1rem;
}

.progress-section {
  margin: 2rem 0;
  padding: 1.5rem;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background-color: #f5f7fa;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.progress-bar {
  margin: 1rem 0;
}

.progress-details {
  margin-top: 1rem;
  padding: 1rem;
  background-color: white;
  border-radius: 4px;
}

.progress-details p {
  margin: 0.5rem 0;
  font-size: 0.9rem;
  color: #606266;
}

.result-section {
  margin: 2rem 0;
}

.result-card {
  margin-top: 1rem;
}

.result-content p {
  margin: 0.5rem 0;
  padding: 0.25rem 0;
}
</style>