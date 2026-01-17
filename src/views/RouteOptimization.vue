<template>
  <div class="route-optimization-container">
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
          <el-select v-model="networkType" placeholder="网络类型" class="network-filter">
            <el-option label="全部类型" value="" />
            <el-option label="高铁" value="h" />
            <el-option label="城际" value="c" />
            <el-option label="普速" value="p" />
          </el-select>
          <el-select v-model="selectedLine" placeholder="选择线路" class="line-filter">
            <el-option label="全部线路" value="" />
            <el-option label="京沪高铁" value="jhgt" />
            <el-option label="京广高铁" value="jggt" />
            <el-option label="沪昆高铁" value="hkgt" />
          </el-select>
        </div>
        <div class="user-actions">
          <el-button type="primary" @click="refreshMap">刷新地图</el-button>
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
        <div class="route-optimization-content">
          <div class="page-header">
            <h2>线路优化</h2>
            <p class="page-description">线路满载率监控、过载告警和枢纽识别</p>
          </div>

          <!-- 断面满载率地图 -->
          <CrossSectionMap 
            :iconSize="iconSize"
            @update:iconSize="iconSize = $event"
          />
          <!-- 调图草案功能已注释，仅保留加车建议功能
          <OverloadAlerts 
            :overloadAlerts="overloadAlerts"
            @generate-draft="generateDraft"
            @view-trend="viewTrend"
            @suggest-increase="suggestIncrease"
          />
          -->

          <!-- 告警卡片 - 已整合到CrossSectionMap组件中，此处注释掉
          <OverloadAlerts 
            :overloadAlerts="overloadAlerts"
            @generate-draft="generateDraft"
            @view-trend="viewTrend"
            @suggest-increase="suggestIncrease"
          />
          -->

          <!-- 枢纽识别 -->
          <HubIdentification 
            :hubStations="hubStations"
            :getHubColor="getHubColor"
            :getHubTypeTag="getHubTypeTag"
            @filter-network="filterNetwork"
            @view-hub-details="viewHubDetails"
            @view-hub-on-map="viewHubOnMap"
          />

          <!-- 线路优化建议 - 已注释 - 暂时不使用此组件 -->
          <!-- <OptimizationSuggestions 
            :optimizationSuggestions="optimizationSuggestions"
            :getPriorityTag="getPriorityTag"
          /> -->

          <!-- 满载率分析 -->
          <LoadRateAnalysis />
          
          <!-- 增车建议管理 -->
          <AdditionSuggestions />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {
  DataAnalysis, User, TrendCharts, LocationInformation,
  Monitor, Setting, DataBoard, UserFilled, Warning,
  Top, Bottom, PieChart, Trophy, FolderOpened, ArrowDown, MapLocation
} from '@element-plus/icons-vue'
import CrossSectionMap from '../components/routeoptimization/CrossSectionMap.vue'
// import OverloadAlerts from '../components/routeoptimization/OverloadAlerts.vue' // 已整合到CrossSectionMap组件中，此处注释掉
import HubIdentification from '../components/routeoptimization/HubIdentification.vue'
// import OptimizationSuggestions from '../components/routeoptimization/OptimizationSuggestions.vue' // 已注释 - 暂时不使用此组件
import LoadRateAnalysis from '../components/routeoptimization/LoadRateAnalysis.vue'
import AdditionSuggestions from '../components/routeoptimization/AdditionSuggestions.vue'


const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('route') // 默认显示线路优化页面
const dateRange = ref([])
const networkType = ref('')
const selectedLine = ref('')
const iconSize = ref(20)

