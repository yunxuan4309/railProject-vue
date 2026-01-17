<template>
  <div class="data-management-container">
  <!-- 顶部全局筛选区域已注释
    <div class="header-section">
      <div class="header-content">
        <div class="filter-area">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="date-filter"
          />
          <el-select v-model="selectedStation" placeholder="选择站点" class="station-filter">
            <el-option label="全部站点" value="" />
            <el-option label="北京南站" value="bjn" />
            <el-option label="上海虹桥" value="shhq" />
            <el-option label="广州南站" value="gzn" />
            <el-option label="深圳北站" value="szb" />
          </el-select>
          <el-select v-model="selectedLine" placeholder="选择线路" class="line-filter">
            <el-option label="全部线路" value="" />
            <el-option label="京沪高铁" value="jhgt" />
            <el-option label="京广高铁" value="jggt" />
            <el-option label="沪昆高铁" value="hkgt" />
          </el-select>
        </div>
        <div class="user-actions">
          <el-button type="primary">导入数据</el-button>
          <el-dropdown>
            <el-button type="info">
              用户中心 <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
顶部全局筛选区域已注释 -->

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 左侧导航栏 -->
      <div class="sidebar-section">
        <nav class="navigation-menu">
          <div class="user-info">
            <div class="avatar">
              <el-avatar :size="40" :src="circleUrl" />
            </div>
            <div class="user-details">
              <div class="username">管理员</div>
              <div class="role">系统管理员</div>
            </div>
          </div>

          <div class="menu-group">
            <h3 class="menu-title">核心功能模块</h3>
            <ul class="menu-list">
              <li class="menu-item" :class="{ active: activeMenu === 'dashboard' }" @click="switchMenu('dashboard')">
                <el-icon><DataAnalysis /></el-icon>
                <span class="menu-text">首页</span>
              </li>
              <li class="menu-item" :class="{ active: activeMenu === 'data' }" @click="switchMenu('data')">
                <el-icon><FolderOpened /></el-icon>
                <span class="menu-text">数据管理</span>
              </li>
              <li class="menu-item" :class="{ active: activeMenu === 'passenger' }" @click="switchMenu('passenger')">
                <el-icon><User /></el-icon>
                <span class="menu-text">客流分析</span>
              </li>
              <li class="menu-item" :class="{ active: activeMenu === 'route' }" @click="switchMenu('route')">
                <el-icon><TrendCharts /></el-icon>
                <span class="menu-text">线路优化</span>
              </li>
              <li class="menu-item" :class="{ active: activeMenu === 'station' }" @click="switchMenu('station')">
                <el-icon><LocationInformation /></el-icon>
                <span class="menu-text">站点评估</span>
              </li>
            </ul>
          </div>

          <div class="menu-group">
            <h3 class="menu-title">高级功能</h3>
            <ul class="menu-list">
              <!-- <li class="menu-item" :class="{ active: activeMenu === 'visualization' }" @click="switchMenu('visualization')">
                <el-icon><Monitor /></el-icon>
                <span class="menu-text">可视化展示</span>
              </li> -->
              <li class="menu-item" :class="{ active: activeMenu === 'system' }" @click="switchMenu('system')">
                <el-icon><Setting /></el-icon>
                <span class="menu-text">系统管理</span>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <!-- 右侧内容展示区 -->
      <div class="content-section">
        <!-- 数据管理页面内容 -->
        <div class="data-management-content">
          <div class="page-header">
            <h2>数据管理</h2>
            <p class="page-description">数据导入、清洗、验证和维护</p>
          </div>

          <!-- 数据管理功能选项卡 -->
          <el-tabs v-model="activeTab" type="card" class="data-tabs">
            <el-tab-pane label="数据导入" name="import">
              <div class="tab-content">
                <DataImport 
                  :handleUploadSuccess="handleUploadSuccess"
                  :handleUploadError="handleUploadError"
                  :beforeUpload="beforeUpload"
                  @continue-upload="continueUpload"
                  @download-report="downloadReport"
                  @start-cleaning="startCleaning"
                  @validate-data="validateData"
                />
              </div>
            </el-tab-pane>

            <!-- <el-tab-pane label="数据验证" name="validation">
              <div class="tab-content">
                <DataValidation :validationData="validationData" />
              </div>
            </el-tab-pane> -->

            <el-tab-pane label="组合查询" name="query">
              <div class="tab-content">
                <CompositeQuery 
                  :queryForm="queryForm"
                  :queryResults="queryResults"
                  :currentPage="currentPage"
                  :pageSize="pageSize"
                  :total="total"
                  @execute-query="executeQuery"
                  @reset-query="resetQuery"
                  @export-data="exportData"
                  @handle-size-change="handleSizeChange"
                  @handle-current-change="handleCurrentChange"
                />
              </div>
            </el-tab-pane>

            <!-- <el-tab-pane label="线路维护" name="maintenance">
              <div class="tab-content">
                <DataMaintenance 
                  :maintenanceData="maintenanceData"
                  @edit-item="editItem"
                  @delete-item="deleteItem"
                  @audit-item="auditItem"
                />
              </div>
            </el-tab-pane> -->
            <el-tab-pane label="线路管理" name="line">
              <div class="tab-content">
                <LineManagement />
              </div>
            </el-tab-pane>
            <el-tab-pane label="列车管理" name="train">
              <div class="tab-content">
                <TrainManagement />
              </div>
            </el-tab-pane>
            <el-tab-pane label="站点管理" name="station">
              <div class="tab-content">
                <StationManagement />
              </div>
            </el-tab-pane>
            <!-- <el-tab-pane label="线路站点关系" name="linestation">
              <div class="tab-content">
                <LineStationManagement />
              </div>
            </el-tab-pane> -->
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  DataAnalysis, User, TrendCharts, LocationInformation,
  Monitor, Setting, DataBoard, UserFilled, Warning,
  Top, Bottom, PieChart, Trophy, FolderOpened, UploadFilled, ArrowDown
} from '@element-plus/icons-vue'
import DataImport from '../components/datamanagement/DataImport.vue'
import DataValidation from '../components/datamanagement/DataValidation.vue'
import CompositeQuery from '../components/datamanagement/CompositeQuery.vue'
// import DataMaintenance from '../components/datamanagement/DataMaintenance.vue'
import LineManagement from '../components/datamanagement/LineManagement.vue'
import TrainManagement from '../components/datamanagement/TrainManagement.vue'
import StationManagement from '../components/datamanagement/StationManagement.vue'
// import LineStationManagement from '../components/datamanagement/LineStationManagement.vue'

