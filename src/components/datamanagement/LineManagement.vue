<template>
  <div class="line-management-section">
    <h3>线路管理</h3>
    <el-form :model="queryForm" label-width="120px" class="query-form">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="线路名称">
            <el-input 
              v-model="queryForm.lineName" 
              placeholder="请输入线路名称（模糊查询）" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="线路类型">
            <el-select
              v-model="queryForm.lineType"
              placeholder="请选择线路类型"
              clearable
              style="width: 100%"
            >
              <el-option label="高铁" value="高铁" />
              <el-option label="城际" value="城际" />
              <el-option label="普速" value="普速" />
            </el-select>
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
            <el-button type="success" @click="openAddDialog">新增线路</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <div class="query-results">
      <el-table :data="queryResults" style="width: 100%" stripe :loading="loading">
        <el-table-column prop="lineCode" label="线路编码" width="120" />
        <el-table-column prop="lineName" label="线路名称" width="150" />
        <el-table-column prop="lineType" label="线路类型" width="100" />
        <el-table-column prop="startStationId" label="起始站ID" width="100" />
        <el-table-column prop="endStationId" label="终点站ID" width="100" />
        <el-table-column prop="totalMileage" label="总里程(km)" width="120">
          <template #default="{ row }">
            {{ row.totalMileage ? row.totalMileage.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="operationStatus" label="运营状态" width="100" />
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
            <el-button size="small" @click="editLine(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteLineRecord(row)">删除</el-button>
            <el-button size="small" type="info" @click="viewLineDetails(row)">详情</el-button>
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
    
    <!-- 新增/编辑线路对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="50%"
      :before-close="handleDialogClose"
    >
      <el-form :model="lineForm" :rules="lineFormRules" ref="lineFormRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="线路编码" prop="lineCode">
              <el-input 
                v-model="lineForm.lineCode" 
                :disabled="isEdit"
                placeholder="请输入线路编码" 
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="线路名称" prop="lineName">
              <el-input v-model="lineForm.lineName" placeholder="请输入线路名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="线路类型" prop="lineType">
              <el-select
                v-model="lineForm.lineType"
                placeholder="请选择线路类型"
                style="width: 100%"
              >
                <el-option label="高铁" value="高铁" />
                <el-option label="城际" value="城际" />
                <el-option label="普速" value="普速" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运营状态" prop="operationStatus">
              <el-select
                v-model="lineForm.operationStatus"
                placeholder="请选择运营状态"
                style="width: 100%"
              >
                <el-option label="运营中" value="运营中" />
                <el-option label="在建" value="在建" />
                <el-option label="停运" value="停运" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="起始站ID" prop="startStationId">
              <el-input v-model.number="lineForm.startStationId" type="number" placeholder="请输入起始站ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="终点站ID" prop="endStationId">
              <el-input v-model.number="lineForm.endStationId" type="number" placeholder="请输入终点站ID" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="总里程(km)" prop="totalMileage">
              <el-input v-model.number="lineForm.totalMileage" type="number" placeholder="请输入总里程" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="submitLineForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="线路详情"
      width="50%"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="线路编码">{{ selectedLine.lineCode }}</el-descriptions-item>
        <el-descriptions-item label="线路名称">{{ selectedLine.lineName }}</el-descriptions-item>
        <el-descriptions-item label="线路类型">{{ selectedLine.lineType }}</el-descriptions-item>
        <el-descriptions-item label="起始站ID">{{ selectedLine.startStationId }}</el-descriptions-item>
        <el-descriptions-item label="终点站ID">{{ selectedLine.endStationId }}</el-descriptions-item>
        <el-descriptions-item label="总里程(km)">
          {{ selectedLine.totalMileage ? selectedLine.totalMileage.toFixed(2) : '0.00' }}
        </el-descriptions-item>
        <el-descriptions-item label="运营状态">{{ selectedLine.operationStatus }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(selectedLine.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(selectedLine.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ selectedLine.createBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新人">{{ selectedLine.updateBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数据状态">{{ selectedLine.status === 1 ? '有效' : '无效' }}</el-descriptions-item>
        <el-descriptions-item label="是否删除">{{ selectedLine.isDeleted === 0 ? '未删除' : '已删除' }}</el-descriptions-item>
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
  getLinePage, 
  getLineByCode, 
  addLine, 
  updateLine, 
  deleteLine as apiDeleteLine 
} from '@/api/lines.js'

// 响应式数据
const queryForm = ref({
  current: 1,
  size: 10,
  lineName: '',
  lineType: ''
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
const selectedLine = ref({})

// 线路表单
const lineForm = ref({
  id: null,
  lineCode: '',
  lineName: '',
  lineType: '',
  startStationId: null,
  endStationId: null,
  totalMileage: null,
  operationStatus: ''
})

// 表单验证规则
const lineFormRules = {
  lineCode: [
    { required: true, message: '请输入线路编码', trigger: 'blur' },
    { min: 1, max: 50, message: '线路编码长度应在1-50之间', trigger: 'blur' }
  ],
  lineName: [
    { required: true, message: '请输入线路名称', trigger: 'blur' },
    { min: 1, max: 100, message: '线路名称长度应在1-100之间', trigger: 'blur' }
  ],
  lineType: [
    { required: true, message: '请选择线路类型', trigger: 'change' }
  ],
  startStationId: [
    { required: true, message: '请输入起始站ID', trigger: 'blur' },
    { type: 'number', message: '起始站ID必须为数字', trigger: 'blur' }
  ],
  endStationId: [
    { required: true, message: '请输入终点站ID', trigger: 'blur' },
    { type: 'number', message: '终点站ID必须为数字', trigger: 'blur' }
  ],
  totalMileage: [
    { required: true, message: '请输入总里程', trigger: 'blur' },
    { type: 'number', message: '总里程必须为数字', trigger: 'blur' }
  ],
  operationStatus: [
    { required: true, message: '请选择运营状态', trigger: 'change' }
  ]
}

const lineFormRef = ref(null)

// 初始化数据
onMounted(() => {
  executeQuery()
})

// 查询线路列表
const executeQuery = async () => {
  loading.value = true
  try {
    const response = await getLinePage(queryForm.value)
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
    lineName: '',
    lineType: ''
  }
  executeQuery()
}

// 打开新增对话框
const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '新增线路'
  lineForm.value = {
    id: null,
    lineCode: '',
    lineName: '',
    lineType: '',
    startStationId: null,
    endStationId: null,
    totalMileage: null,
    operationStatus: ''
  }
  dialogVisible.value = true
}

// 编辑线路
const editLine = async (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑线路'
  
  // 获取线路详情
  try {
    const response = await getLineByCode(row.lineCode)
    if (response.success) {
      lineForm.value = { ...response.data }
      dialogVisible.value = true
    } else {
      ElMessage.error('获取线路详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取线路详情失败:', error)
    ElMessage.error('获取线路详情失败: ' + error.message)
  }
}

// 查看线路详情
const viewLineDetails = async (row) => {
  try {
    const response = await getLineByCode(row.lineCode)
    if (response.success) {
      selectedLine.value = { ...response.data }
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取线路详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取线路详情失败:', error)
    ElMessage.error('获取线路详情失败: ' + error.message)
  }
}

// 删除线路
const deleteLineRecord = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除线路 "${row.lineName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await apiDeleteLine(row.lineCode)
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
const submitLineForm = async () => {
  if (!lineFormRef.value) return
  
  // 验证表单
  const valid = await lineFormRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }
  
  try {
    let response
    if (isEdit.value) {
      // 更新线路
      response = await updateLine(lineForm.value)
    } else {
      // 新增线路
      response = await addLine(lineForm.value)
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