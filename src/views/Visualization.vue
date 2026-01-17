<template>
  <div class="visualization-container">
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
          <el-select v-model="ticketType" placeholder="票种" class="ticket-filter">
            <el-option label="全部票种" value="" />
            <el-option label="一等座" value="first" />
            <el-option label="二等座" value="second" />
            <el-option label="商务座" value="business" />
          </el-select>
        </div>
        <div class="user-actions">
          <el-button type="primary" @click="toggleLinkage">联动开关</el-button>
          <el-button type="success" @click="exportChart">导出图片</el-button>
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
        <div class="visualization-content">
          <div class="page-header">
            <h2>可视化展示</h2>
            <p class="page-description">地理热力图、OD流向图、多维图表联动展示</p>
          </div>

          <!-- 地理热力图 -->
          <div class="heatmap-section">
            <div class="section-header">
              <h3>地理热力图</h3>
              <div class="heatmap-controls">
                <el-switch v-model="showLegend" active-text="图例显示" class="legend-switch" />
                <el-button type="primary" @click="toggleFullscreen" class="fullscreen-btn">全屏</el-button>
              </div>
            </div>
            
            <el-card class="heatmap-card">
              <template #header>
                <div class="chart-header">
                  <el-icon><MapLocation /></el-icon>
                  <span>客流地理热力图</span>
                </div>
              </template>
              <div class="heatmap-container">
                <div class="heatmap-placeholder">
                  <el-icon><MapLocation /></el-icon>
                  <p>地理热力图区域</p>
                  <small>这里将展示客流在地理空间上的分布情况</small>
                </div>
                <div v-if="showLegend" class="legend-panel">
                  <div class="legend-title">客流量图例</div>
                  <div class="legend-scale">
                    <div class="legend-item" v-for="(item, index) in legendItems" :key="index">
                      <div class="legend-color" :style="{ backgroundColor: item.color }"></div>
                      <div class="legend-label">{{ item.label }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </el-card>
          </div>

          <!-- OD流向图 -->
          <div class="od-section">
            <div class="section-header">
              <h3>OD流向图</h3>
              <div class="od-controls">
                <el-button :type="isPlaying ? 'danger' : 'primary'" @click="togglePlay" class="play-btn">
                  <el-icon><video-play v-if="!isPlaying" /><video-pause v-else /></el-icon>
                  {{ isPlaying ? '暂停' : '播放' }}
                </el-button>
                <el-select v-model="playSpeed" placeholder="播放速度" class="speed-filter">
                  <el-option label="1x" :value="1" />
                  <el-option label="2x" :value="2" />
                  <el-option label="5x" :value="5" />
                </el-select>
                <el-button type="primary" @click="toggleTimeSlider">时间轴</el-button>
              </div>
            </div>
            
            <el-card class="od-card">
              <template #header>
                <div class="chart-header">
                  <el-icon><Position /></el-icon>
                  <span>OD流向热力图</span>
                </div>
              </template>
              <div class="od-container">
                <div class="od-placeholder">
                  <el-icon><Position /></el-icon>
                  <p>OD流向图区域</p>
                  <small>这里将展示城市对之间的客流流向情况</small>
                </div>
              </div>
            </el-card>
          </div>

          <!-- 多维图表 -->
          <div class="multidimensional-section">
            <div class="section-header">
              <h3>多维图表</h3>
              <div class="chart-controls">
                <el-button type="primary" @click="toggleLinkage">图表联动</el-button>
              </div>
            </div>
            
            <div class="charts-grid">
              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <el-icon><TrendCharts /></el-icon>
                    <span>客流趋势图</span>
                  </div>
                </template>
                <div class="chart-container">
                  <div class="chart-placeholder">
                    <el-icon><TrendCharts /></el-icon>
                    <p>客流趋势图表</p>
                    <small>展示客流随时间变化的趋势</small>
                  </div>
                </div>
              </el-card>

              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <el-icon><PieChart /></el-icon>
                    <span>站点占比图</span>
                  </div>
                </template>
                <div class="chart-container">
                  <div class="chart-placeholder">
                    <el-icon><PieChart /></el-icon>
                    <p>站点客流占比图表</p>
                    <small>展示各站点客流占比分布</small>
                  </div>
                </div>
              </el-card>

              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <el-icon><Histogram /></el-icon>
                    <span>时段分布图</span>
                  </div>
                </template>
                <div class="chart-container">
                  <div class="chart-placeholder">
                    <el-icon><Histogram /></el-icon>
                    <p>客流时段分布图表</p>
                    <small>展示不同时段客流分布情况</small>
                  </div>
                </div>
              </el-card>

              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <el-icon><DataAnalysis /></el-icon>
                    <span>线路对比图</span>
                  </div>
                </template>
                <div class="chart-container">
                  <div class="chart-placeholder">
                    <el-icon><DataAnalysis /></el-icon>
                    <p>线路客流对比图表</p>
                    <small>对比不同线路客流情况</small>
                  </div>
                </div>
              </el-card>
            </div>
          </div>

          <!-- 实时数据状态 -->
          <div class="status-section">
            <div class="section-header">
              <h3>实时数据状态</h3>
            </div>
            
            <el-card class="status-card">
              <template #header>
                <div class="chart-header">
                  <el-icon><Monitor /></el-icon>
                  <span>系统状态监控</span>
                </div>
              </template>
              <div class="status-content">
                <div class="status-item">
                  <div class="status-icon ws-connected">
                    <el-icon><Connection /></el-icon>
                  </div>
                  <div class="status-info">
                    <div class="status-title">WebSocket连接</div>
                    <div class="status-value">已连接</div>
                  </div>
                </div>
                <div class="status-item">
                  <div class="status-icon data-updated">
                    <el-icon><Timer /></el-icon>
                  </div>
                  <div class="status-info">
                    <div class="status-title">数据更新</div>
                    <div class="status-value">实时更新</div>
                  </div>
                </div>
                <div class="status-item">
                  <div class="status-icon refresh-rate">
                    <el-icon><Refresh /></el-icon>
                  </div>
                  <div class="status-info">
                    <div class="status-title">刷新频率</div>
                    <div class="status-value">30秒/次</div>
                  </div>
                </div>
                <div class="status-item">
                  <div class="status-icon data-source">
                    <el-icon><Document /></el-icon>
                  </div>
                  <div class="status-info">
                    <div class="status-title">数据源</div>
                    <div class="status-value">5个</div>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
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
  Top, Bottom, PieChart, Trophy, FolderOpened, ArrowDown, 
  MapLocation, Position, Histogram, Connection, Timer, Refresh, Document,
  VideoPlay, VideoPause
} from '@element-plus/icons-vue'

