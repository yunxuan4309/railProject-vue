<template>
  <div class="train-management-section">
    <h3>列车管理</h3>
    <el-form :model="queryForm" label-width="120px" class="query-form">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="列车代码">
            <el-input 
              v-model="queryForm.trainNumber" 
              placeholder="请输入列车代码（模糊查询）" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="车次">
            <el-input 
              v-model="queryForm.trainId" 
              placeholder="请输入车次（模糊查询）" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="页码/页大小">
            <el-row :gutter="10">
              <el-col :span="12">
                <el-input v-model="queryForm.current" placeholder="当前页码" type="number" />
              </el-col>
              <el-col :span="12">
                <el-input v-model="queryForm.size" placeholder="每页记录数" type="number" />
              </el-col>
            </el-row>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item>
            <el-button type="primary" @click="executeQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
            <el-button type="success" @click="openAddDialog">新增列车</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <div class="query-results">
      <el-table :data="queryResults" style="width: 100%" stripe :loading="loading">
        <el-table-column prop="trainCode" label="列车编码" width="120" />
        <el-table-column prop="uplineCode" label="上行线编码" width="120" />
        <el-table-column prop="trainNumber" label="列车代码" width="120" />
        <el-table-column prop="trainId" label="车次" width="120" />
        <el-table-column prop="transportModeCode" label="运输方式编码" width="130">
          <template #default="{ row }">
            {{ formatTransportMode(row.transportModeCode) }}
          </template>
        </el-table-column>
        <el-table-column prop="isOfficial" label="是否正图" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isOfficial === 1 ? 'success' : 'warning'">
              {{ row.isOfficial === 1 ? '正图' : '非正图' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="trainCapacity" label="列车运量" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="150">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="150">
          <template #default="{ row }">
            {{ formatDateTime(row.updateTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="editTrain(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteTrainRecord(row)">删除</el-button>
            <el-button size="small" type="info" @click="viewTrainDetails(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 无数据提示 -->
      <div v-if="noData && !loading" class="no-data-message">
        <el-empty description="没有这样的数据，请更换查询条件" :image-size="100" />
      </div>
      
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        class="pagination"
      />
    </div>
    
    <!-- 新增/编辑列车对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="50%"
      :before-close="handleDialogClose"
    >
      <el-form :model="trainForm" :rules="trainFormRules" ref="trainFormRef" label-width="130px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="列车编码" prop="trainCode">
              <el-input 
                v-model.number="trainForm.trainCode" 
                :disabled="isEdit"
                type="number"
                placeholder="请输入列车编码" 
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上行线编码" prop="uplineCode">
              <el-input v-model="trainForm.uplineCode" placeholder="请输入上行线编码" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="列车代码" prop="trainNumber">
              <el-input v-model="trainForm.trainNumber" placeholder="请输入列车代码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车次" prop="trainId">
              <el-input v-model="trainForm.trainId" placeholder="请输入车次（如G1234）" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输方式编码" prop="transportModeCode">
              <el-input v-model.number="trainForm.transportModeCode" type="number" placeholder="请输入运输方式编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否正图" prop="isOfficial">
              <el-select
                v-model="trainForm.isOfficial"
                placeholder="请选择是否正图"
                style="width: 100%"
              >
                <el-option label="正图" :value="1" />
                <el-option label="非正图" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="列车运量" prop="trainCapacity">
              <el-input v-model.number="trainForm.trainCapacity" type="number" placeholder="请输入列车运量（座位数）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="submitTrainForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="列车详情"
      width="50%"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="列车编码">{{ selectedTrain.trainCode }}</el-descriptions-item>
        <el-descriptions-item label="上行线编码">{{ selectedTrain.uplineCode }}</el-descriptions-item>
        <el-descriptions-item label="列车代码">{{ selectedTrain.trainNumber }}</el-descriptions-item>
        <el-descriptions-item label="车次">{{ selectedTrain.trainId }}</el-descriptions-item>
        <el-descriptions-item label="运输方式编码">{{ formatTransportMode(selectedTrain.transportModeCode) }}</el-descriptions-item>
        <el-descriptions-item label="是否正图">
          <el-tag :type="selectedTrain.isOfficial === 1 ? 'success' : 'warning'">
            {{ selectedTrain.isOfficial === 1 ? '正图' : '非正图' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="列车运量">{{ selectedTrain.trainCapacity }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(selectedTrain.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(selectedTrain.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ selectedTrain.createBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新人">{{ selectedTrain.updateBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数据状态">{{ selectedTrain.status === 1 ? '有效' : '无效' }}</el-descriptions-item>
        <el-descriptions-item label="是否删除">{{ selectedTrain.isDeleted === 0 ? '未删除' : '已删除' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getTrainPage, 
  getTrainByCode, 
  addTrain, 
  updateTrain, 
  deleteTrain as apiDeleteTrain
} from '@/api/trains.js'

// 响应式数据
const queryForm = ref({
  current: 1,
  size: 10,
  trainNumber: '',
  trainId: ''
})

const queryResults = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const noData = ref(false)

// 对话框相关
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const selectedTrain = ref({})

// 列车表单
const trainForm = ref({
  trainCode: null,
  uplineCode: '',
  transportModeCode: null,
  trainNumber: '',
  trainId: '',
  isOfficial: 1,
  trainCapacity: null
})

// 表单验证规则
const trainFormRules = {
  trainCode: [
    { required: true, message: '请输入列车编码', trigger: 'blur' },
    { type: 'number', message: '列车编码必须为数字', trigger: 'blur' }
  ],
  uplineCode: [
    { required: true, message: '请输入上行线编码', trigger: 'blur' },
    { min: 1, max: 50, message: '上行线编码长度应在1-50之间', trigger: 'blur' }
  ],
  trainNumber: [
    { required: true, message: '请输入列车代码', trigger: 'blur' },
    { min: 1, max: 20, message: '列车代码长度应在1-20之间', trigger: 'blur' }
  ],
  trainId: [
    { required: true, message: '请输入车次', trigger: 'blur' },
    { min: 1, max: 50, message: '车次长度应在1-50之间', trigger: 'blur' }
  ],
  transportModeCode: [
    { required: true, message: '请输入运输方式编码', trigger: 'blur' },
    { type: 'number', message: '运输方式编码必须为数字', trigger: 'blur' }
  ],
  isOfficial: [
    { required: true, message: '请选择是否正图', trigger: 'change' },
    { type: 'number', message: '是否正图必须为数字', trigger: 'blur' }
  ],
  trainCapacity: [
    { required: true, message: '请输入列车运量', trigger: 'blur' },
    { type: 'number', message: '列车运量必须为数字', trigger: 'blur' }
  ]
}

const trainFormRef = ref(null)

// 初始化数据
onMounted(() => {
  executeQuery()
})

// 查询列车列表
const executeQuery = async () => {
  loading.value = true
  try {
    const response = await getTrainPage(queryForm.value)
    if (response.success) {
      queryResults.value = response.data.records || []
      total.value = response.data.total || 0
      currentPage.value = response.data.current || 1
      pageSize.value = response.data.size || 10
      queryForm.value.current = response.data.current || 1
      queryForm.value.size = response.data.size || 10
      
      // 检查是否有数据返回
      noData.value = !response.data.records || response.data.records.length === 0
    } else {
      console.error('查询失败:', response.message)
      noData.value = true
      ElMessage.error('查询失败: ' + response.message)
    }
  } catch (error) {
    console.error('查询出错:', error)
    noData.value = true
    ElMessage.error('查询失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryForm.value = {
    current: 1,
    size: 10,
    trainNumber: '',
    trainId: ''
  }
  executeQuery()
}

// 打开新增对话框
const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '新增列车'
  trainForm.value = {
    trainCode: null,
    uplineCode: '',
    transportModeCode: null,
    trainNumber: '',
    trainId: '',
    isOfficial: 1,
    trainCapacity: null
  }
  dialogVisible.value = true
}

// 编辑列车
const editTrain = async (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑列车'
  
  // 获取列车详情
  try {
    const response = await getTrainByCode(row.trainCode)
    if (response.success) {
      trainForm.value = { ...response.data }
      dialogVisible.value = true
    } else {
      ElMessage.error('获取列车详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取列车详情失败:', error)
    ElMessage.error('获取列车详情失败: ' + error.message)
  }
}

// 查看列车详情
const viewTrainDetails = async (row) => {
  try {
    const response = await getTrainByCode(row.trainCode)
    if (response.success) {
      selectedTrain.value = { ...response.data }
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取列车详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取列车详情失败:', error)
    ElMessage.error('获取列车详情失败: ' + error.message)
  }
}

// 删除列车
const deleteTrainRecord = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除列车 "${row.trainId}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await apiDeleteTrain(row.trainCode)
    if (response.success) {
      ElMessage.success('删除成功')
      executeQuery() // 重新查询数据
    } else {
      ElMessage.error('删除失败: ' + response.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败: ' + error.message)
    }
  }
}

// 提交表单
const submitTrainForm = async () => {
  if (!trainFormRef.value) return
  
  // 验证表单
  const valid = await trainFormRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }
  
  try {
    let response
    if (isEdit.value) {
      // 更新列车
      response = await updateTrain(trainForm.value)
    } else {
      // 新增列车
      response = await addTrain(trainForm.value)
    }
    
    if (response.success) {
      ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
      dialogVisible.value = false
      executeQuery() // 重新查询数据
    } else {
      ElMessage.error(`${isEdit.value ? '更新' : '新增'}失败: ${response.message}`)
    }
  } catch (error) {
    console.error(`${isEdit.value ? '更新' : '新增'}失败:`, error)
    ElMessage.error(`${isEdit.value ? '更新' : '新增'}失败: ${error.message}`)
  }
}

// 关闭对话框
const handleDialogClose = () => {
  dialogVisible.value = false
}

// 分页处理
const handleSizeChange = async (val) => {
  pageSize.value = val
  queryForm.value.size = val
  queryForm.value.current = 1
  currentPage.value = 1
  await executeQuery()
}

const handleCurrentChange = async (val) => {
  currentPage.value = val
  queryForm.value.current = val
  await executeQuery()
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  const date = new Date(dateTime)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 格式化运输方式编码
const formatTransportMode = (code) => {
  if (code === 1) return '高铁'
  if (code === 2) return '动车'
  if (code === 3) return '普速'
  return `编码${code}`
}
</script>

<style scoped>
.query-form {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-bottom: 1.5rem;
}

.query-results {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 1.5rem;
}

.pagination {
  margin-top: 1.5rem;
  text-align: center;
}

.no-data-message {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem 0;
  min-height: 200px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}
</style>