// 线路优化相关数据
// const overloadAlerts = ref([ // 已整合到CrossSectionMap组件中，此处注释掉
//   {
//     id: 1,
//     title: '京沪高铁满载告警',
//     route: '京沪高铁',
//     loadRate: 95,
//     duration: '2小时30分钟',
//     stations: '北京南-上海虹桥',
//     level: 'high'
//   },
//   {
//     id: 2,
//     title: '沪昆高铁过载提醒',
//     route: '沪昆高铁',
//     loadRate: 85,
//     duration: '1小时45分钟',
//     stations: '上海虹桥-杭州东',
//     level: 'medium'
//   },
//   {
//     id: 3,
//     title: '京广高铁拥堵提示',
//     route: '京广高铁',
//     loadRate: 78,
//     duration: '2小时15分钟',
//     stations: '武汉-广州南',
//     level: 'low'
//   }
// ])

const hubStations = ref([
  { rank: 1, stationName: '北京南站', connectivity: 95, passengerFlow: 85000, trainFrequency: 240, hubType: '国家级' },
  { rank: 2, stationName: '上海虹桥', connectivity: 92, passengerFlow: 78000, trainFrequency: 220, hubType: '区域级' },
  { rank: 3, stationName: '广州南站', connectivity: 88, passengerFlow: 65000, trainFrequency: 180, hubType: '区域级' },
  { rank: 4, stationName: '深圳北站', connectivity: 82, passengerFlow: 52000, trainFrequency: 160, hubType: '省级' },
  { rank: 5, stationName: '武汉站', connectivity: 78, passengerFlow: 48000, trainFrequency: 140, hubType: '省级' }
])

// const optimizationSuggestions = ref([ // 已注释 - 暂时不使用此组件
//   {
//     id: 1,
//     title: '增加京沪高铁高峰时段车次',
//     description: '根据客流分析，在早高峰7-9点增加2对车次，缓解满载情况',
//     priority: '高',
//     impact: '预计降低满载率10-15%'
//   },
//   {
//     id: 2,
//     title: '优化沪昆高铁停站方案',
//     description: '调整部分中间站停靠，提升运行效率',
//     priority: '中',
//     impact: '预计提升运行速度8%'
//   },
//   {
//     id: 3,
//     title: '增设武汉-长沙快线',
//     description: '开通点对点快线，减少中转换乘压力',
//     priority: '低',
//     impact: '预计分流20%客流'
//   }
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

/**
 * 刷新地图
 */
const refreshMap = () => {
  console.log('刷新断面满载率地图')
}

/*
 * 生成调图草案
 */
// const generateDraft = () => {
//   console.log('生成调图草案')
// }
// 
// /**
//  * 查看趋势
//  */
// const viewTrend = (alert) => {
//   console.log('查看趋势', alert)
// }
// 
// /**
//  * 建议增开车次
//  */
// const suggestIncrease = (alert) => {
//   console.log('建议增开', alert)
// }

/**
 * 过滤网络
 */
const filterNetwork = () => {
  console.log('网络过滤')
}

/**
 * 查看枢纽详情
 */
const viewHubDetails = (hub) => {
  console.log('查看枢纽详情', hub)
}

/**
 * 在地图上查看枢纽
 */
const viewHubOnMap = (hub) => {
  console.log('在地图上查看枢纽', hub)
}

/**
 * 获取枢纽连通性颜色
 */
const getHubColor = (connectivity) => {
  if (connectivity >= 90) return '#67c23a'
  if (connectivity >= 70) return '#e6a23c'
  return '#f56c6c'
}

/**
 * 获取枢纽类型标签
 */
const getHubTypeTag = (hubType) => {
  switch(hubType) {
    case '国家级': return 'danger'
    case '区域级': return 'warning'
    case '省级': return 'primary'
    default: return 'info'
  }
}

/*
 * 获取优先级标签
 */
// const getPriorityTag = (priority) => {
//   switch(priority) {
//     case '高': return 'danger'
//     case '中': return 'warning'
//     case '低': return 'success'
//     default: return 'info'
//   }
// }
</script>

<style scoped>
.route-optimization-container {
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

.date-filter, .network-filter, .line-filter {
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

.route-optimization-content {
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
  
  .date-filter, .network-filter, .line-filter {
    width: calc(50% - 0.5rem);
  }
}
</style>