const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('visualization') // 默认显示可视化展示页面
const dateRange = ref([])
const selectedStation = ref('')
const selectedLine = ref('')
const ticketType = ref('')
const showLegend = ref(true)
const isPlaying = ref(false)
const playSpeed = ref(1)
const isLinkageEnabled = ref(true)

// 图例数据
const legendItems = [
  { color: '#f5f5f5', label: '0-1000' },
  { color: '#d9f0a3', label: '1000-5000' },
  { color: '#addd8e', label: '5000-10000' },
  { color: '#78c679', label: '10000-20000' },
  { color: '#31a354', label: '20000-50000' },
  { color: '#006837', label: '50000+' }
]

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
 * 切换全屏
 */
const toggleFullscreen = () => {
  console.log('切换全屏')
}

/**
 * 切换播放状态
 */
const togglePlay = () => {
  isPlaying.value = !isPlaying.value
  console.log(isPlaying.value ? '开始播放' : '暂停播放')
}

/**
 * 切换时间轴
 */
const toggleTimeSlider = () => {
  console.log('切换时间轴')
}

/**
 * 切换图表联动
 */
const toggleLinkage = () => {
  isLinkageEnabled.value = !isLinkageEnabled.value
  console.log(isLinkageEnabled.value ? '启用图表联动' : '禁用图表联动')
}

/**
 * 导出图表
 */
const exportChart = () => {
  console.log('导出图表图片')
}
</script>

<style scoped>
.visualization-container {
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
  flex-wrap: wrap;
}

.date-filter, .station-filter, .line-filter, .ticket-filter, .speed-filter {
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

.visualization-content {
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

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.heatmap-controls, .od-controls, .chart-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.legend-switch, .filter-switch {
  margin-right: 1rem;
}

.fullscreen-btn, .play-btn {
  margin-right: 0.5rem;
}

.heatmap-card, .od-card, .chart-card, .status-card {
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

.heatmap-container, .od-container, .chart-container {
  height: 400px;
  display: flex;
  position: relative;
}

.heatmap-placeholder, .od-placeholder, .chart-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #999;
}

.heatmap-placeholder .el-icon, .od-placeholder .el-icon, .chart-placeholder .el-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.legend-panel {
  position: absolute;
  right: 20px;
  top: 80px;
  background: rgba(255, 255, 255, 0.9);
  padding: 1rem;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.legend-title {
  font-weight: 500;
  margin-bottom: 0.5rem;
  text-align: center;
}

.legend-scale {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.legend-color {
  width: 20px;
  height: 15px;
  border-radius: 2px;
}

.legend-label {
  font-size: 0.8rem;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.status-content {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 1rem;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
  min-width: 200px;
  text-align: center;
}

.status-icon {
  font-size: 2rem;
}

.status-icon.ws-connected {
  color: #67c23a;
}

.status-icon.data-updated {
  color: #409eff;
}

.status-icon.refresh-rate {
  color: #e6a23c;
}

.status-icon.data-source {
  color: #909399;
}

.status-info {
  text-align: left;
}

.status-title {
  font-weight: 500;
  color: #666;
  margin-bottom: 0.2rem;
}

.status-value {
  font-weight: 600;
  color: #333;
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
    justify-content: center;
  }
  
  .date-filter, .station-filter, .line-filter, .ticket-filter {
    width: calc(50% - 0.5rem);
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .heatmap-controls, .od-controls, .chart-controls {
    width: 100%;
    justify-content: center;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .status-content {
    flex-direction: column;
    align-items: center;
  }
  
  .status-item {
    width: 100%;
  }
}
</style>