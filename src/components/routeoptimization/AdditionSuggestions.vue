<template>
  <div class="addition-suggestions-container">
    <div class="page-header">
      <h2>增车建议管理</h2>
      <p class="page-description">查询、修改和审核增车建议</p>
    </div>

    <!-- 搜索和筛选区域 -->
    <div class="filter-section">
      <el-form :model="queryParams" inline class="filter-form">
        <el-form-item label="线路编码">
          <el-input 
            v-model="queryParams.lineCode" 
            placeholder="请输入线路编码" 
            clearable
            @keyup.enter="fetchSuggestions"
          />
        </el-form-item>
        <el-form-item label="区间">
          <el-input 
            v-model="queryParams.section" 
            placeholder="请输入区间" 
            clearable
            @keyup.enter="fetchSuggestions"
          />
        </el-form-item>
        <el-form-item label="建议状态">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
            <el-option label="待处理" value="PENDING" />
            <el-option label="已批准" value="APPROVED" />
            <el-option label="已拒绝" value="REJECTED" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建类型">
          <el-select v-model="queryParams.createdBy" placeholder="请选择创建类型" clearable>
            <el-option label="系统生成" value="SYSTEM" />
            <el-option label="人工添加" value="MANUAL" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchSuggestions">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <div class="table-section">
      <el-table 
        :data="suggestionsList" 
        stripe 
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="lineCode" label="线路编码" width="120" />
        <el-table-column prop="section" label="区间" width="150" />
        <el-table-column prop="suggestedTrainNumber" label="建议车次号" width="120" />
        <el-table-column prop="departureTime" label="发车时间" width="120" />
        <el-table-column prop="arrivalTime" label="到达时间" width="120" />
        <el-table-column prop="carriageCount" label="编组数量" width="100" />
        <el-table-column prop="trainType" label="建议车型" width="120" />
        <el-table-column prop="reason" label="建议原因" width="200" show-overflow-tooltip />
        <el-table-column prop="expectedLoadRate" label="预计满载率" width="120">
          <template #default="{ row }">
            {{ row.expectedLoadRate }}%
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag 
              :type="getStatusTagType(row.status)"
              size="small"
            >
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdBy" label="创建类型" width="100">
          <template #default="{ row }">
            <el-tag 
              :type="getCreatedByTagType(row.createdBy)"
              size="small"
            >
              {{ getCreatedByText(row.createdBy) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button 
              size="small" 
              type="primary" 
              @click="editSuggestion(row)"
              :disabled="row.status !== 'PENDING'"
            >
              修改
            </el-button>
            <el-button 
              size="small" 
              type="success" 
              @click="approveSuggestion(row)"
              :disabled="row.status !== 'PENDING'"
            >
              批准
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="rejectSuggestion(row)"
              :disabled="row.status !== 'PENDING'"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      title="修改增车建议" 
      width="600px"
      :before-close="handleCloseEditDialog"
    >
      <el-form 
        :model="editForm" 
        :rules="editFormRules" 
        ref="editFormRef"
        label-width="120px"
      >
        <el-form-item label="线路编码" prop="lineCode">
          <el-input v-model="editForm.lineCode" disabled />
        </el-form-item>
        <el-form-item label="区间" prop="section">
          <el-input v-model="editForm.section" />
        </el-form-item>
        <el-form-item label="建议车次号" prop="suggestedTrainNumber">
          <el-input v-model="editForm.suggestedTrainNumber" />
        </el-form-item>
        <el-form-item label="发车时间" prop="departureTime">
          <el-time-picker 
            v-model="editForm.departureTime" 
            format="HH:mm:ss"
            value-format="HH:mm:ss"
            placeholder="选择发车时间"
          />
        </el-form-item>
        <el-form-item label="到达时间" prop="arrivalTime">
          <el-time-picker 
            v-model="editForm.arrivalTime" 
            format="HH:mm:ss"
            value-format="HH:mm:ss"
            placeholder="选择到达时间"
          />
        </el-form-item>
        <el-form-item label="编组数量" prop="carriageCount">
          <el-input-number 
            v-model="editForm.carriageCount" 
            :min="1" 
            :max="20" 
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="建议车型" prop="trainType">
          <el-input v-model="editForm.trainType" />
        </el-form-item>
        <el-form-item label="建议原因" prop="reason">
          <el-input 
            v-model="editForm.reason" 
            type="textarea"
            :rows="3"
            placeholder="请输入建议原因"
          />
        </el-form-item>
        <el-form-item label="预计满载率" prop="expectedLoadRate">
          <el-input-number 
            v-model="editForm.expectedLoadRate" 
            :min="0" 
            :max="100" 
            :precision="2"
            controls-position="right"
            placeholder="请输入预计满载率"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseEditDialog">取消</el-button>
          <el-button type="primary" @click="submitEditForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getAdditionSuggestionsPaging, 
  updateSuggestionStatus,
  addManualAdditionSuggestion,
  updateAdditionSuggestion
} from '@/api/lineoptimization.js'

// 响应式数据
const loading = ref(false)
const suggestionsList = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 查询参数
const queryParams = ref({
  lineCode: '',
  section: '',
  status: '',
  createdBy: ''
})

// 编辑相关
const editDialogVisible = ref(false)
const editFormRef = ref()
const editForm = ref({
  id: '',
  lineCode: '',
  section: '',
  suggestedTrainNumber: '',
  departureTime: '',
  arrivalTime: '',
  carriageCount: 8,
  trainType: '',
  reason: '',
  expectedLoadRate: 75.0
})

// 编辑表单验证规则
const editFormRules = {
  section: [
    { required: true, message: '请输入区间', trigger: 'blur' }
  ],
  suggestedTrainNumber: [
    { required: true, message: '请输入建议车次号', trigger: 'blur' }
  ],
  departureTime: [
    { required: true, message: '请选择发车时间', trigger: 'change' }
  ],
  arrivalTime: [
    { required: true, message: '请选择到达时间', trigger: 'change' }
  ],
  carriageCount: [
    { required: true, message: '请输入编组数量', trigger: 'blur' },
    { type: 'number', min: 1, max: 20, message: '编组数量应在1-20之间', trigger: 'blur' }
  ],
  trainType: [
    { required: true, message: '请输入建议车型', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入建议原因', trigger: 'blur' }
  ],
  expectedLoadRate: [
    { required: true, message: '请输入预计满载率', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '预计满载率应在0-100之间', trigger: 'blur' }
  ]
}

// 获取增车建议列表
const fetchSuggestions = async () => {
  loading.value = true
  try {
    const params = {
      current: currentPage.value,
      size: pageSize.value,
      ...queryParams.value
    }
    
    const response = await getAdditionSuggestionsPaging(params)
    if (response.success) {
      suggestionsList.value = response.data.records
      total.value = response.data.total
      
      // 调试：检查返回的数据中是否包含ID
      console.log('获取的增车建议数据:', response.data.records);
      if (response.data.records && response.data.records.length > 0) {
        console.log('第一条记录的ID:', response.data.records[0].id);
      }
    } else {
      ElMessage.error(response.message || '获取增车建议失败')
    }
  } catch (error) {
    console.error('获取增车建议失败:', error)
    ElMessage.error('获取增车建议失败')
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.value = {
    lineCode: '',
    section: '',
    status: '',
    createdBy: ''
  }
  currentPage.value = 1
  fetchSuggestions()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchSuggestions()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchSuggestions()
}

// 状态相关方法
const getStatusText = (status) => {
  switch (status) {
    case 'PENDING': return '待处理'
    case 'APPROVED': return '已批准'
    case 'REJECTED': return '已拒绝'
    default: return status
  }
}

const getStatusTagType = (status) => {
  switch (status) {
    case 'PENDING': return 'warning'
    case 'APPROVED': return 'success'
    case 'REJECTED': return 'danger'
    default: return 'info'
  }
}

// 创建类型相关方法
const getCreatedByText = (createdBy) => {
  switch (createdBy) {
    case 'SYSTEM': return '系统生成'
    case 'MANUAL': return '人工添加'
    default: return createdBy
  }
}

const getCreatedByTagType = (createdBy) => {
  switch (createdBy) {
    case 'SYSTEM': return 'primary'
    case 'MANUAL': return 'info'
    default: return 'info'
  }
}

// 编辑建议
const editSuggestion = (row) => {
  // 验证ID是否有效
  if (!row.id || row.id === 'undefined' || row.id === undefined || row.id === null) {
    ElMessage.error('建议ID无效，无法执行修改操作');
    console.error('无效的建议ID:', row.id);
    return;
  }
  
  editForm.value = { ...row }
  editDialogVisible.value = true
}

// 关闭编辑对话框
const handleCloseEditDialog = () => {
  editDialogVisible.value = false
  if (editFormRef.value) {
    editFormRef.value.resetFields()
  }
}

// 提交编辑表单
const submitEditForm = async () => {
  if (editFormRef.value) {
    await editFormRef.value.validate(async (valid) => {
      if (valid) {
        try {
          // 验证线路编码是否与区间信息匹配，并符合命名规范
          const [startStation, endStation] = editForm.value.section.split('-');
          const expectedLineCode = `LINE-${startStation.trim()}_${endStation.trim()}`;
          
          if (editForm.value.lineCode !== expectedLineCode) {
            // 更新线路编码以符合命名规范
            editForm.value.lineCode = expectedLineCode;
          }
          
          // 调用更新建议的API
          const { id, ...updateData } = editForm.value;
          
          const response = await updateAdditionSuggestion(id, updateData);
          if (response.success) {
            ElMessage.success('修改成功');
            editDialogVisible.value = false;
            fetchSuggestions(); // 重新获取数据
          } else {
            ElMessage.error(response.message || '修改失败');
          }
        } catch (error) {
          console.error('修改增车建议失败:', error)
          ElMessage.error('修改增车建议失败')
        }
      } else {
        ElMessage.error('请填写完整的信息')
      }
    })
  }
}

// 批准建议
const approveSuggestion = async (row) => {
  try {
    // 验证ID是否有效
    if (!row.id || row.id === 'undefined' || row.id === undefined || row.id === null) {
      ElMessage.error('建议ID无效，无法执行审核操作');
      console.error('无效的建议ID:', row.id);
      return;
    }
    
    await ElMessageBox.confirm(
      `确定要批准该增车建议吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await updateSuggestionStatus(row.id, 'APPROVED')
    if (response.success) {
      ElMessage.success('批准成功')
      fetchSuggestions() // 重新获取数据
    } else {
      ElMessage.error(response.message || '批准失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批准增车建议失败:', error)
      ElMessage.error('批准失败')
    }
  }
}

// 拒绝建议
const rejectSuggestion = async (row) => {
  try {
    // 验证ID是否有效
    if (!row.id || row.id === 'undefined' || row.id === undefined || row.id === null) {
      ElMessage.error('建议ID无效，无法执行审核操作');
      console.error('无效的建议ID:', row.id);
      return;
    }
    
    await ElMessageBox.confirm(
      `确定要拒绝该增车建议吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await updateSuggestionStatus(row.id, 'REJECTED')
    if (response.success) {
      ElMessage.success('拒绝成功')
      fetchSuggestions() // 重新获取数据
    } else {
      ElMessage.error(response.message || '拒绝失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('拒绝增车建议失败:', error)
      ElMessage.error('拒绝失败')
    }
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchSuggestions()
})
</script>

<style scoped>
.addition-suggestions-container {
  margin-top: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.page-header h2 {
  color: #1890ff;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.page-description {
  color: #666;
  font-size: 1.1rem;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
}

.filter-form .el-form-item {
  margin-right: 20px;
  margin-bottom: 10px;
}

.table-section {
  margin-bottom: 20px;
}

.pagination-section {
  text-align: center;
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
