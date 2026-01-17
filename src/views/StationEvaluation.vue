<template>
  <div class="station-evaluation-container">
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
          <el-select v-model="stationType" placeholder="站点类型" class="type-filter">
            <el-option label="全部类型" value="" />
            <el-option label="枢纽站" value="hub" />
            <el-option label="中间站" value="intermediate" />
            <el-option label="终点站" value="terminal" />
          </el-select>
          <el-select v-model="selectedStation" placeholder="选择站点" class="station-filter">
            <el-option label="全部站点" value="" />
            <el-option label="北京南站" value="bjn" />
            <el-option label="上海虹桥" value="shhq" />
            <el-option label="广州南站" value="gzn" />
            <el-option label="深圳北站" value="szb" />
          </el-select>
        </div>
        <div class="user-actions">
          <el-button type="primary" @click="generateReport">生成PDF报告</el-button>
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
        <div class="station-evaluation-content">
          <div class="page-header">
            <h2>站点评估</h2>
            <p class="page-description">站点繁忙指数、角色分类和容量匹配度分析</p>
          </div>

          <!-- 站点评估合并组件 -->
          <StationEvaluationCombined />

          <!-- 站点评估报告 - 已注释 - 暂时不使用此组件 -->
          <!-- <StationEvaluationReport 
            :busynessIndex="busynessIndex"
            :overallMatch="overallMatch"
            :transferEfficiency="transferEfficiency"
            :getBusynessLevel="getBusynessLevel"
            :getCapacityLevel="getCapacityLevel"
            :getEfficiencyLevel="getEfficiencyLevel"
            :getPressureLevel="getPressureLevel"
            :getPressureDescription="getPressureDescription"
            :recommendations="recommendations"
          /> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import {
  DataAnalysis, User, TrendCharts, LocationInformation,
  Monitor, Setting, DataBoard, UserFilled, Warning,
  Top, Bottom, PieChart, Trophy, FolderOpened, ArrowDown, Timer, 
  Position, Histogram, Document
} from '@element-plus/icons-vue'
import StationEvaluationCombined from '../components/stationevaluation/StationEvaluationCombined.vue'
// import StationEvaluationReport from '../components/stationevaluation/StationEvaluationReport.vue' // 已注释 - 暂时不使用此组件

const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('station') // 默认显示站点评估页面
const dateRange = ref([])
const stationType = ref('')
const selectedStation = ref('bjn')
const sendWeight = ref(40)
const arrivalWeight = ref(35)
const transferWeight = ref(25)
const showSameCity = ref(true)

// 站点评估相关数据
const stationRoles = ref(['国家级枢纽', '高铁始发站', '城际换乘站'])
const selectedStationName = ref('北京南站')
const stationFunction = ref('华北地区重要交通枢纽，承担京沪、京津城际等多条线路始发终到作业')
const serviceArea = ref('覆盖北京及周边地区，辐射津冀区域')
const population = ref('服务人口约2000万')

const transferData = ref([
  { fromStation: 'G1', toStation: 'G10', transferTime: 45, transferCount: 120, successRate: 95, status: '高效' },
  { fromStation: 'G5', toStation: 'D21', transferTime: 75, transferCount: 85, successRate: 88, status: '一般' },
  { fromStation: 'D12', toStation: 'G15', transferTime: 150, transferCount: 60, successRate: 75, status: '待优化' }
])

// 从合并组件获取overallMatch值，所以这里不需要定义这些变量
const platformUtilization = ref(85)
const waitingUtilization = ref(78)
const passageUtilization = ref(92)
const overallMatch = ref(85)
const transferEfficiency = ref(88)

const capacityAnalysis = ref('当前站台容量利用率达到85%，在高峰期存在拥堵风险。候车厅容量基本满足需求，但进出站通道在特定时段压力较大。建议在高峰时段增加引导人员，优化客流组织。')

