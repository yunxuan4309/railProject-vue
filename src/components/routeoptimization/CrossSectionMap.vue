<template>
  <div class="cross-section-map">
    <div class="section-header">
      <h3>断面满载率地图</h3>
      <div class="map-controls">
        <el-date-picker
          v-model="selectedDate"
          type="date"
          placeholder="选择日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          class="date-picker">
        </el-date-picker>
        <el-select
          v-model="selectedStartStation"
          placeholder="起始站点"
          clearable
          class="station-select">
          <el-option
            v-for="station in availableStations"
            :key="station"
            :label="station"
            :value="station">
          </el-option>
        </el-select>
        <el-select
          v-model="selectedEndStation"
          placeholder="终点站点"
          clearable
          class="station-select">
          <el-option
            v-for="station in availableStations"
            :key="station"
            :label="station"
            :value="station">
          </el-option>
        </el-select>
        <el-button type="primary" @click="fetchData" :loading="loading">查询</el-button>
        <el-button @click="toggleFullscreen" :icon="FullScreen">
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </el-button>
      </div>
    </div>

    <el-card class="map-card">
      <template #header>
        <div class="chart-header">
          <el-icon><MapLocation /></el-icon>
          <span>线路断面满载率图</span>
        </div>
      </template>
      <div class="map-container-wrapper">
        <div 
          class="map-container" 
          ref="chartRef" 
          v-show="chartData.length > 0 && !loading"
          :style="{ display: chartData.length > 0 && !loading ? 'block' : 'none' }"
        >
        </div>
        <div v-if="loading" class="loading-overlay">
          <el-icon class="is-loading"><Loading /></el-icon>
          <p>加载中...</p>
        </div>
        <div v-if="chartData.length === 0 && !loading" class="empty-data">
          <p>暂无数据，请先查询</p>
        </div>
      </div>
    </el-card>

    <el-card class="info-card">
      <template #header>
        <div class="chart-header">
          <el-icon><InfoFilled /></el-icon>
          <span>数据信息</span>
        </div>
      </template>
      <div class="info-content">
        <p>总线路数: {{ chartData.length }}</p>
        <p>平均满载率: {{ averageLoadRate }}%</p>
        <p>最高满载率: {{ maxLoadRate }}%</p>
        <p>最低满载率: {{ minLoadRate }}%</p>
      </div>
    </el-card>

    <el-card class="search-card">
      <template #header>
        <div class="chart-header">
          <el-icon><Search /></el-icon>
          <span>搜索高亮</span>
        </div>
      </template>
      <div class="search-content">
        <el-select
          v-model="highlightStartStation"
          placeholder="搜索起始站点"
          clearable
          filterable
          class="search-select">
          <el-option
            v-for="station in availableStations"
            :key="station"
            :label="station"
            :value="station">
          </el-option>
        </el-select>
        <el-select
          v-model="highlightEndStation"
          placeholder="搜索终点站点"
          clearable
          filterable
          class="search-select">
          <el-option
            v-for="station in availableStations"
            :key="station"
            :label="station"
            :value="station">
          </el-option>
        </el-select>
        <el-button type="primary" @click="highlightConnections">搜索并高亮</el-button>
        <el-button @click="clearHighlight">清除高亮</el-button>
      </div>
    </el-card>

    <!-- 过载告警部分 -->
    <div class="alerts-section">
      <div class="section-header">
        <h3>过载告警</h3>
        <div class="alerts-controls">
          <!-- <el-button type="warning" @click="generateDraft">调图草案生成</el-button> -->
        </div>
      </div>

      <div class="alerts-grid">
        <el-card class="alert-card" v-for="alert in overloadAlerts" :key="alert.id">
          <template #header>
            <div class="alert-header">
              <div class="alert-title">
                <el-icon :class="alert.level === 'high' ? 'high-alert' : alert.level === 'medium' ? 'medium-alert' : 'low-alert'">
                  <Warning />
                </el-icon>
                <span>{{ alert.title }}</span>
              </div>
              <div class="alert-actions">
                <el-button type="primary" size="small" @click="viewTrend(alert)">查看趋势</el-button>
                <el-button type="warning" size="small" @click="suggestIncrease(alert)">建议增开</el-button>
              </div>
            </div>
          </template>
          <div class="alert-content">
            <p><strong>线路:</strong> {{ alert.route }}</p>
            <p><strong>满载率:</strong> {{ alert.loadRate }}%</p>
            <p><strong>持续时间:</strong> {{ alert.duration }}</p>
            <p><strong>影响站点:</strong> {{ alert.stations }}</p>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 时间段数据弹窗 -->
    <el-dialog
      v-model="showTimeSlotDialog"
      :title="dialogTitle"
      width="80%"
      :before-close="closeTimeSlotDialog">
      <el-table :data="timeSlotData" style="width: 100%" max-height="500">
        <el-table-column prop="timeRange" label="时间段" width="120" />
        <el-table-column prop="loadRate" label="满载率" width="100">
          <template #default="{ row }">
            <el-tag :type="getLoadRateTagType(row.loadRate)">{{ row.loadRate }}%</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="passengerCount" label="客流量" width="100" />
        <el-table-column prop="trainCapacity" label="运力" width="100" />
        <el-table-column prop="lineCode" label="线路代码" width="100" />
        <el-table-column prop="lineType" label="线路类型" width="100" />
        <el-table-column prop="lineName" label="线路名称" width="120" />
        <el-table-column prop="flowDate" label="日期" width="120" />
      </el-table>
    </el-dialog>
    
    <!-- 趋势图表弹窗 -->
    <el-dialog
      v-model="showTrendDialog"
      :title="trendDialogTitle"
      width="80%"
      :before-close="closeTrendDialog">
      <div ref="trendChartRef" class="trend-chart" style="height: 400px;"></div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted, computed, watch, onActivated, onDeactivated } from 'vue'
