<template>
  <div class="passenger-analysis-container">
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
          <el-select v-model="timeRange" placeholder="时间范围" class="time-range-filter">
            <el-option label="日统计" value="daily" />
            <el-option label="周统计" value="weekly" />
            <el-option label="月统计" value="monthly" />
          </el-select>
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
          <el-button type="primary" @click="openPeakSetting">高峰时段设置</el-button>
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
        <div class="passenger-analysis-content">
          <div class="page-header">
            <h2>客流分析</h2>
            <p class="page-description">多维度客流趋势分析、站点排名和预测功能</p>
          </div>

          <!-- 时间粒度切换 -->
          <el-tabs v-model="timeTab" type="card" class="time-tabs">
            <el-tab-pane label="日统计" name="daily" @click="onTimeTabChange('daily')">
              <div class="tab-content">
                <div class="date-controls">
                  <el-date-picker
                    v-model="startDate"
                    type="date"
                    placeholder="选择开始日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    class="date-picker"
                  />
                  <el-date-picker
                    v-model="endDate"
                    type="date"
                    placeholder="选择结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    class="date-picker"
                  />
                  <el-button type="primary" @click="fetchPassengerFlowData" :loading="loading">查询</el-button>
                </div>
                
                <StatsGrid :stats="passengerStats" :timeTab="timeTab" />

                <!-- 客流趋势图表区域 -->
                <div class="chart-section">
                  <el-card class="chart-card">
                    <template #header>
                      <div class="chart-header">
                        <el-icon><TrendCharts /></el-icon>
                        <span>客流趋势分析</span>
                      </div>
                    </template>
                    <PassengerTrendChart 
                      :data="passengerFlowData" 
                      :currentTab="timeTab" 
                      tabName="daily" 
                    />
                  </el-card>
                </div>
                
                <PassengerDataTable :data="passengerFlowData" :loading="loading" />
              </div>
            </el-tab-pane>

            <el-tab-pane label="周统计" name="weekly" @click="onTimeTabChange('weekly')">
              <div class="tab-content">
                <div class="date-controls">
                  <el-date-picker
                    v-model="startDate"
                    type="date"
                    placeholder="选择开始日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    class="date-picker"
                  />
                  <el-date-picker
                    v-model="endDate"
                    type="date"
                    placeholder="选择结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    class="date-picker"
                  />
                  <el-button type="primary" @click="fetchPassengerFlowData" :loading="loading">查询</el-button>
                </div>
                
                <StatsGrid :stats="weeklyStats" :timeTab="timeTab" />
                
                <!-- 客流趋势图表区域 -->
                <div class="chart-section">
                  <el-card class="chart-card">
                    <template #header>
                      <div class="chart-header">
                        <el-icon><TrendCharts /></el-icon>
                        <span>客流趋势分析</span>
                      </div>
                    </template>
                    <PassengerTrendChart 
                      :data="passengerFlowData" 
                      :currentTab="timeTab" 
                      tabName="weekly" 
                    />
                  </el-card>
                </div>
                
                <PassengerDataTable :data="passengerFlowData" :loading="loading" />
              </div>
            </el-tab-pane>

            <el-tab-pane label="月统计" name="monthly" @click="onTimeTabChange('monthly')">
              <div class="tab-content">
                <div class="date-controls">
                  <el-date-picker
                    v-model="startDate"
                    type="date"
                    placeholder="选择开始日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    class="date-picker"
                  />
                  <el-date-picker
                    v-model="endDate"
                    type="date"
                    placeholder="选择结束日期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    class="date-picker"
                  />
                  <el-button type="primary" @click="fetchPassengerFlowData" :loading="loading">查询</el-button>
                </div>
                
                <StatsGrid :stats="monthlyStats" :timeTab="timeTab" />
                
                <!-- 客流趋势图表区域 -->
                <div class="chart-section">
                  <el-card class="chart-card">
                    <template #header>
                      <div class="chart-header">
                        <el-icon><TrendCharts /></el-icon>
                        <span>客流趋势分析</span>
                      </div>
                    </template>
                    <PassengerTrendChart 
                      :data="passengerFlowData" 
                      :currentTab="timeTab" 
                      tabName="monthly" 
                    />
                  </el-card>
                </div>
                
                <PassengerDataTable :data="passengerFlowData" :loading="loading" />
              </div>
            </el-tab-pane>
          </el-tabs>

          <!-- 排名筛选器 - 已弃用，使用新的组合组件 -->
          <!-- <StationRanking 
            :data="stationRanking"
            :rankingType="rankingType"
            @update:rankingType="rankingType = $event"
          /> -->

          <!-- 高峰时段与站点排名分析 -->
          <PeakHourStationRanking />

          <!-- OD热力图与客流预测组合分析 -->
          <ODAnalysis 
            :predictionModel="predictionModel"
            @update:predictionModel="predictionModel = $event"
            @open-alert-settings="openAlertSettings"
          />

          <!-- OD图表分析 -->
          <ODChart />

          <!-- 高峰时段分析 - 已弃用，使用新的组合组件 -->
          <!-- <PeakHourAnalysis /> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import PassengerTrendChart from '../components/passengeranalysis/PassengerTrendChart.vue'