const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('data') // 默认显示数据管理页面
const activeTab = ref('import')
const dateRange = ref([])
const selectedStation = ref('')
const selectedLine = ref('')

// 数据管理相关数据
const validationData = ref([
  { id: 1, field: 'departure_time', errorType: '格式错误', description: '时间格式不正确', suggestion: '请使用HH:MM格式' },
  { id: 2, field: 'price', errorType: '数值错误', description: '价格为负数', suggestion: '检查数据是否正确' }
])

const queryForm = ref({
  startDate: '2015-01-01',
  endDate: '2015-01-02',
  trainNumber: '',
  originStation: '',
  destStation: '',
  ticketType: '',
  trainType: '',
  trainTypeCode: '',
  seatTypeCode: '',
  current: 1,
  size: 10
})

const queryResults = ref([])

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(100)

// const maintenanceData = ref([
//   { id: 1, trainNumber: 'G1', departure: '北京南', arrival: '上海虹桥', departureTime: '09:00', arrivalTime: '13:30', status: 'active' },
//   { id: 2, trainNumber: 'G2', departure: '上海虹桥', arrival: '北京南', departureTime: '10:00', arrivalTime: '14:30', status: 'active' },
//   { id: 3, trainNumber: 'G101', departure: '北京南', arrival: '杭州东', departureTime: '07:00', arrivalTime: '11:00', status: 'inactive' }
// ])

/**
 * 切换菜单功能
 * @param {string} menu - 菜单标识
 */
const switchMenu = (menu) => {
  activeMenu.value = menu
  // 根据菜单项跳转到对应路由
  if (menu === 'dashboard') {
    window.location.href = '/'
  } else {
    window.location.href = `/${menu}`
  }
}

// 上传相关方法
const handleUploadSuccess = (response, uploadFile, uploadFiles) => {
  console.log('上传成功', response)
}

const handleUploadError = (error, uploadFile, uploadFiles) => {
  console.error('上传失败', error)
}

const beforeUpload = (rawFile) => {
  if (rawFile.size / 1024 / 1024 > 200) {
    ElMessage.error('文件大小不能超过200MB!')
    return false
  }
  return true
}

const continueUpload = () => {
  console.log('继续上传')
}

const downloadReport = () => {
  console.log('下载导入报告')
}

const startCleaning = () => {
  console.log('执行数据清洗')
}

const validateData = () => {
  console.log('执行数据验证')
}