import { MapLocation, Loading, InfoFilled, Search, FullScreen, Warning } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { getLineSectionLoadRateMap } from '@/api/line-section-map.js'
import { getAdditionSuggestionsByLine, addManualAdditionSuggestion } from '@/api/lineoptimization.js'
import { ElMessage } from 'element-plus'

const selectedDate = ref('2015-01-01')
const selectedStartStation = ref('')
const selectedEndStation = ref('')
const loading = ref(false)
const chartRef = ref(null)
const chartInstance = ref(null) // 使用ref管理实例，便于组件生命周期管理
const isFullscreen = ref(false)

// 图表数据
const chartData = ref([])
const availableStations = ref([])

// 搜索高亮相关
const highlightStartStation = ref('')
const highlightEndStation = ref('')

// 时间段数据弹窗
const timeSlotData = ref([])
const dialogTitle = ref('')
const showTimeSlotDialog = ref(false)

// 趋势图表弹窗
const showTrendDialog = ref(false)
const trendDialogTitle = ref('')
const trendChartRef = ref(null)
const trendChartInstance = ref(null)

// 使用一个标志来控制组件是否已挂载
const isMounted = ref(false)
// 使用一个标志来控制组件是否活跃（在当前视图中）
const isActivated = ref(false)

// 计算属性
const averageLoadRate = computed(() => {
  if (chartData.value.length === 0) return 0
  const sum = chartData.value.reduce((acc, item) => acc + item.loadRate, 0)
  return (sum / chartData.value.length).toFixed(2)
})

const maxLoadRate = computed(() => {
  if (chartData.value.length === 0) return 0
  return Math.max(...chartData.value.map(item => item.loadRate)).toFixed(2)
})

const minLoadRate = computed(() => {
  if (chartData.value.length === 0) return 0
  return Math.min(...chartData.value.map(item => item.loadRate)).toFixed(2)
})

// 过载告警 - 计算满载率超过20%的线路
const overloadAlerts = computed(() => {
  if (!chartData.value || chartData.value.length === 0) return []
  // 首先按起始站和终点站分组，计算每个路线的所有时间段数据
  const routeGroups = {}
  chartData.value.forEach(item => {
    const key = `${item.startStationName.trim()}_${item.endStationName.trim()}`
    if (!routeGroups[key]) {
      routeGroups[key] = []
    }
    routeGroups[key].push(item)
  })

  // 筛选包含满载率超过20%的路线
  const highLoadRateRoutes = []
  for (const [key, items] of Object.entries(routeGroups)) {
    const highLoadItems = items.filter(item => item.loadRate > 20)
    if (highLoadItems.length > 0) {
      highLoadRateRoutes.push({
        key,
        items,
        maxLoadRate: Math.max(...items.map(item => item.loadRate)),
        startStationName: items[0].startStationName,
        endStationName: items[0].endStationName
      })
    }
  }

  return highLoadRateRoutes.map((route, index) => {
    // 根据最高满载率设置告警等级
    let level = 'low'
    if (route.maxLoadRate >= 80) {
      level = 'high'
    } else if (route.maxLoadRate >= 50) {
      level = 'medium'
    }

    return {
      id: index,
      title: `${route.startStationName.trim()} → ${route.endStationName.trim()} 线路过载`,
      route: `${route.startStationName.trim()} → ${route.endStationName.trim()}`,
      loadRate: route.maxLoadRate,
      duration: `${route.items.length}个时段`,
      stations: `${route.startStationName.trim()}, ${route.endStationName.trim()}`,
      level: level,
      allTimeSlots: route.items // 添加所有时间段数据
    }
  })
})