import StatsGrid from '../components/passengeranalysis/StatsGrid.vue'
import PassengerDataTable from '../components/passengeranalysis/PassengerDataTable.vue'
// 已弃用的组件: import StationRanking from '../components/passengeranalysis/StationRanking.vue'
import ODChart from '../components/passengeranalysis/ODChart.vue'
// 已弃用的组件: import PeakHourAnalysis from '../components/passengeranalysis/PeakHourAnalysis.vue'
// 已弃用的组件: import StationRanking from '../components/passengeranalysis/StationRanking.vue'
import PeakHourStationRanking from '../components/passengeranalysis/PeakHourStationRanking.vue'
import ODAnalysis from '../components/passengeranalysis/ODAnalysis.vue'
import {
  DataAnalysis, User, TrendCharts, LocationInformation,
  Monitor, Setting, DataBoard, UserFilled, Warning,
  Top, Bottom, Trophy, FolderOpened, ArrowDown, Timer, MapLocation
} from '@element-plus/icons-vue'
import {
  getDailyPassengerFlow,
  getWeeklyPassengerFlow,
  getMonthlyPassengerFlow
} from '../api/passengerflow.js'

const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('passenger') // 默认显示客流分析页面
const dateRange = ref([])
const timeRange = ref('daily')
const selectedStation = ref('')
const selectedLine = ref('')
const timeTab = ref('daily')
const rankingType = ref('total')
const departureProvince = ref('')
const arrivalProvince = ref('')
const predictionModel = ref('arima')

// 客流统计表格数据
const passengerFlowData = ref([])
const loading = ref(false)

// 日期范围
const startDate = ref('2015-01-01')
const endDate = ref('2015-01-03')

// 客流分析相关数据
const passengerStats = ref({
  total: 8642,
  comparisonRate: 5.2,
  yearOnYearRate: 12.8,
  peakHours: 3,
  peakTimeRange: '07:30 - 09:00',
  topStationCount: 8,
  topStationName: '北京南站'
})

const weeklyStats = ref({
  total: 58240,
  comparisonRate: 3.7,
  weekOnWeekRate: 2.1,
  peakDay: 5,
  peakDayName: '周五',
  topRouteCount: 5,
  topRouteName: '京沪高铁'
})

const monthlyStats = ref({
  total: 245680,
  comparisonRate: 8.4,
  monthOnMonthRate: 4.2,
  peakWeek: 3,
  peakWeekName: '第3周',
  holidayCount: 2,
  holidayName: '周末'
})

const stationRanking = ref([
  { rank: 1, siteName: '北京南站', boardingCount: 12500, alightingCount: 11800, totalPassengerCount: 24300, siteTop: 0 },
  { rank: 2, siteName: '上海虹桥', boardingCount: 11200, alightingCount: 10500, totalPassengerCount: 21700, siteTop: 0 },
  { rank: 3, siteName: '广州南站', boardingCount: 9800, alightingCount: 9200, totalPassengerCount: 19000, siteTop: 1 },
  { rank: 4, siteName: '深圳北站', boardingCount: 8500, alightingCount: 8200, totalPassengerCount: 16700, siteTop: -1 },
  { rank: 5, siteName: '南京南站', boardingCount: 7800, alightingCount: 7500, totalPassengerCount: 15300, siteTop: 0 },
  { rank: 6, siteName: '杭州东站', boardingCount: 7200, alightingCount: 6900, totalPassengerCount: 14100, siteTop: 2 },
  { rank: 7, siteName: '武汉站', boardingCount: 6500, alightingCount: 6300, totalPassengerCount: 12800, siteTop: -1 },
  { rank: 8, siteName: '西安北站', boardingCount: 6100, alightingCount: 5900, totalPassengerCount: 12000, siteTop: 0 },
  { rank: 9, siteName: '成都东站', boardingCount: 5800, alightingCount: 5600, totalPassengerCount: 11400, siteTop: 1 },
  { rank: 10, siteName: '郑州东站', boardingCount: 5400, alightingCount: 5200, totalPassengerCount: 10600, siteTop: -2 }
])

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
 * 获取排名标题
 */