// const recommendations = ref([ // 已注释 - 暂时不使用此组件
//   '在高峰时段增加站台引导人员，优化乘客流线',
//   '考虑扩建候车区域或优化座椅布局，提高空间利用率',
//   '评估进出站通道容量，必要时增加通道宽度或数量',
//   '优化列车到发时刻，减少集中到达造成的压力'
// ])

// 计算繁忙指数（基于权重）
const busynessIndex = computed(() => {
  // 这里是一个简化的计算，实际应用中可能需要更复杂的算法
  const totalWeight = sendWeight.value + arrivalWeight.value + transferWeight.value
  if (totalWeight === 0) return 0
  
  // 假设各项指标值（实际应用中应从API获取）
  const sendValue = 85
  const arrivalValue = 80
  const transferValue = 70
  
  return Math.round(
    (sendValue * sendWeight.value + arrivalValue * arrivalWeight.value + transferValue * transferWeight.value) / totalWeight
  )
})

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

/**
 * 更新繁忙指数
 */
const updateIndex = () => {
  console.log('权重更新，繁忙指数重新计算')
}

/**
 * 获取繁忙指数颜色
 */
const getBusynessColor = (index) => {
  if (index >= 80) return '#f56c6c'
  if (index >= 60) return '#e6a23c'
  if (index >= 40) return '#5cb87a'
  return '#409eff'
}

/*
 * 获取繁忙等级
 */
// const getBusynessLevel = (index) => {
//   if (index >= 80) return '非常繁忙'
//   if (index >= 60) return '繁忙'
//   if (index >= 40) return '一般'
//   return '较空闲'
// }

/**
 * 获取角色标签类型
 */
const getRoleTagType = (role) => {
  switch(role) {
    case '国家级枢纽': return 'danger'
    case '高铁始发站': return 'warning'
    case '城际换乘站': return 'primary'
    default: return 'info'
  }
}

/**
 * 获取换乘颜色
 */
const getTransferColor = (rate) => {
  if (rate >= 90) return '#67c23a'
  if (rate >= 75) return '#e6a23c'
  return '#f56c6c'
}

/**
 * 获取容量颜色
 */
const getCapacityColor = (utilization) => {
  if (utilization >= 90) return '#f56c6c'
  if (utilization >= 75) return '#e6a23c'
  return '#67c23a'
}

/*
 * 获取容量等级
 */
// const getCapacityLevel = (match) => {
//   if (match >= 90) return '优秀'
//   if (match >= 75) return '良好'
//   if (match >= 60) return '一般'
//   return '待提升'
// }

/*
 * 获取效率等级
 */
// const getEfficiencyLevel = (efficiency) => {
//   if (efficiency >= 90) return '高效'
//   if (efficiency >= 75) return '良好'
//   if (efficiency >= 60) return '一般'
//   return '待优化'
// }

/*
 * 获取压力等级
 */
// const getPressureLevel = () => {
//   if (busynessIndex.value >= 85) return '极高'
//   if (busynessIndex.value >= 70) return '高'
//   if (busynessIndex.value >= 50) return '中'
//   return '低'
// }

/*
 * 获取压力描述
 */
// const getPressureDescription = () => {
//   if (busynessIndex.value >= 85) return '需要立即采取措施缓解'
//   if (busynessIndex.value >= 70) return '建议优化资源配置'
//   if (busynessIndex.value >= 50) return '保持监控'
//   return '运行良好'
// }

/**
 * 生成PDF报告
 */
const generateReport = () => {
  console.log('生成PDF报告')
}

/**
 * 调整权重
 */
const adjustWeights = () => {
  console.log('调整权重')
}

/**
 * 编辑角色标签
 */
const editRole = () => {
  console.log('编辑角色标签')
}

/**
 * 查看容量报告
 */
const viewCapacityReport = () => {
  console.log('查看容量报告')
}
</script>

<style scoped>
.station-evaluation-container {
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

.date-filter, .type-filter, .station-filter {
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

.station-evaluation-content {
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
  
  .date-filter, .type-filter, .station-filter {
    width: calc(50% - 0.5rem);
  }
}
</style>