// 根据满载率获取标签类型
const getLoadRateTagType = (loadRate) => {
  if (loadRate < 50) return 'success'
  if (loadRate < 80) return 'warning'
  if (loadRate < 100) return 'orange'
  return 'danger'
}

// 获取数据
const fetchData = async () => {
  if (!isMounted.value || !isActivated.value) return; // 如果组件未挂载或未激活，则不执行
  
  loading.value = true
  try {
    const params = {
      startDate: selectedDate.value,
      endDate: selectedDate.value,
      startStationName: selectedStartStation.value,
      endStationName: selectedEndStation.value,
      page: 1,
      size: 100 // 获取足够多的数据
    }

    const response = await getLineSectionLoadRateMap(params)

    if (response.success) {
      chartData.value = response.data?.records || []

      // 提取所有站点名称
      const stationsSet = new Set()
      chartData.value.forEach(item => {
        stationsSet.add(item.startStationName.trim())
        stationsSet.add(item.endStationName.trim())
      })
      availableStations.value = Array.from(stationsSet)

      // 确保组件仍然挂载且激活且DOM元素存在
      if (isMounted.value && isActivated.value && chartRef.value) {
        // 使用 nextTick 确保DOM更新完成后再渲染图表
        await nextTick();
        // 等待容器尺寸计算完成后再渲染图表
        setTimeout(() => {
          if (isMounted.value && isActivated.value && chartRef.value) {
            renderChart()
          }
        }, 100);
      }
    } else {
      console.error('获取数据失败:', response.message)
      ElMessage.error('获取数据失败: ' + response.message)
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 根据满载率获取线条颜色
const getLoadRateColor = (loadRate) => {
  if (loadRate < 50) return '#5470c6'  // 蓝色 - 低满载率
  if (loadRate < 80) return '#91cc75'  // 绿色 - 中等满载率
  if (loadRate < 100) return '#fac858' // 黄色 - 高满载率
  return '#ee6666'  // 红色 - 超高满载率
}

// 根据满载率获取线条宽度
const getLineWidth = (loadRate) => {
  if (loadRate < 30) return 1
  if (loadRate < 60) return 2
  if (loadRate < 80) return 3
  if (loadRate < 100) return 4
  return 5
}

// 根据满载率获取原始线条宽度
const getOriginalLineWidth = (loadRate) => {
  if (loadRate < 30) return 1
  if (loadRate < 60) return 2
  if (loadRate < 80) return 3
  if (loadRate < 100) return 4
  return 5
}

// 渲染图表
const renderChart = async () => {
  // 检查组件是否已挂载、激活且DOM元素存在
  if (!isMounted.value || !isActivated.value || !chartRef.value) {
    console.log('组件未挂载、未激活或DOM元素不存在，跳过渲染')
    return
  }

  // 使用 nextTick 确保DOM已渲染
  await nextTick();

  // 检查容器是否有尺寸
  const container = chartRef.value;
  if (!container || container.offsetWidth === 0 || container.offsetHeight === 0) {
    console.log('容器尺寸为0或不存在，等待尺寸计算完成后再渲染')
    // 延迟渲染，给容器一些时间来计算尺寸
    setTimeout(() => {
      if (isMounted.value && isActivated.value && chartRef.value) {
        renderChart()
      }
    }, 100)
    return
  }

  // 销毁之前的图表实例
  if (chartInstance.value) {
    try {
      chartInstance.value.off('click')
      chartInstance.value.dispose()
    } catch (e) {
      console.warn('销毁图表实例时出错:', e)
    }
    chartInstance.value = null
  }

  // 检查DOM元素是否仍然存在
  if (!chartRef.value || !isMounted.value || !isActivated.value) {
    console.log('DOM元素在销毁后已不存在，跳过初始化')
    return
  }

  try {
    chartInstance.value = echarts.init(chartRef.value)
  } catch (error) {
    console.error('初始化ECharts实例失败:', error)
    return
  }

  // 按路线聚合数据，以便悬停时显示更多信息
  const routeDataMap = new Map()
  chartData.value.forEach(item => {
    const routeKey = `${item.startStationName.trim()}_${item.endStationName.trim()}`
    if (!routeDataMap.has(routeKey)) {
      routeDataMap.set(routeKey, [])
    }
    routeDataMap.get(routeKey).push(item)
  })

  // 准备图表数据
  const links = []
  const nodes = []
  const nodeMap = new Map() // 用于避免重复节点

  // 处理数据，构建节点和连线
  chartData.value.forEach(item => {
    const startStationName = item.startStationName.trim()
    const endStationName = item.endStationName.trim()
    const routeKey = `${startStationName}_${endStationName}`

    // 添加起始站节点（如果不存在）
    if (!nodeMap.has(startStationName)) {
      nodes.push({
        name: startStationName,
        symbolSize: 20,
        itemStyle: {
          color: '#5470c6'
        },
        x: null,
        y: null
      })
      nodeMap.set(startStationName, true)
    }

    // 添加终点站节点（如果不存在）
    if (!nodeMap.has(endStationName)) {
      nodes.push({
        name: endStationName,
        symbolSize: 20,
        itemStyle: {
          color: '#5470c6'
        },
        x: null,
        y: null
      })
      nodeMap.set(endStationName, true)
    }

    // 检查是否已存在反向连接，如果是，则使用曲线以避免重叠
    const reverseLinkExists = links.some(link =>
        link.source === endStationName && link.target === startStationName
    )

    // 获取该路线的所有时段数据，用于悬停提示
    const routeAllData = routeDataMap.get(routeKey) || []
    const timeSlotCount = routeAllData.length
    const avgLoadRate = timeSlotCount > 0 
      ? (routeAllData.reduce((sum, data) => sum + data.loadRate, 0) / timeSlotCount).toFixed(2)
      : '0.00'
    
    // 计算该路线的客流量和运力的平均值
    const avgPassengerCount = timeSlotCount > 0
      ? (routeAllData.reduce((sum, data) => sum + (data.passengerCount || 0), 0) / timeSlotCount).toFixed(2)
      : '0.00'
    const avgTrainCapacity = timeSlotCount > 0
      ? (routeAllData.reduce((sum, data) => sum + (data.trainCapacity || 0), 0) / timeSlotCount).toFixed(2)
      : '0.00'

    // 添加连接线
    links.push({
      source: startStationName,
      target: endStationName,
      // 为每个时间段创建唯一的边标识，但保留路线信息
      id: `${routeKey}_${item.timeRange || item.hour || 'unknown'}`,
      value: item.loadRate,
      // 保存原始样式用于高亮和恢复
      originalLineStyle: {
        color: getLoadRateColor(item.loadRate),
        width: getLineWidth(item.loadRate),
        opacity: 1,
        curveness: reverseLinkExists ? 0.2 : 0 // 如果存在反向连接，则使用曲线以避免重叠
      },
      lineStyle: {
        color: getLoadRateColor(item.loadRate),
        width: getLineWidth(item.loadRate),
        opacity: 1,
        curveness: reverseLinkExists ? 0.2 : 0 // 如果存在反向连接，则使用曲线以避免重叠
      },
      // 为悬停提示创建更丰富的信息，显示该路线的总体信息
      tooltip: {
        formatter: `${startStationName} → ${endStationName}<br/>线路: ${item.lineName || '未知线路'}<br/>时段总数: ${timeSlotCount}<br/>平均满载率: ${avgLoadRate}%<br/>平均客流量: ${avgPassengerCount}<br/>平均运力: ${avgTrainCapacity}`
      },
      // 存储完整的数据项，用于点击事件
      dataItem: item,
      // 存储路线标识，用于查找相同路线的所有数据
      routeKey: routeKey
    })
  })

  // 图表配置 - 使用graph图表类型
  const option = {
    title: {
      text: '线路断面满载率图',
      subtext: '基于客流量和运力数据的满载率分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        if (params.dataType === 'edge') {
          // 直接返回存储在数据中的格式化信息
          return params.data.tooltip.formatter
        }
        return params.name
      }
    },
    legend: [{
      data: [],
      left: 'left'
    }],
    series: [
      {
        type: 'graph',
        layout: 'force', // 使用力引导布局
        data: nodes,
        links: links,
        roam: true, // 允许缩放和平移
        draggable: true, // 允许拖拽
        force: {
          repulsion: 1000, // 节点之间的斥力因子
          edgeLength: [100, 200] // 边的长度范围
        },
        edgeSymbol: ['none', 'none'], // 不显示边的箭头
        edgeSymbolSize: [10, 10], // 边的符号大小
        focusNodeAdjacency: true, // 高亮显示节点的相邻边
        lineStyle: {
          color: 'source'
          // 每条边的lineStyle会覆盖此设置
        },
        emphasis: {
          focus: 'adjacency', // 高亮相邻节点和边
          lineStyle: {
            width: 10
          }
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{b}' // 显示节点名称
        },
        edgeLabel: {
          show: false // 不显示边的标签，避免图表过于拥挤
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1,
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        }
      }
    ]
  }

  // 检查图表实例和容器是否仍然存在
  if (chartInstance.value && chartRef.value && isMounted.value && isActivated.value) {
    // 先移除之前的点击事件监听器
    chartInstance.value.off('click')

    chartInstance.value.setOption(option)

    // 添加点击事件监听器
    chartInstance.value.on('click', function(params) {
      if (params.dataType === 'edge') { // 点击的是边
        const clickedData = params.data
        if (clickedData && clickedData.routeKey) {
          // 根据点击边的路线标识找到所有相同路线的数据
          const [startStation, endStation] = clickedData.routeKey.split('_')

          // 获取该路线的所有时间段数据
          const routeData = chartData.value.filter(item =>
            (item.startStationName.trim() === startStation && item.endStationName.trim() === endStation)
          )

          timeSlotData.value = routeData
          dialogTitle.value = `${startStation} → ${endStation} 所有时间段数据`
          showTimeSlotDialog.value = true
        }
      }
    })
  }
}

// 为resize处理函数创建独立函数，便于添加和移除事件监听器
const handleResize = () => {
  if (chartInstance.value && chartRef.value && isMounted.value && isActivated.value) {
    chartInstance.value.resize()
  }
}

// 监听数据变化，当数据变化时重新渲染图表
watch(chartData, async () => {
  if (isMounted.value && isActivated.value && chartRef.value && chartData.value.length > 0) {
    // 等待DOM更新完成后再渲染图表
    await nextTick()
    // 延迟执行，确保容器尺寸已正确计算
    setTimeout(() => {
      if (isMounted.value && isActivated.value && chartRef.value) {
        renderChart()
      }
    }, 100)
  }
}, { deep: true })

// 初始化加载数据
onMounted(async () => {
  isMounted.value = true
  isActivated.value = true // 默认激活
  console.log('CrossSectionMap组件已挂载')
  
  // 添加全屏变化事件监听
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('mozfullscreenchange', handleFullscreenChange)
  document.addEventListener('MSFullscreenChange', handleFullscreenChange)
  
  // 初始加载数据
  await nextTick()
  if (isMounted.value && isActivated.value && chartRef.value) {
    fetchData()
  }
})

// 组件激活时的处理（例如从其他路由返回）
onActivated(() => {
  isActivated.value = true
  console.log('CrossSectionMap组件已激活')
  // 重新渲染图表以确保正确显示
  if (chartRef.value && chartData.value.length > 0) {
    nextTick(() => {
      setTimeout(() => {
        if (isMounted.value && isActivated.value && chartRef.value) {
          renderChart()
        }
      }, 100)
    })
  }
})

// 组件停用时的处理（例如切换到其他路由）
onDeactivated(() => {
  isActivated.value = false
  console.log('CrossSectionMap组件已停用')
})

// 组件卸载时销毁图表
onUnmounted(() => {
  isMounted.value = false
  isActivated.value = false

  // 移除resize事件监听器
  window.removeEventListener('resize', handleResize)

  // 销毁主图表实例
  if (chartInstance.value) {
    try {
      chartInstance.value.off('click') // 移除点击事件监听器
      chartInstance.value.dispose()
    } catch (e) {
      console.warn('卸载时销毁主图表实例出错:', e)
    }
    chartInstance.value = null
  }
  
  // 销毁趋势图表实例
  if (trendChartInstance.value) {
    try {
      trendChartInstance.value.dispose()
    } catch (e) {
      console.warn('卸载时销毁趋势图表实例出错:', e)
    }
    trendChartInstance.value = null
  }
})

// 关闭时间段数据弹窗
const closeTimeSlotDialog = () => {
  showTimeSlotDialog.value = false
}

// 关闭趋势图表弹窗
const closeTrendDialog = () => {
  showTrendDialog.value = false
  if (trendChartInstance.value) {
    trendChartInstance.value.dispose()
    trendChartInstance.value = null
  }
}

// 全屏功能
const toggleFullscreen = async () => {
  if (!isMounted.value || !isActivated.value) return;
  
  try {
    if (!isFullscreen.value) {
      // 进入全屏
      if (chartRef.value.requestFullscreen) {
        await chartRef.value.requestFullscreen()
      } else if (chartRef.value.webkitRequestFullscreen) { // Safari
        await chartRef.value.webkitRequestFullscreen()
      } else if (chartRef.value.msRequestFullscreen) { // IE/Edge
        await chartRef.value.msRequestFullscreen()
      }
      isFullscreen.value = true

      // 全屏后重新调整图表大小
      setTimeout(() => {
        if (chartInstance.value && chartRef.value && isMounted.value && isActivated.value) {
          chartInstance.value.resize()
        }
      }, 100)
    } else {
      // 退出全屏
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if (document.webkitExitFullscreen) { // Safari
        await document.webkitExitFullscreen()
      } else if (document.msExitFullscreen) { // IE/Edge
        await document.msExitFullscreen()
      }
      isFullscreen.value = false

      // 退出全屏后重新调整图表大小
      setTimeout(() => {
        if (chartInstance.value && chartRef.value && isMounted.value && isActivated.value) {
          chartInstance.value.resize()
        }
      }, 100)
    }
  } catch (error) {
    console.error('全屏操作失败:', error)
    ElMessage.error('全屏操作失败')
  }
}

// 设置全屏背景色
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement

  // 设置全屏时的背景色
  if (document.fullscreenElement) {
    document.body.style.backgroundColor = '#fff'
  } else {
    // 恢复原来的背景色
    document.body.style.backgroundColor = ''
  }
}