const getRankingTitle = () => {
  switch(rankingType.value) {
    case 'up': return '上客量'
    case 'down': return '下客量'
    case 'total': return '总客流量'
    default: return '总客流量'
  }
}

/**
 * 数字格式化（千分位）
 * @param {number} num - 需要格式化的数字
 * @returns {string} 格式化后的字符串
 */
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * 获取趋势样式类名
 * @param {number} rate - 变化率
 * @returns {string} 样式类名
 */
const getTrendClass = (rate) => {
  return rate > 0 ? 'trend-up' : rate < 0 ? 'trend-down' : 'trend-neutral'
}

/**
 * 打开高峰时段设置
 */
const openPeakSetting = () => {
  console.log('打开高峰时段设置')
  // 这里可以跳转到系统参数设置页面
  window.location.href = '/system'
}

/**
 * 打开告警设置
 */
const openAlertSettings = () => {
  console.log('打开告警设置')
}

/**
 * 获取客流统计数据
 */
const fetchPassengerFlowData = async () => {
  if (!startDate.value || !endDate.value) {
    ElMessage.warning('请选择开始日期和结束日期')
    return
  }

  loading.value = true
  try {
    let response
    switch (timeTab.value) {
      case 'daily':
        response = await getDailyPassengerFlow({
          startDate: startDate.value,
          endDate: endDate.value
        })
        break
      case 'weekly':
        response = await getWeeklyPassengerFlow({
          startDate: startDate.value,
          endDate: endDate.value
        })
        break
      case 'monthly':
        response = await getMonthlyPassengerFlow({
          startDate: startDate.value,
          endDate: endDate.value
        })
        break
      default:
        response = await getDailyPassengerFlow({
          startDate: startDate.value,
          endDate: endDate.value
        })
    }

    if (response.success) {
      passengerFlowData.value = response.data || []
      console.log('Passenger flow data:', passengerFlowData.value)
      ElMessage.success('数据获取成功')
      
      // 图表将通过PassengerTrendChart组件自动渲染
    } else {
      ElMessage.error(response.message || '数据获取失败')
      passengerFlowData.value = []
    }
  } catch (error) {
    console.error('获取客流数据失败:', error)
    ElMessage.error('获取数据失败: ' + error.message)
    passengerFlowData.value = []
  } finally {
    loading.value = false
  }
}

// 监听时间选项卡变化，自动获取数据
const onTimeTabChange = (tabName) => {
  timeTab.value = tabName
  // 切换标签页时，如果已有对应时间维度的数据，则显示；否则提示用户重新查询
  // 保持之前查询的数据，但更新当前时间维度标识
}

// 组件挂载后初始化
onMounted(() => {
  // 可以在这里添加初始化逻辑
})
</script>

<style scoped>
.passenger-analysis-container {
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

.date-filter, .time-range-filter, .station-filter, .line-filter {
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

.passenger-analysis-content {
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

.time-tabs {
  margin-top: 2rem;
}

.tab-content {
  padding: 1.5rem 0;
}

.ranking-section {
  margin-bottom: 2rem;
}

.ranking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.ranking-controls {
  display: flex;
  align-items: center;
}

.station-ranking-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.total-count {
  font-weight: 600;
  color: #1890ff;
}

.od-heatmap-section, .prediction-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.od-controls, .prediction-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.province-filter, .model-filter {
  width: 180px;
}

.od-heatmap-card, .prediction-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.heatmap-container, .prediction-container {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.heatmap-placeholder, .prediction-placeholder {
  text-align: center;
  color: #999;
}

.heatmap-placeholder .el-icon, .prediction-placeholder .el-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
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
  
  .date-filter, .time-range-filter, .station-filter, .line-filter {
    width: calc(50% - 0.5rem);
  }
  
  .ranking-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .od-controls, .prediction-controls {
    width: 100%;
    flex-wrap: wrap;
  }
}

/* 日期选择器和查询按钮样式 */
.date-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.date-picker {
  width: 200px;
}
</style>