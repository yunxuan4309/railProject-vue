<template>
  <div class="station-management-section">
    <h3>站点管理</h3>
    <el-form :model="queryForm" label-width="120px" class="query-form">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="站点名称">
            <el-input 
              v-model="queryForm.stationName" 
              placeholder="请输入站点名称（模糊查询）" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="所属城市">
            <el-input 
              v-model="queryForm.city" 
              placeholder="请输入所属城市（模糊查询）" 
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
            <el-button type="success" @click="openAddDialog">新增站点</el-button>
            <el-button type="info" @click="getLevelStat">等级统计</el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <div class="query-results">
      <el-table :data="queryResults" style="width: 100%" stripe :loading="loading">
        <el-table-column prop="siteId" label="站点ID" width="100" />
        <el-table-column prop="stationName" label="站点名称" width="120" />
        <el-table-column prop="siteCode" label="站点代码" width="100" />
        <el-table-column prop="stationAlias" label="站点小名" width="100" />
        <el-table-column prop="stationLevel" label="站点等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.stationLevel)">
              {{ row.stationLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="city" label="所属城市" width="100" />
        <el-table-column prop="platformCount" label="站台数量" width="100" />
        <el-table-column prop="gateCount" label="检票口数量" width="120" />
        <el-table-column prop="isDisabled" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isDisabled === 0 ? 'success' : 'danger'">
              {{ row.isDisabled === 0 ? '启用' : '停用' }}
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
            <el-button size="small" @click="editStation(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteStationRecord(row)">删除</el-button>
            <el-button size="small" type="info" @click="viewStationDetails(row)">详情</el-button>
            <el-button size="small" type="warning" @click="validateLevel(row)">验证等级</el-button>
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
    
    <!-- 新增/编辑站点对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="60%"
      :before-close="handleDialogClose"
    >
      <el-form :model="stationForm" :rules="stationFormRules" ref="stationFormRef" label-width="130px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="站点ID" prop="siteId">
              <el-input 
                v-model.number="stationForm.siteId" 
                :disabled="isEdit"
                type="number"
                placeholder="请输入站点ID" 
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="站点名称" prop="stationName">
              <el-input v-model="stationForm.stationName" placeholder="请输入站点名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="类型ID" prop="typeId">
              <el-input v-model.number="stationForm.typeId" type="number" placeholder="请输入类型ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运输方式编码" prop="transportModeCode">
              <el-input v-model.number="stationForm.transportModeCode" type="number" placeholder="请输入运输方式编码" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="站点代码" prop="siteCode">
              <el-input v-model="stationForm.siteCode" placeholder="请输入站点代码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="站点电报码" prop="stationTelecode">
              <el-input v-model="stationForm.stationTelecode" placeholder="请输入站点电报码" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="站点小名" prop="stationAlias">
              <el-input v-model="stationForm.stationAlias" placeholder="请输入站点小名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="站点等级" prop="stationLevel">
              <el-select
                v-model="stationForm.stationLevel"
                placeholder="请选择站点等级"
                style="width: 100%"
              >
                <el-option label="特等" value="特等" />
                <el-option label="一等" value="一等" />
                <el-option label="二等" value="二等" />
                <el-option label="三等" value="三等" />
                <el-option label="四等" value="四等" />
                <el-option label="五等" value="五等" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="经度" prop="longitude">
              <el-input v-model.number="stationForm.longitude" type="number" placeholder="请输入经度" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度" prop="latitude">
              <el-input v-model.number="stationForm.latitude" type="number" placeholder="请输入纬度" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="站台数量" prop="platformCount">
              <el-input v-model.number="stationForm.platformCount" type="number" placeholder="请输入站台数量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检票口数量" prop="gateCount">
              <el-input v-model.number="stationForm.gateCount" type="number" placeholder="请输入检票口数量" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属城市" prop="city">
              <el-input v-model="stationForm.city" placeholder="请输入所属城市" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否停用" prop="isDisabled">
              <el-select
                v-model="stationForm.isDisabled"
                placeholder="请选择是否停用"
                style="width: 100%"
              >
                <el-option label="启用" :value="0" />
                <el-option label="停用" :value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="submitStationForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="站点详情"
      width="60%"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="主键ID">{{ selectedStation.id }}</el-descriptions-item>
        <el-descriptions-item label="站点ID">{{ selectedStation.siteId }}</el-descriptions-item>
        <el-descriptions-item label="站点名称">{{ selectedStation.stationName }}</el-descriptions-item>
        <el-descriptions-item label="类型ID">{{ selectedStation.typeId }}</el-descriptions-item>
        <el-descriptions-item label="运输方式编码">{{ selectedStation.transportModeCode }}</el-descriptions-item>
        <el-descriptions-item label="站点代码">{{ selectedStation.siteCode }}</el-descriptions-item>
        <el-descriptions-item label="站点电报码">{{ selectedStation.stationTelecode }}</el-descriptions-item>
        <el-descriptions-item label="站点小名">{{ selectedStation.stationAlias }}</el-descriptions-item>
        <el-descriptions-item label="站点等级">
          <el-tag :type="getLevelType(selectedStation.stationLevel)">
            {{ selectedStation.stationLevel }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="经度">{{ selectedStation.longitude }}</el-descriptions-item>
        <el-descriptions-item label="纬度">{{ selectedStation.latitude }}</el-descriptions-item>
        <el-descriptions-item label="站台数量">{{ selectedStation.platformCount }}</el-descriptions-item>
        <el-descriptions-item label="检票口数量">{{ selectedStation.gateCount }}</el-descriptions-item>
        <el-descriptions-item label="所属城市">{{ selectedStation.city }}</el-descriptions-item>
        <el-descriptions-item label="是否停用">
          <el-tag :type="selectedStation.isDisabled === 0 ? 'success' : 'danger'">
            {{ selectedStation.isDisabled === 0 ? '启用' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(selectedStation.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(selectedStation.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ selectedStation.createBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新人">{{ selectedStation.updateBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数据状态">{{ selectedStation.status === 1 ? '有效' : '无效' }}</el-descriptions-item>
        <el-descriptions-item label="是否删除">{{ selectedStation.isDeleted === 0 ? '未删除' : '已删除' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 等级验证对话框 -->
    <el-dialog
      v-model="validateDialogVisible"
      title="站点等级验证"
      width="40%"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="站点ID">{{ validatingStation.siteId }}</el-descriptions-item>
        <el-descriptions-item label="站点名称">{{ validatingStation.stationName }}</el-descriptions-item>
        <el-descriptions-item label="站点等级">{{ validatingStation.stationLevel }}</el-descriptions-item>
        <el-descriptions-item label="验证结果">
          <el-tag :type="validatingStation.isValid ? 'success' : 'danger'">
            {{ validatingStation.isValid ? '有效' : '无效' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="验证消息">{{ validatingStation.message }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="validateDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 等级统计对话框 -->
    <el-dialog
      v-model="statDialogVisible"
      title="站点等级统计"
      width="50%"
    >
      <div class="level-statistics">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="总站点数">{{ levelStat.totalStations }}</el-descriptions-item>
        </el-descriptions>
        
        <div class="chart-container">
          <h4>等级分布</h4>
          <div class="level-distribution">
            <div 
              v-for="(count, level) in levelStat.levelDistribution" 
              :key="level"
              class="level-item"
            >
              <span class="level-name">{{ level }}</span>
              <el-progress 
                :percentage="calculatePercentage(count, levelStat.totalStations)" 
                :color="getLevelColor(level)"
                :format="() => `${count}个`"
              />
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="statDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getStationPage, 
  getStationById, 
  addStation, 
  updateStation, 
  deleteStation, 
  getStationLevelStat,
  validateStationLevel,
  validateStationLevelGet
} from '@/api/stations.js'

// 响应式数据
const queryForm = ref({
  current: 1,
  size: 10,
  stationName: '',
  city: ''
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
const validateDialogVisible = ref(false)
const statDialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const selectedStation = ref({})
const validatingStation = ref({})
const levelStat = ref({
  totalStations: 0,
  levelDistribution: {}
})

// 站点表单
const stationForm = ref({
  siteId: null,
  stationName: '',
  typeId: null,
  transportModeCode: null,
  siteCode: '',
  stationTelecode: '',
  stationAlias: '',
  stationLevel: '特等',
  longitude: null,
  latitude: null,
  platformCount: null,
  gateCount: null,
  city: '',
  isDisabled: 0
})

// 表单验证规则
const stationFormRules = {
  siteId: [
    { required: true, message: '请输入站点ID', trigger: 'blur' },
    { type: 'number', message: '站点ID必须为数字', trigger: 'blur' }
  ],
  stationName: [
    { required: true, message: '请输入站点名称', trigger: 'blur' },
    { min: 1, max: 100, message: '站点名称长度应在1-100之间', trigger: 'blur' }
  ],
  typeId: [
    { required: true, message: '请输入类型ID', trigger: 'blur' },
    { type: 'number', message: '类型ID必须为数字', trigger: 'blur' }
  ],
  transportModeCode: [
    { required: true, message: '请输入运输方式编码', trigger: 'blur' },
    { type: 'number', message: '运输方式编码必须为数字', trigger: 'blur' }
  ],
  siteCode: [
    { required: true, message: '请输入站点代码', trigger: 'blur' },
    { min: 1, max: 20, message: '站点代码长度应在1-20之间', trigger: 'blur' }
  ],
  stationLevel: [
    { required: true, message: '请选择站点等级', trigger: 'change' }
  ],
  platformCount: [
    { required: true, message: '请输入站台数量', trigger: 'blur' },
    { type: 'number', message: '站台数量必须为数字', trigger: 'blur' }
  ],
  gateCount: [
    { required: true, message: '请输入检票口数量', trigger: 'blur' },
    { type: 'number', message: '检票口数量必须为数字', trigger: 'blur' }
  ],
  city: [
    { required: true, message: '请输入所属城市', trigger: 'blur' },
    { min: 1, max: 50, message: '城市名称长度应在1-50之间', trigger: 'blur' }
  ],
  isDisabled: [
    { required: true, message: '请选择是否停用', trigger: 'change' },
    { type: 'number', message: '是否停用必须为数字', trigger: 'blur' }
  ]
}

const stationFormRef = ref(null)

// 初始化数据
onMounted(() => {
  executeQuery()
})

// 查询站点列表
const executeQuery = async () => {
  loading.value = true
  try {
    const response = await getStationPage(queryForm.value)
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
    stationName: '',
    city: ''
  }
  executeQuery()
}

// 打开新增对话框
const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '新增站点'
  stationForm.value = {
    siteId: null,
    stationName: '',
    typeId: null,
    transportModeCode: null,
    siteCode: '',
    stationTelecode: '',
    stationAlias: '',
    stationLevel: '特等',
    longitude: null,
    latitude: null,
    platformCount: null,
    gateCount: null,
    city: '',
    isDisabled: 0
  }
  dialogVisible.value = true
}

// 编辑站点
const editStation = async (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑站点'
  
  // 获取站点详情
  try {
    const response = await getStationById(row.siteId)
    if (response.success) {
      stationForm.value = { ...response.data }
      dialogVisible.value = true
    } else {
      ElMessage.error('获取站点详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取站点详情失败:', error)
    ElMessage.error('获取站点详情失败: ' + error.message)
  }
}

// 查看站点详情
const viewStationDetails = async (row) => {
  try {
    const response = await getStationById(row.siteId)
    if (response.success) {
      selectedStation.value = { ...response.data }
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取站点详情失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取站点详情失败:', error)
    ElMessage.error('获取站点详情失败: ' + error.message)
  }
}

// 删除站点
const deleteStationRecord = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除站点 "${row.stationName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await deleteStation(row.siteId)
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
const submitStationForm = async () => {
  if (!stationFormRef.value) return
  
  // 验证表单
  const valid = await stationFormRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }
  
  try {
    let response
    if (isEdit.value) {
      // 更新站点
      response = await updateStation(stationForm.value)
    } else {
      // 新增站点
      response = await addStation(stationForm.value)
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

// 获取等级类型
const getLevelType = (level) => {
  switch (level) {
    case '特等': return 'danger'
    case '一等': return 'warning'
    case '二等': return 'primary'
    case '三等': return 'info'
    case '四等': return 'success'
    case '五等': return 'info'
    default: return 'info'
  }
}

// 获取等级颜色
const getLevelColor = (level) => {
  switch (level) {
    case '特等': return '#f56c6c'
    case '一等': return '#e6a23c'
    case '二等': return '#409eff'
    case '三等': return '#909399'
    case '四等': return '#67c23a'
    case '五等': return '#909399'
    default: return '#909399'
  }
}

// 计算百分比
const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0
  return Math.round((value / total) * 100)
}

// 验证站点等级
const validateLevel = async (row) => {
  try {
    // 使用GET方式验证
    const response = await validateStationLevelGet({
      siteId: row.siteId,
      stationLevel: row.stationLevel
    })
    
    if (response.success) {
      validatingStation.value = { ...response.data }
      validateDialogVisible.value = true
      ElMessage.success('验证成功: ' + response.data.message)
    } else {
      ElMessage.error('验证失败: ' + response.message)
    }
  } catch (error) {
    console.error('验证站点等级失败:', error)
    ElMessage.error('验证失败: ' + error.message)
  }
}

// 获取等级统计
const getLevelStat = async () => {
  try {
    const response = await getStationLevelStat()
    
    if (response.success) {
      levelStat.value = { ...response.data }
      statDialogVisible.value = true
      ElMessage.success('统计获取成功')
    } else {
      ElMessage.error('获取统计失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取等级统计失败:', error)
    ElMessage.error('获取统计失败: ' + error.message)
  }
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

.level-statistics {
  min-height: 200px;
}

.level-distribution {
  margin-top: 1rem;
}

.level-item {
  margin-bottom: 1rem;
}

.level-name {
  display: inline-block;
  width: 80px;
  margin-right: 1rem;
  vertical-align: top;
}
</style>