// 移除全屏变化事件监听
onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
  document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
})

// 搜索并高亮连接
const highlightConnections = () => {
  if (!highlightStartStation.value && !highlightEndStation.value) {
    ElMessage.warning('请至少选择一个起始站点或终点站点')
    return
  }

  if (chartInstance.value && isMounted.value && isActivated.value) {
    // 获取当前图表选项
    const option = chartInstance.value.getOption();
    
    // 重新设置series以高亮特定连接
    if (option.series && option.series[0] && option.series[0].links) {
      option.series[0].links = option.series[0].links.map(link => {
        const shouldHighlight =
          (!highlightStartStation.value || link.source === highlightStartStation.value) &&
          (!highlightEndStation.value || link.target === highlightEndStation.value)

        return {
          ...link,
          lineStyle: {
            ...link.lineStyle,
            width: shouldHighlight ? link.lineStyle.width * 3 : link.lineStyle.width, // 高亮时线宽3倍
            opacity: shouldHighlight ? 1 : 0.3, // 高亮时完全显示，非高亮时半透明
            color: shouldHighlight ? '#FF0000' : link.lineStyle.color // 高亮时使用红色
          },
          emphasis: {
            ...link.emphasis,
            lineStyle: {
              ...link.lineStyle,
              width: shouldHighlight ? link.lineStyle.width * 3 : link.lineStyle.width,
              color: shouldHighlight ? '#FF0000' : link.lineStyle.color,
              opacity: 1
            }
          }
        }
      })

      // 应用更新后的选项
      chartInstance.value.setOption(option, true);
    }
  }
}

