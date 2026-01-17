<template>
  <div class="home-container">
    <!-- 顶部全局筛选区域 -->
    <div class="header-section">
      <div class="header-content">
        <div class="title-area">
          <h1 class="system-title">铁路智能分析系统</h1>
          <p class="system-subtitle">Railway Intelligent Analysis System</p>
        </div>
        <!-- 搜索功能模块输入框已注释
        <div class="filter-area">
          <el-input
              placeholder="搜索功能模块..."
              prefix-icon="Search"
              class="search-input"
          />
          <el-button type="primary" icon="Setting">系统设置</el-button>
        </div>
搜索功能模块输入框已注释 -->
      </div>
    </div>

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
              <li class="menu-item" :class="{ active: activeMenu === 'data' }" @click="switchMenu('data')">
                <el-icon><DataAnalysis /></el-icon>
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
        <!-- 数据管理页面 -->
        <div v-if="activeMenu === 'data'" class="dashboard-panel">
          <div class="welcome-header">
            <h2>欢迎回来，管理员</h2>
            <p class="welcome-text">今日系统运行正常，共处理数据 1,248 条</p>
          </div>

          <div class="stats-grid">
            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><DataBoard /></el-icon>
                  <span>数据总量</span>
                </div>
              </template>
              <div class="stat-value">{{ dataTotal.toLocaleString() }}</div>
              <div class="stat-label">条记录</div>
            </el-card>



            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><TrendCharts /></el-icon>
                  <span>线路数量</span>
                </div>
              </template>
              <div class="stat-value">{{ lineCount }}</div>
              <div class="stat-label">条线路</div>
            </el-card>

            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><LocationInformation /></el-icon>
                  <span>站点数量</span>
                </div>
              </template>
              <div class="stat-value">{{ stationCount }}</div>
              <div class="stat-label">个站点</div>
            </el-card>
          </div>

          <div class="feature-grid">
            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon><DataAnalysis /></el-icon>
                  <span>数据管理</span>
                </div>
              </template>
              <p>支持CSV/Excel数据导入、清洗、验证和CRUD操作</p>
              <el-button type="primary" text @click="switchMenu('data')">立即使用</el-button>
            </el-card>

            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon><User /></el-icon>
                  <span>客流分析</span>
                </div>
              </template>
              <p>多维度客流趋势分析、站点排名和预测功能</p>
              <el-button type="primary" text @click="switchMenu('passenger')">立即使用</el-button>
            </el-card>

            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon><TrendCharts /></el-icon>
                  <span>线路优化</span>
                </div>
              </template>
              <p>线路满载率监控、过载告警和枢纽识别</p>
              <el-button type="primary" text @click="switchMenu('route')">立即使用</el-button>
            </el-card>

            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon><LocationInformation /></el-icon>
                  <span>站点评估</span>
                </div>
              </template>
              <p>站点繁忙指数、角色分类和容量匹配度分析</p>
              <el-button type="primary" text @click="switchMenu('station')">立即使用</el-button>
            </el-card>
          </div>
        </div>

        <!-- 客流分析页面 -->
        <div v-if="activeMenu === 'passenger'" class="passenger-analysis-panel">
          <div class="analysis-header">
            <h2>客流分析</h2>
            <div class="time-filter">
              <el-date-picker
                  v-model="selectedDate"
                  type="date"
                  placeholder="选择日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
              />
              <el-select v-model="timeRange" placeholder="时间范围">
                <el-option label="今日" value="daily" />
                <el-option label="本周" value="weekly" />
                <el-option label="本月" value="monthly" />
              </el-select>
              <el-button type="primary">查看数据</el-button>
            </div>
          </div>

          <!-- 客流统计卡片 -->
          <div class="passenger-stats-grid">
            <el-card class="passenger-stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><UserFilled /></el-icon>
                  <span>总客流量</span>
                </div>
              </template>
              <div class="stat-value">{{ formatNumber(passengerStats.total) }}</div>
              <div class="stat-label">人次</div>
              <div class="stat-trend" :class="getTrendClass(passengerStats.comparisonRate)">
                <el-icon v-if="passengerStats.comparisonRate > 0"><Top /></el-icon>
                <el-icon v-else><Bottom /></el-icon>
                {{ Math.abs(passengerStats.comparisonRate) }}%
              </div>
            </el-card>

            <el-card class="passenger-stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><TrendCharts /></el-icon>
                  <span>同比增长</span>
                </div>
              </template>
              <div class="stat-value">{{ passengerStats.yearOnYearRate }}%</div>
              <div class="stat-label">较去年同期</div>
              <div class="stat-trend" :class="getTrendClass(passengerStats.yearOnYearRate)">
                <el-icon v-if="passengerStats.yearOnYearRate > 0"><Top /></el-icon>
                <el-icon v-else><Bottom /></el-icon>
                {{ passengerStats.yearOnYearRate > 0 ? '增长' : '下降' }}
              </div>
            </el-card>

            <el-card class="passenger-stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><DataAnalysis /></el-icon>
                  <span>高峰时段</span>
                </div>
              </template>
              <div class="stat-value">{{ passengerStats.peakHours }}</div>
              <div class="stat-label">个高峰时段</div>
              <div class="peak-time">{{ passengerStats.peakTimeRange || '--:-- - --:--' }}</div>
            </el-card>

            <el-card class="passenger-stat-card">
              <template #header>
                <div class="card-header">
                  <el-icon><LocationInformation /></el-icon>
                  <span>热门站点</span>
                </div>
              </template>
              <div class="stat-value">{{ passengerStats.topStationCount }}</div>
              <div class="stat-label">个站点超负荷</div>
              <div class="top-station">{{ passengerStats.topStationName || '--' }}</div>
            </el-card>
          </div>

          <!-- 客流趋势图表区域 -->
          <div class="chart-section">
            <el-card class="chart-card">
              <template #header>
                <div class="chart-header">
                  <el-icon><TrendCharts /></el-icon>
                  <span>客流趋势分析</span>
                </div>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <el-icon><DataAnalysis /></el-icon>
                  <p>客流趋势图表区域</p>
                  <small>这里将展示每日/每周/每月的客流变化趋势</small>
                </div>
              </div>
            </el-card>

            <el-card class="chart-card">
              <template #header>
                <div class="chart-header">
                  <el-icon><PieChart /></el-icon>
                  <span>站点客流分布</span>
                </div>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <el-icon><PieChart /></el-icon>
                  <p>站点客流分布图表</p>
                  <small>这里将展示各站点的客流占比分布</small>
                </div>
              </div>
            </el-card>
          </div>

          <!-- 站点排名表格 -->
          <el-card class="station-ranking-card">
            <template #header>
              <div class="ranking-header">
                <el-icon><Trophy /></el-icon>
                <span>站点客流排名 TOP 20</span>
              </div>
            </template>
            <el-table :data="stationRanking" stripe style="width: 100%">
              <el-table-column prop="rank" label="排名" width="80" align="center" />
              <el-table-column prop="siteName" label="站点名称" min-width="120" />
              <el-table-column prop="boardingCount" label="上车人数" width="100" align="right" />
              <el-table-column prop="alightingCount" label="下车人数" width="100" align="right" />
              <el-table-column prop="totalPassengerCount" label="总客流量" width="120" align="right">
                <template #default="{ row }">
                  <span class="total-count">{{ formatNumber(row.totalPassengerCount) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="siteTop" label="排名变化" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.siteTop > 0 ? 'success' : row.siteTop < 0 ? 'danger' : 'info'" size="small">
                    {{ row.siteTop > 0 ? '↑' : row.siteTop < 0 ? '↓' : '→' }} {{ Math.abs(row.siteTop) }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>

        <!-- 其他功能页面（占位） -->
        <div v-if="activeMenu === 'route'" class="dashboard-panel">
          <div class="welcome-header">
            <h2>线路优化功能</h2>
            <p class="welcome-text">线路满载率监控、过载告警和枢纽识别</p>
          </div>
          <!-- 线路优化页面内容 -->
        </div>

        <div v-if="activeMenu === 'station'" class="dashboard-panel">
          <div class="welcome-header">
            <h2>站点评估功能</h2>
            <p class="welcome-text">站点繁忙指数、角色分类和容量匹配度分析</p>
          </div>
          <!-- 站点评估页面内容 -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  DataAnalysis, User, TrendCharts, LocationInformation,
  Monitor, Setting, DataBoard, UserFilled, Warning,
  Top, Bottom, PieChart, Trophy
} from '@element-plus/icons-vue'
import { getCleanDataCount, getStationCount, getAllLines } from '../api/dataStatistics'

const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('data') // 默认显示数据管理页面

// 首页统计数据
const dataTotal = ref(0) // 数据总量
const lineCount = ref(0) // 线路数量
const stationCount = ref(0) // 站点数量

// 初始化数据
onMounted(() => {
  fetchData()
})

// 获取统计数据
const fetchData = async () => {
  try {
    // 获取数据总量
    const dataCountResponse = await getCleanDataCount()
    if (dataCountResponse.success) {
      // 根据接口文档，数据总量可能在 data.count 中
      dataTotal.value = dataCountResponse.data?.count || dataCountResponse.data || 0
    } else {
      console.error('获取数据总量失败:', dataCountResponse.message)
      dataTotal.value = 0
    }

    // 获取线路数量
    const linesResponse = await getAllLines()
    if (linesResponse.success) {
      // 根据新接口文档，接口现在返回线路数量信息
      // 检查是否是新格式（包含count字段）
      if (linesResponse.data && typeof linesResponse.data === 'object' && 'count' in linesResponse.data) {
        lineCount.value = linesResponse.data.count || 0
      } else {
        // 如果是旧格式或直接返回数字
        lineCount.value = linesResponse.data || 0
      }
    } else {
      console.error('获取线路信息失败:', linesResponse.message)
      lineCount.value = 0
    }

    // 获取站点数量
    const stationResponse = await getStationCount()
    if (stationResponse.success) {
      // 根据接口文档，站点数量可能在 data.count 中
      stationCount.value = stationResponse.data?.count || stationResponse.data || 0
    } else {
      console.error('获取站点数量失败:', stationResponse.message)
      stationCount.value = 0
    }
  } catch (error) {
    console.error('获取统计数据时发生错误:', error)
    // 设置默认值
    dataTotal.value = 0
    lineCount.value = 0
    stationCount.value = 0
  }
}

// 客流分析相关数据 - 使用静态数据
const selectedDate = ref(new Date().toISOString().split('T')[0]) // 默认今天
const timeRange = ref('daily')
const passengerStats = ref({
  total: 8642,
  comparisonRate: 5.2,
  yearOnYearRate: 12.8,
  peakHours: 3,
  peakTimeRange: '07:30 - 09:00',
  topStationCount: 8,
  topStationName: '北京南站'
})
const stationRanking = ref([
  { rank: 1, siteName: '北京南站', boardingCount: 12500, alightingCount: 11800, totalPassengerCount: 24300, siteTop: 0 },
  { rank: 2, siteName: '上海虹桥', boardingCount: 11200, alightingCount: 10500, totalPassengerCount: 21700, siteTop: 0 },
  { rank: 3, siteName: '广州南站', boardingCount: 9800, alightingCount: 9200, totalPassengerCount: 19000, siteTop: 1 },
  { rank: 4, siteName: '深圳北站', boardingCount: 8500, alightingCount: 8200, totalPassengerCount: 16700, siteTop: -1 },
  { rank: 5, siteName: '南京南站', boardingCount: 7800, alightingCount: 7500, totalPassengerCount: 15300, siteTop: 0 }
])

/**
 * 切换菜单功能
 * @param {string} menu - 菜单标识
 */
const switchMenu = (menu) => {
  // 忽略 'visualization' 菜单，因为它已被禁用
  if (menu === 'visualization') {
    return
  }
  activeMenu.value = menu
  // 根据菜单项跳转到对应路由
  if (menu === 'data' || menu === 'passenger' || menu === 'route' || menu === 'station' || menu === 'system') {
    window.location.href = `/${menu}`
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
</script>


<style scoped>
.home-container {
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

.title-area .system-title {
  font-size: 1.8rem;
  font-weight: 600;
  color: #1890ff;
  margin: 0;
  background: linear-gradient(135deg, #1890ff, #36cfc9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.system-subtitle {
  font-size: 0.9rem;
  color: #666;
  margin: 0;
  font-weight: 300;
}

.filter-area {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-input {
  width: 300px;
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

.badge {
  margin-left: auto;
}

.quick-actions {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.action-btn {
  width: 100%;
}

.content-section {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  background: #f8f9fa;
}

.dashboard-panel {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-header {
  text-align: center;
  margin-bottom: 2rem;
}

.welcome-header h2 {
  color: #1890ff;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.welcome-text {
  color: #666;
  font-size: 1.1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1890ff;
  margin: 0.5rem 0;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.feature-card {
  border: none;
  border-radius: 12px;
  background: white;
  transition: all 0.3s ease;
}

.feature-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.feature-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
  margin: 1rem 0;
}

/* 客流分析页面样式 */
.passenger-analysis-panel {
  max-width: 1200px;
  margin: 0 auto;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.analysis-header h2 {
  color: #1890ff;
  font-weight: 600;
}

.time-filter {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.passenger-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.passenger-stat-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease;
}

.passenger-stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.trend-up {
  color: #f56c6c;
}

.trend-down {
  color: #67c23a;
}

.trend-neutral {
  color: #909399;
}

.peak-time, .top-station {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.5rem;
}

.chart-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.chart-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #999;
}

.chart-placeholder .el-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.station-ranking-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.ranking-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.total-count {
  font-weight: 600;
  color: #1890ff;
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
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .feature-grid {
    grid-template-columns: 1fr;
  }
  
  .analysis-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .passenger-stats-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-section {
    grid-template-columns: 1fr;
  }
}
</style>