import { queryTicketData } from '@/api/ticket.js'

// 查询相关方法
const executeQuery = async (form) => {
  console.log('执行查询', form)
  
  // 发起API请求
  try {
    // 使用完整的查询表单数据，而不是可能不完整的form参数
    const queryData = { ...queryForm.value }
    console.log('实际发送的查询参数:', queryData)
    
    const apiResponse = await queryTicketData(queryData)
    if (apiResponse.success && apiResponse.data) {
      queryResults.value = apiResponse.data.records || []
      total.value = apiResponse.data.total || 0
      // 更新页码和页面大小，但不覆盖用户选择的值
      currentPage.value = apiResponse.data.current || 1
      pageSize.value = apiResponse.data.size || 10
      // 同时更新form中的值以保持同步
      queryForm.value.current = apiResponse.data.current || 1
      queryForm.value.size = apiResponse.data.size || 10
    } else {
      console.error('API响应错误:', apiResponse.message)
      ElMessage.error('查询失败: ' + (apiResponse.message || '未知错误'))
    }
  } catch (error) {
    console.error('查询出错:', error)
    ElMessage.error('查询失败: ' + error.message)
  }
}

const resetQuery = () => {
  queryForm.value = {
    startDate: '2015-01-01',
    endDate: '2015-01-02',
    trainNumber: '',
    originStation: '',
    destStation: '',
    ticketType: '',
    trainType: '',
    trainTypeCode: '',
    seatTypeCode: '',
    current: 1,
    size: 10
  }
  // 重置后执行查询以显示默认数据
  executeQuery(queryForm.value)
}

const exportData = () => {
  console.log('导出数据')
}

const handleSizeChange = async (val) => {
  pageSize.value = val
  queryForm.value.size = val  // 更新表单中的size值
  queryForm.value.current = 1  // 重置到第一页，避免无效页码
  currentPage.value = 1  // 重置当前页
  console.log(`每页 ${val} 条`)
  // 自动执行查询
  await executeQuery(queryForm.value)
}

const handleCurrentChange = async (val) => {
  currentPage.value = val
  queryForm.value.current = val  // 更新表单中的current值
  console.log(`当前页: ${val}`)
  // 自动执行查询
  await executeQuery(queryForm.value)
}

// 维护相关方法
// const editItem = (row) => {
//   console.log('编辑项目', row)
// }
// 
// const deleteItem = (row) => {
//   console.log('删除项目', row)
// }
// 
// const auditItem = (row) => {
//   console.log('审核项目', row)
// }
</script>

<style scoped>
.data-management-container {
  height: 100vh;
  background: linear-gradient(135deg, #f0f8ff 0%, #e6f3ff 50%, #d9edff 100%);
  color: #2c3e50;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.header-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 1rem 2rem;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-area {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.date-filter, .station-filter, .line-filter {
  width: 180px;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.main-content {
  display: flex;
  height: calc(100vh - 80px);
}

.sidebar-section {
  width: 280px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid #e8e8e8;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04);
}

.navigation-menu {
  padding: 1.5rem;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.user-info {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: linear-gradient(135deg, #f8fdff, #e6f7ff);
  border-radius: 8px;
  margin-bottom: 2rem;
  border: 1px solid #e6f7ff;
}

.avatar {
  margin-right: 1rem;
}

.user-details .username {
  font-weight: 600;
  color: #1890ff;
  font-size: 1.1rem;
}

.user-details .role {
  font-size: 0.8rem;
  color: #666;
}

.menu-title {
  font-size: 0.8rem;
  color: #999;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 500;
}

.menu-list {
  list-style: none;
  padding: 0;
  margin: 0 0 2rem 0;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 0.8rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.menu-item:hover {
  background: #f0f8ff;
  transform: translateX(4px);
}

.menu-item.active {
  background: linear-gradient(135deg, #1890ff, #36cfc9);
  color: white;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
}

.menu-item .el-icon {
  margin-right: 0.8rem;
  font-size: 1.2rem;
}

.menu-text {
  font-weight: 500;
  flex: 1;
}

.content-section {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  background: #f8f9fa;
}

.data-management-content {
  max-width: 1400px;
  margin: 0 auto;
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

.data-tabs {
  margin-top: 2rem;
}

.tab-content {
  padding: 1.5rem 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }
  
  .sidebar-section {
    width: 100%;
    height: auto;
  }
  
  .content-section {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .filter-area {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .date-filter, .station-filter, .line-filter {
    width: calc(50% - 0.5rem);
  }
}
</style>