// 清除高亮
const clearHighlight = () => {
  highlightStartStation.value = ''
  highlightEndStation.value = ''

  if (chartInstance.value && isMounted.value && isActivated.value) {
    const option = chartInstance.value.getOption();
    
    if (option.series && option.series[0] && option.series[0].links) {
      // 恢复所有连接的原始样式
      option.series[0].links = option.series[0].links.map(link => {
        return {
          ...link,
          lineStyle: {
            ...link.originalLineStyle, // 使用存储的原始样式
            curveness: link.lineStyle.curveness // 保持曲线设置
          },
          emphasis: {
            ...link.emphasis,
            lineStyle: {
              ...link.originalLineStyle,
              curveness: link.lineStyle.curveness
            }
          }
        }
      })

      chartInstance.value.setOption(option, true);
    }
  }
}

// 显示趋势图表
const showTrendChart = (alert) => {
  if (alert.allTimeSlots && alert.allTimeSlots.length > 0) {
    // 获取起始和终点站名称，处理可能不存在的情况
    const startStationName = alert.startStationName?.trim() || alert.allTimeSlots[0]?.startStationName?.trim() || '未知站点'
    const endStationName = alert.endStationName?.trim() || alert.allTimeSlots[0]?.endStationName?.trim() || '未知站点'
    
    trendDialogTitle.value = `${startStationName} → ${endStationName} 满载率趋势`
    showTrendDialog.value = true
    
    // 等待弹窗渲染完成后再初始化图表
    nextTick(() => {
      if (trendChartRef.value) {
        // 如果已有实例，先销毁
        if (trendChartInstance.value) {
          trendChartInstance.value.dispose()
        }
        
        // 初始化图表实例
        trendChartInstance.value = echarts.init(trendChartRef.value)
        
        // 准备图表数据
        const timeRanges = alert.allTimeSlots.map(item => item.timeRange || `小时${item.hour}`)
        const loadRates = alert.allTimeSlots.map(item => item.loadRate)
        
        // 找到当前警告的时段索引，用于高亮
        const maxLoadRateItem = alert.allTimeSlots.reduce((prev, current) => 
          (prev.loadRate > current.loadRate) ? prev : current
        );
        const highlightIndex = alert.allTimeSlots.indexOf(maxLoadRateItem);
        
        // 创建图表配置
        const option = {
          title: {
            text: `${startStationName} → ${endStationName} 满载率趋势`,
            subtext: '各时段满载率变化趋势',
            left: 'center'
          },
          tooltip: {
            trigger: 'axis',
            formatter: function(params) {
              if (Array.isArray(params) && params.length > 0) {
                const param = params[0];
                const timeRange = timeRanges[param.dataIndex];
                const loadRate = loadRates[param.dataIndex];
                
                // 检查是否是高亮的点（即当前过载警告的点）
                const isHighlightedPoint = param.dataIndex === highlightIndex;
                const baseInfo = `${timeRange}<br/>满载率: ${loadRate}%`;
                
                // 如果是高亮点，添加过载警告信息
                if (isHighlightedPoint) {
                  return `${baseInfo}<br/><span style="color: red; font-weight: bold;">⚠️ 过载警告: ${alert.loadRate}%</span>`;
                }
                
                return baseInfo;
              }
              return '';
            },
            axisPointer: {
              type: 'cross',
              label: {
                backgroundColor: '#6a7985'
              }
            }
          },
          xAxis: {
            type: 'category',
            data: timeRanges,
            axisLabel: {
              rotate: 45
            }
          },
          yAxis: {
            type: 'value',
            name: '满载率(%)',
            min: 0,
            max: 100
          },
          series: [{
            data: loadRates.map((rate, index) => ({
              value: rate,
              itemStyle: {
                color: index === highlightIndex ? '#FF0000' : '#5470c6' // 高亮最大值
              }
            })),
            type: 'line',
            smooth: true,
            showSymbol: true,
            symbolSize: index => index === highlightIndex ? 12 : 8, // 高亮点更大
            lineStyle: {
              color: '#5470c6',
              width: 2
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            // 为每个点添加标签，当悬停时显示数值
            label: {
              show: false, // 默认不显示标签，悬停时显示
              position: 'top',
              formatter: '{c}%' // 显示数值和百分号
            },
            labelLine: {
              show: false
            }
          }]
        }
        
        // 设置图表选项
        trendChartInstance.value.setOption(option)
        
        // 添加点击事件，点击可查看详细数据
        trendChartInstance.value.on('click', function(params) {
          if (params.componentType === 'series') {
            // 这里可以添加点击图表查看详细数据的逻辑
            console.log('点击了时段:', timeRanges[params.dataIndex], '满载率:', loadRates[params.dataIndex])
          }
        })
      }
    })
  } else {
    ElMessage.info('没有找到该路线的详细数据');
  }
}

// 过载告警相关方法
// const generateDraft = async () => {
//   try {
//     // 检查是否存在过载告警
//     if (overloadAlerts.value.length === 0) {
//       ElMessage.info('当前没有过载线路，无需生成调图草案')
//       return
//     }
//     
//     // 模拟调用后端API生成草案
//     // 这里可以调用实际的API端点
//     console.log('正在生成调图草案，过载线路数量:', overloadAlerts.value.length)
//     
//     // 模拟API调用
//     const draftData = {
//       alertsCount: overloadAlerts.value.length,
//       date: selectedDate.value,
//       startStation: selectedStartStation.value,
//       endStation: selectedEndStation.value,
//       suggestions: overloadAlerts.value.map(alert => ({
//         route: alert.route,
//         maxLoadRate: alert.loadRate,
//         reason: `线路满载率高达${alert.loadRate}%`
//       }))
//     }
//     
//     console.log('调图草案数据:', draftData)
//     
//     // 调用后端API生成调图草案
//     const response = await createDraftPlan(draftData)
//     
//     if (response.success) {
//       ElMessage.success('调图草案已生成！')
//       
//       // 打开一个弹窗显示草案详情
//       showDraftDetails(draftData)
//     } else {
//       ElMessage.error(`生成调图草案失败: ${response.message}`)
//     }
//     
//   } catch (error) {
//     console.error('生成调图草案失败:', error)
//     ElMessage.error('生成调图草案失败: ' + error.message)
//   }
// }

// 显示草案详情弹窗
// const showDraftDetails = (draftData) => {
//   console.log('显示草案详情:', draftData)
//   // 这里可以打开一个弹窗显示草案的详细信息
//   ElMessageBox({
//     title: '调图草案详情',
//     message: `共处理 ${draftData.alertsCount} 个过载告警，涉及线路: ${draftData.startStation}-${draftData.endStation}，日期: ${draftData.date}`,
//     showCancelButton: true,
//     confirmButtonText: '确认',
//     cancelButtonText: '取消',
//     type: 'info',
//   }).catch(() => {
//     // 用户取消操作
//   })
// }

const viewTrend = (alert) => {
  // 如果用户点击的是过载告警的"查看趋势"按钮，显示趋势图表
  showTrendChart(alert)
}

const suggestIncrease = async (alert) => {
  console.log('建议增开:', alert)
  
  // 获取起始和终点站名称
  const startStation = alert.startStationName?.trim() || alert.allTimeSlots[0]?.startStationName?.trim() || '未知站点'
  const endStation = alert.endStationName?.trim() || alert.allTimeSlots[0]?.endStationName?.trim() || '未知站点'
  
  // 验证站点是否在允许的范围内
  const allowedStations = ['重庆北', '成都东', '成都', '遂宁', '合川', '潼南', '大英东'];
  
  if (!allowedStations.includes(startStation) || !allowedStations.includes(endStation)) {
    ElMessage.warning('当前仅支持以下站点间的线路：' + allowedStations.join('、'));
    return;
  }
  
  // 从告警数据中获取线路编码
  const originalLineCode = alert.allTimeSlots[0]?.lineCode;
  // 如果原始数据中有线路编码，则使用它；否则按照规范生成
  const lineCode = originalLineCode || `LINE-${startStation}_${endStation}`; // 使用线路标识，格式为 'LINE-' + 起始站_终点站，符合命名规范
  const suggestionData = {
    lineCode: lineCode, // 使用从原始数据获取的线路编码或按规范生成的编码
    section: `${startStation}-${endStation}`, // 区间信息，与线路编码格式明确区分
    suggestedTrainNumber: `G${Math.floor(1000 + Math.random() * 9000)}`, // 生成随机车次号
    departureTime: '08:00:00', // 默认发车时间
    arrivalTime: '12:00:00', // 默认到达时间
    carriageCount: 8, // 默认编组数量
    trainType: 'CR400AF', // 默认车型
    reason: `该区间满载率高达${alert.loadRate}%，建议增开列车缓解客流压力`,
    expectedLoadRate: alert.loadRate * 0.7, // 预计增车后满载率会降低
    status: 'PENDING', // 默认待审核状态
    createdBy: 'MANUAL' // 默认为人工添加
  }
  
  try {
    const response = await addManualAdditionSuggestion(suggestionData)
    if (response.success) {
      ElMessage.success('增车建议已提交成功！')
    } else {
      ElMessage.error(`提交失败: ${response.message}`)
    }
  } catch (error) {
    console.error('提交增车建议失败:', error)
    ElMessage.error('提交增车建议失败: ' + error.message)
  }
}

// 获取列车相关字段（兼容不同字段名）
const getTrainField = (fieldType) => {
  if (timeSlotData.value && timeSlotData.value.length > 0) {
    const firstItem = timeSlotData.value[0];
    // 尝试多个可能的字段名
    switch(fieldType) {
      case 'trainCode':
        if (firstItem.trainCode !== undefined) return 'trainCode';
        if (firstItem.train_code !== undefined) return 'train_code';
        if (firstItem.code !== undefined) return 'code';
        break;
      case 'trainNumber':
        if (firstItem.trainNumber !== undefined) return 'trainNumber';
        if (firstItem.train_number !== undefined) return 'train_number';
        if (firstItem.number !== undefined) return 'number';
        break;
      case 'trainType':
        if (firstItem.trainType !== undefined) return 'trainType';
        if (firstItem.train_type !== undefined) return 'train_type';
        if (firstItem.type !== undefined) return 'type';
        break;
    }
  }
  return fieldType; // 默认返回字段类型名
}

// 获取列车相关字段标签
const getTrainFieldLabel = (fieldType) => {
  switch(fieldType) {
    case 'trainCode': return '车次代码';
    case 'trainNumber': return '车次号';
    case 'trainType': return '车型';
    default: return fieldType;
  }
}

// 格式化列车字段
const formatTrainField = (row, column, cellValue, index) => {
  return cellValue || 'N/A';
}
</script>

<style scoped>
.cross-section-map {
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.map-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}

.date-picker {
  width: 150px;
}

.station-select {
  width: 150px;
}

.map-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;
}

