<template>
  <div class="line-station-management-section">
    <h3>线路站点关系管理</h3>
    <el-form :model="queryForm" label-width="140px" class="query-form">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="线路编码">
            <el-input 
              v-model="queryForm.lineCode" 
              placeholder="请输入线路编码（精确查询）" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="站点ID">
            <el-input 
              v-model.number="queryForm.siteId" 
              type="number"
              placeholder="请输入站点ID（精确查询）" 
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
            <el-button type="success" @click="openAddDialog">新增线路站点关系</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <div class="query-results">
      <el-table :data="queryResults" style="width: 100%" stripe :loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="lineCode" label="线路编码" width="120" />
        <el-table-column prop="siteId" label="站点ID" width="100" />
        <el-table-column prop="lineSiteId" label="线路站点ID" width="120" />
        <el-table-column prop="previousSiteId" label="上一站ID" width="100">
          <template #default="{ row }">
            {{ row.previousSiteId || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="lineDistance" label="站间距离(km)" width="120">
          <template #default="{ row }">
            {{ row.lineDistance ? row.lineDistance.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="nextSiteId" label="下一站ID" width="100">
          <template #default="{ row }">
            {{ row.nextSiteId || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="isStartStation" label="是否起始站" width="120">
          <template #default="{ row }">
            <el-tag :type="row.isStartStation === 1 ? 'success' : 'info'">
              {{ row.isStartStation === 1 ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isEndStation" label="是否终点站" width="120">
          <template #default="{ row }">
            <el-tag :type="row.isEndStation === 1 ? 'success' : 'info'">
              {{ row.isEndStation === 1 ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="transportDistance" label="运输距离(km)" width="120">
          <template #default="{ row }">
            {{ row.transportDistance ? row.transportDistance.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="lineNumber" label="线路代码" width="120" />
        <el-table-column prop="needStop" label="是否停靠" width="100">
          <template #default="{ row }">
            <el-tag :type="row.needStop === 1 ? 'success' : 'warning'">
              {{ row.needStop === 1 ? '停靠' : '不停靠' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="150">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button size="small" @click="editLineStation(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteLineStationRecord(row)">删除</el-button>
            <el-button size="small" type="info" @click="viewLineStationDetails(row)">详情</el-button>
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
    
    <!-- 新增/编辑线路站点关系对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="60%"
      :before-close="handleDialogClose"
    >
      <el-form :model="lineStationForm" :rules="lineStationFormRules" ref="lineStationFormRef" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ID" prop="id" v-if="isEdit">
              <el-input 
                v-model.number="lineStationForm.id" 
                type="number"
                :disabled="true"
                placeholder="ID" 
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="线路编码" prop="lineCode">
              <el-input 
                v-model="lineStationForm.lineCode" 
                :disabled="isEdit"
                placeholder="请输入线路编码" 
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="站点ID" prop="siteId">
              <el-input v-model.number="lineStationForm.siteId" type="number" placeholder="请输入站点ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="线路站点ID" prop="lineSiteId">
              <el-input v-model.number="lineStationForm.lineSiteId" type="number" placeholder="请输入线路站点ID（线路内序号）" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上一站ID" prop="previousSiteId">
              <el-input v-model.number="lineStationForm.previousSiteId" type="number" placeholder="请输入上一站ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下一站ID" prop="nextSiteId">
              <el-input v-model.number="lineStationForm.nextSiteId" type="number" placeholder="请输入下一站ID" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="站间距离(km)" prop="lineDistance">
              <el-input v-model.number="lineStationForm.lineDistance" type="number" placeholder="请输入站间距离" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运输距离(km)" prop="transportDistance">
              <el-input v-model.number="lineStationForm.transportDistance" type="number" placeholder="请输入运输距离" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否起始站" prop="isStartStation">
              <el-select
                v-model="lineStationForm.isStartStation"
                placeholder="请选择是否起始站"
                style="width: 100%"
              >
                <el-option label="是" :value="1" />
                <el-option label="否" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否终点站" prop="isEndStation">
              <el-select
                v-model="lineStationForm.isEndStation"
                placeholder="请选择是否终点站"
                style="width: 100%"
              >
                <el-option label="是" :value="1" />
                <el-option label="否" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="线路代码" prop="lineNumber">
              <el-input v-model="lineStationForm.lineNumber" placeholder="请输入线路代码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否停靠" prop="needStop">
              <el-select
                v-model="lineStationForm.needStop"
                placeholder="请选择是否停靠"
                style="width: 100%"
              >
                <el-option label="停靠" :value="1" />
                <el-option label="不停靠" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="submitLineStationForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="线路站点关系详情"
      width="60%"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="主键ID">{{ selectedLineStation.id }}</el-descriptions-item>
        <el-descriptions-item label="线路编码">{{ selectedLineStation.lineCode }}</el-descriptions-item>
        <el-descriptions-item label="站点ID">{{ selectedLineStation.siteId }}</el-descriptions-item>
        <el-descriptions-item label="线路站点ID">{{ selectedLineStation.lineSiteId }}</el-descriptions-item>
        <el-descriptions-item label="上一站ID">{{ selectedLineStation.previousSiteId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="下一站ID">{{ selectedLineStation.nextSiteId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="站间距离(km)">{{ selectedLineStation.lineDistance ? selectedLineStation.lineDistance.toFixed(2) : '0.00' }}</el-descriptions-item>
        <el-descriptions-item label="运输距离(km)">{{ selectedLineStation.transportDistance ? selectedLineStation.transportDistance.toFixed(2) : '0.00' }}</el-descriptions-item>
        <el-descriptions-item label="是否起始站">
          <el-tag :type="selectedLineStation.isStartStation === 1 ? 'success' : 'info'">
            {{ selectedLineStation.isStartStation === 1 ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否终点站">
          <el-tag :type="selectedLineStation.isEndStation === 1 ? 'success' : 'info'">
            {{ selectedLineStation.isEndStation === 1 ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="线路代码">{{ selectedLineStation.lineNumber }}</el-descriptions-item>
        <el-descriptions-item label="是否停靠">
          <el-tag :type="selectedLineStation.needStop === 1 ? 'success' : 'warning'">
            {{ selectedLineStation.needStop === 1 ? '停靠' : '不停靠' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(selectedLineStation.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(selectedLineStation.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ selectedLineStation.createBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新人">{{ selectedLineStation.updateBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数据状态">{{ selectedLineStation.status === 1 ? '有效' : '无效' }}</el-descriptions-item>
        <el-descriptions-item label="是否删除">{{ selectedLineStation.isDeleted === 0 ? '未删除' : '已删除' }}</el-descriptions-item>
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
  getLineStationPage, 
  getLineStationById, 
  addLineStation, 
  updateLineStation, 
  deleteLineStation
} from '@/api/linestation.js'

// 响应式数据
const queryForm = ref({
  current: 1,
  size: 10,
  lineCode: '',
  siteId: null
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
const selectedLineStation = ref({})

// 线路站点关系表单
const lineStationForm = ref({
  id: null,
  lineCode: '',
  siteId: null,
  lineSiteId: null,
  previousSiteId: null,
  lineDistance: null,
  nextSiteId: null,
  isStartStation: 0,
  isEndStation: 0,
  transportDistance: null,
  lineNumber: '',
  needStop: 1
})

// 表单验证规则
const lineStationFormRules = {
  lineCode: [
    { required: true, message: '请输入线路编码', trigger: 'blur' },
    { min: 1, max: 50, message: '线路编码长度应在1-50之间', trigger: 'blur' }
  ],
  siteId: [
    { required: true, message: '请输入站点ID', trigger: 'blur' },
    { type: 'number', message: '站点ID必须为数字', trigger: 'blur' }
  ],
  lineSiteId: [
    { required: true, message: '请输入线路站点ID', trigger: 'blur' },
    { type: 'number', message: '线路站点ID必须为数字', trigger: 'blur' }
  ],
  isStartStation: [
    { required: true, message: '请选择是否起始站', trigger: 'change' },
    { type: 'number', message: '是否起始站必须为数字', trigger: 'blur' }
  ],
  isEndStation: [
    { required: true, message: '请选择是否终点站', trigger: 'change' },
    { type: 'number', message: '是否终点站必须为数字', trigger: 'blur' }
  ],
  needStop: [
    { required: true, message: '请选择是否停靠', trigger: 'change' },
    { type: 'number', message: '是否停靠必须为数字', trigger: 'blur' }
  ]
}

const lineStationFormRef = ref(null)

// 初始化数据
onMounted(() => {
  executeQuery()
})

// 查询线路站点关系列表
const executeQuery = async () => {
  loading.value = true
  try {
    const response = await getLineStationPage(queryForm.value)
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
    lineCode: '',
    siteId: null
  }
  executeQuery()
}

// 打开新增对话框
const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '新增线路站点关系'
  lineStationForm.value = {
    id: null,
    lineCode: '',
    siteId: null,
    lineSiteId: null,
    previousSiteId: null,
    lineDistance: null,
    nextSiteId: null,
    isStartStation: 0,
    isEndStation: 0,
    transportDistance: null,
    lineNumber: '',
    needStop: 1
  }
  dialogVisible.value = true
}

// 编辑线路站点关系
const editLineStation = async (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑线路站点关系'
  
  // 获取线路站点关系详情
  try {
    const response = await getLineStationById(row.id)
    if (response.success) {
      lineStationForm.value = { ...response.data }
      dialogVisible.value = true
    } else {
      ElMessage.error('获取线路站点关系详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取线路站点关系详情失败:', error)
    ElMessage.error('获取线路站点关系详情失败: ' + error.message)
  }
}

// 查看线路站点关系详情
const viewLineStationDetails = async (row) => {
  try {
    const response = await getLineStationById(row.id)
    if (response.success) {
      selectedLineStation.value = { ...response.data }
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取线路站点关系详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取线路站点关系详情失败:', error)
    ElMessage.error('获取线路站点关系详情失败: ' + error.message)
  }
}

// 删除线路站点关系
const deleteLineStationRecord = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除ID为 "${row.id}" 的线路站点关系吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await deleteLineStation(row.id)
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
const submitLineStationForm = async () => {
  if (!lineStationFormRef.value) return
  
  // 验证表单
  const valid = await lineStationFormRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }
  
  try {
    let response
    if (isEdit.value) {
      // 更新线路站点关系
      response = await updateLineStation(lineStationForm.value)
    } else {
      // 新增线路站点关系
      response = await addLineStation(lineStationForm.value)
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