.info-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.chart-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1890ff;
}

.map-container-wrapper {
  height: 600px;
  position: relative;
}

.map-container {
  height: 100%;
  width: 100%;
}

.empty-data {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #999;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 10;
}

.loading-overlay .el-icon {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.info-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.info-content p {
  margin: 0;
  padding: 8px 0;
  font-size: 14px;
  color: #333;
}

.search-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-top: 20px;
}

.search-content {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.search-select {
  width: 150px;
}

/* 全屏模式下的样式 */
:deep(div:fullscreen) {
  background-color: #fff;
}

:deep(div:-webkit-full-screen) {
  background-color: #fff;
}

:deep(div:-moz-full-screen) {
  background-color: #fff;
}

/* 过载告警部分样式 */
.alerts-section {
  margin-top: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.alerts-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.alerts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.alert-card {
  transition: transform 0.3s ease;
}

.alert-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.high-alert {
  color: #f56c6c;
}

.medium-alert {
  color: #e6a23c;
}

.low-alert {
  color: #909399;
}

.alert-actions {
  display: flex;
  gap: 0.5rem;
}

.alert-content p {
  margin: 0.3rem 0;
  color: #666;
}

.line-select {
  width: 150px;
  margin-right: 1rem;
}

.suggestions-section {
  margin-top: 2rem;
}

.suggestions-section .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.suggestions-section .section-header h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1890ff;
}
</style>
