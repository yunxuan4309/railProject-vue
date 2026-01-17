<template>
  <div class="od-chart">
    <div class="header-section">
      <h3><el-icon><Histogram /></el-icon> OD图表分析</h3>
      <div class="controls">
        <el-date-picker
          v-model="selectedDate"
          type="date"
          placeholder="选择日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          class="date-picker"
        />
        <el-select v-model="chartType" placeholder="选择图表类型" class="chart-type-select">
          <el-option label="矩阵图" value="matrix" />
          <el-option label="关系图" value="relation" />
        </el-select>
        <el-select v-model="selectedOrigin" placeholder="选择起点站" class="station-select" v-if="chartType === 'relation'" filterable>
          <el-option
            v-for="node in chartData?.nodes || []"
            :key="node.name || node.id"
            :label="node.name || node.id"
            :value="node.name || node.id"
          />
        </el-select>
        <el-select v-model="selectedDestination" placeholder="选择终点站" class="station-select" v-if="chartType === 'relation'" filterable>
          <el-option
            v-for="node in chartData?.nodes || []"
            :key="node.name || node.id"
            :label="node.name || node.id"
            :value="node.name || node.id"
          />
        </el-select>
        <el-button type="primary" @click="fetchODChartData" :loading="loading">查询</el-button>
        <el-button type="success" @click="highlightRoute" v-if="chartType === 'relation'" :disabled="!chartData || !chartData.nodes || !chartData.edges || !selectedOrigin || !selectedDestination">高亮路线</el-button>
        <el-button type="info" @click="toggleFullscreen" v-if="chartType === 'relation'" :loading="loading">{{ isFullscreen ? '退出全屏' : '全屏展示' }}</el-button>
      </div>
    </div>

    <div class="content-section">
      <!-- 图表显示区域 -->
      <div class="chart-section">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>{{ chartTitle }}</span>
            </div>
          </template>
          
          <div v-if="chartData" class="chart-container" :style="{ height: chartHeight }">
            <!-- 矩阵图显示 -->
            <div v-if="chartType === 'matrix'" class="matrix-chart">
              <div v-if="chartData.origins && chartData.destinations && chartData.matrix" class="matrix-content">
                <div class="matrix-header">
                  <div class="matrix-corner"></div>
                  <div class="matrix-cols">
                    <div 
                      v-for="(dest, index) in chartData.destinations" 
                      :key="'dest-' + index" 
                      class="matrix-header-item"
                      :title="dest"
                    >
                      {{ dest.length > 8 ? dest.substring(0, 8) + '...' : dest }}
                    </div>
                  </div>
                </div>
                <div class="matrix-rows">
                  <div 
                    v-for="(row, rowIndex) in chartData.matrix" 
                    :key="'row-' + rowIndex"
                    class="matrix-row"
                  >
                    <div 
                      class="matrix-row-header"
                      :title="chartData.origins[rowIndex]"
                    >
                      {{ chartData.origins[rowIndex].length > 8 ? chartData.origins[rowIndex].substring(0, 8) + '...' : chartData.origins[rowIndex] }}
                    </div>
                    <div class="matrix-cells">
                      <div 
                        v-for="(cell, colIndex) in row" 
                        :key="'cell-' + colIndex"
                        class="matrix-cell"
                        :class="{ 'has-data': cell > 0 }"
                        :style="{ backgroundColor: getMatrixColor(cell, maxMatrixValue) }"
                        :title="`${chartData.origins[rowIndex]} → ${chartData.destinations[colIndex]}: ${cell}`"
                      >
                        {{ cell > 0 ? cell : '' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="no-data">
                <el-empty description="暂无矩阵图数据" />
              </div>
            </div>



            <!-- 关系图渲染区域 -->
            <div v-if="chartType === 'relation' && chartData && chartData.nodes && chartData.edges" class="chart-render-area">
              <div ref="relationChartRef" class="echarts-container" id="relation-chart"></div>
            </div>

            <!-- 关系图占位显示（当数据不完整时） -->
            <div v-if="chartType === 'relation' && chartData && !(chartType === 'relation' && chartData.nodes && chartData.edges)" class="chart-placeholder">
              <div class="placeholder-content">
                <el-icon :size="64"><Monitor /></el-icon>
                <h3>关系图</h3>
                <p v-if="!chartData.nodes">节点数据缺失</p>
                <p v-else-if="!chartData.edges">边数据缺失</p>
                <div v-if="chartType === 'relation'" class="edges-info">
                  <h4>边数: {{ chartData.edges ? chartData.edges.length : 0 }}</h4>
                </div>
              </div>
            </div>
            
            <div v-if="!chartData" class="no-data">
              <el-empty description="暂无数据，请先查询" />
            </div>
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无数据，请先查询" />
          </div>
        </el-card>
      </div>

      <!-- 数据统计信息 -->
      <div class="stats-section">
        <el-card class="stats-card">
          <template #header>
            <div class="card-header">
              <span>数据统计</span>
            </div>
          </template>
          <div v-if="chartData" class="stats-content">
            <div class="stat-item">
              <span class="stat-label">查询日期:</span>
              <span class="stat-value">{{ selectedDate || '未选择' }}</span>
            </div>
            <div class="stat-item" v-if="chartType === 'matrix'">
              <span class="stat-label">起始站点数:</span>
              <span class="stat-value">{{ chartData.origins ? chartData.origins.length : 0 }}</span>
            </div>
            <div class="stat-item" v-if="chartType === 'matrix'">
              <span class="stat-label">目的站点数:</span>
              <span class="stat-value">{{ chartData.destinations ? chartData.destinations.length : 0 }}</span>
            </div>
            <div class="stat-item" v-if="chartType !== 'matrix'">
              <span class="stat-label">节点数:</span>
              <span class="stat-value">{{ chartData.nodes ? chartData.nodes.length : 0 }}</span>
            </div>
            <div class="stat-item" v-if="chartType !== 'matrix'">
              <span class="stat-label">连接数:</span>
              <span class="stat-value">{{ chartData.links ? chartData.links.length : 0 }}</span>
            </div>
            <div class="stat-item" v-if="chartType === 'relation'">
              <span class="stat-label">边数:</span>
              <span class="stat-value">{{ chartData.edges ? chartData.edges.length : 0 }}</span>
            </div>
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无统计数据" />
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Histogram, Monitor } from '@element-plus/icons-vue'
import { getODMatrix, getODRelation } from '../../api/odchart.js' // 桑基图失败,技术力不足

// 导入ECharts（使用静态导入确保可用性）
import * as echarts from 'echarts'

const loading = ref(false)
const selectedDate = ref('2015-01-01') // 默认日期
const chartType = ref('matrix') // 默认图表类型
const chartData = ref(null)
const selectedOrigin = ref('') // 起点站
const selectedDestination = ref('') // 终点站
const isFullscreen = ref(false) // 全屏状态

// 图表实例引用
const relationChartRef = ref(null)
let relationChartInstance = null

// 计算属性
const chartTitle = computed(() => {
  switch(chartType.value) {
    case 'matrix': return 'OD矩阵图'
    case 'relation': return 'OD关系图'
    default: return 'OD图表'
  }
})

const chartHeight = computed(() => {
  if (chartType.value === 'matrix') {
    // 根据矩阵大小调整高度，但限制最大高度
    const size = chartData.value?.matrix ? Math.max(chartData.value.origins.length, chartData.value.destinations.length) : 10
    return `${Math.min(400 + size * 20, 800)}px`
  }
  return '600px' // 关系图和其他图表使用更大高度
})

const maxMatrixValue = computed(() => {
  if (!chartData.value?.matrix) return 1
  let max = 0
  for (const row of chartData.value.matrix) {
    for (const cell of row) {
      if (cell > max) max = cell
    }
  }
  return max > 0 ? max : 1
})

/**
 * 获取矩阵单元格颜色
 */
const getMatrixColor = (value, maxValue) => {
  if (value === 0) return '#f8f9fa' // 无数据时的浅灰色
  const intensity = value / maxValue
  // 使用从浅蓝到深红的渐变
  const r = Math.min(255, Math.floor(200 + 55 * (1 - intensity)))
  const g = Math.min(255, Math.floor(255 - 55 * intensity))
  const b = Math.min(255, Math.floor(255 - 155 * intensity))
  return `rgb(${r}, ${g}, ${b})`
}

/**
 * 初始化关系图
 */
const initRelationChart = async () => {
  if (!relationChartRef.value) return
  
  // 销毁之前的实例
  if (relationChartInstance) {
    relationChartInstance.dispose()
  }
  
  // 初始化图表
  relationChartInstance = echarts.init(relationChartRef.value)
  
  // 关系图配置
  const option = {
    title: {
      text: 'OD关系图',
      subtext: `数据日期: ${selectedDate.value}`,
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        if (params.dataType === 'edge') {
          return `客流关系: ${params.data.source} → ${params.data.target}<br/>客流量: ${params.data.value}人`;
        } else {
          return `站点: ${params.data.name}`;
        }
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#409EFF',
      textStyle: {
        color: '#fff',
        fontSize: 14
      }
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        symbolSize: 40, // 进一步增大节点尺寸
        roam: true,
        focusNodeAdjacency: true, // 鼠标悬停时高亮节点及相邻边
        edgeSymbol: ['none', 'arrow'], // 只在目标端显示箭头
        edgeSymbolSize: [4, 12],
        edgeLabel: {
          show: true,
          fontSize: 12,
          position: 'middle',
          formatter: '{c}', // 显示客流量值
          backgroundColor: 'rgba(255,255,255,0.8)',
          borderRadius: 3,
          padding: [2, 4]
        },
        data: chartData.value.nodes ? chartData.value.nodes.map(node => {
          // 检查是否是高亮节点
          const isHighlightedNode = (selectedOrigin.value && node.name === selectedOrigin.value) || 
                                   (selectedDestination.value && node.name === selectedDestination.value);
          
          return {
            name: node.name || node.id || '',
            symbolSize: node.symbolSize || 40, // 进一步增大节点尺寸
            label: {
              show: true,
              position: 'top',
              fontSize: 12,
              fontWeight: 'bold',
              formatter: '{b}'  // 显示节点名称
            },
            itemStyle: {
              color: isHighlightedNode ? '#FF0000' : '#409EFF', // 高亮节点为红色，否则为蓝色
              borderColor: '#fff',
              borderWidth: 3
            },
            emphasis: {
              itemStyle: {
                color: isHighlightedNode ? '#FF0000' : '#F7BA2A', // 悬停时高亮节点保持红色
                borderWidth: 4,
                borderType: 'solid'
              },
              label: {
                fontSize: 14,
                fontWeight: 'bold'
              }
            }
          }
        }) : [],
        links: chartData.value.edges ? chartData.value.edges.map((edge, index) => {
          // 检查是否是高亮边
          const isHighlightedEdge = (selectedOrigin.value && selectedDestination.value && 
                                   edge.source === selectedOrigin.value && edge.target === selectedDestination.value);
          
          return {
            source: edge.source,
            target: edge.target,
            value: edge.value,
            originalLineStyle: { // 保存原始样式用于高亮
              color: '#90CCEA',
              opacity: 0.8,
              width: Math.min(edge.value / 8 + 2, 12), // 增加基础线宽
              curveness: 0 // 直线
            },
            lineStyle: {
              color: isHighlightedEdge ? '#FF0000' : '#90CCEA', // 高亮边为红色，否则为蓝色
              opacity: isHighlightedEdge ? 1 : 0.8, // 高亮边完全不透明
              width: isHighlightedEdge ? Math.min(edge.value / 8 + 2, 12) * 2 : Math.min(edge.value / 8 + 2, 12), // 高亮边线宽加倍
              curveness: 0 // 直线
            },
            emphasis: {
              lineStyle: {
                width: isHighlightedEdge ? Math.min(edge.value / 8 + 6, 16) * 2 : Math.min(edge.value / 8 + 6, 16), // 悬停时增加线宽
                color: isHighlightedEdge ? '#FF0000' : '#F7BA2A', // 悬停时线条颜色
                shadowColor: 'rgba(0, 0, 0, 0.5)',
                shadowBlur: 10
              },
              label: {
                fontSize: 14,
                fontWeight: 'bold'
              }
            }
          }
        }) : [],
        force: {
          repulsion: 3000, // 进一步增大斥力
          edgeLength: 200, // 进一步增加边长
          gravity: 0.05, // 进一步减小重力
          layoutAnimation: true // 启用布局动画
        },
        // 设置标签显示
        label: {
          show: true,
          position: 'inside',
          fontSize: 12,
          fontWeight: 'bold',
          formatter: '{b}'
        },
        // 线条样式
        lineStyle: {
          color: '#90CCEA',
          curveness: 0 // 直线
        },
        emphasis: {
          focus: 'adjacency', // 鼠标悬停时高亮相邻节点
          lineStyle: {
            width: 5,
            color: '#F7BA2A'
          }
        }
      }
    ]
  }
  
  relationChartInstance.setOption(option)
}

/**
 * 获取OD图表数据
 */
const fetchODChartData = async () => {
  if (!selectedDate.value) {
    ElMessage.warning('请选择日期')
    return
  }

  loading.value = true
  try {
    let response
    
    switch(chartType.value) {
      case 'matrix':
        response = await getODMatrix({ date: selectedDate.value })
        break
      case 'relation':
        response = await getODRelation({ date: selectedDate.value })
        break
      default:
        response = await getODMatrix({ date: selectedDate.value })
    }

    if (response.success) {
      chartData.value = response.data || null
      ElMessage.success('数据获取成功')
      
      // 如果是关系图，初始化图表
      if (chartType.value === 'relation' && chartData.value && chartData.value.nodes && chartData.value.edges) {
        await nextTick()
        initRelationChart()
      }
    } else {
      console.error(`获取${chartTitle.value}数据失败:`, response.message)
      ElMessage.error(response.message || `获取${chartTitle.value}数据失败`)
      chartData.value = null
    }
  } catch (error) {
    console.error(`获取${chartTitle.value}数据失败:`, error)
    ElMessage.error(`获取${chartTitle.value}数据失败`)
    chartData.value = null
  } finally {
    loading.value = false
  }
}

/**
 * 高亮指定路线
 */
const highlightRoute = async () => {
  if (!selectedOrigin.value || !selectedDestination.value) {
    ElMessage.warning('请选择起点站和终点站')
    return
  }
  
  if (!relationChartInstance) {
    console.error('关系图实例未初始化')
    return
  }
  
  // 重新初始化图表以应用高亮状态
  await nextTick()
  initRelationChart()
  
  ElMessage.success(`已高亮显示从 ${selectedOrigin.value} 到 ${selectedDestination.value} 的路线`);
}

// 页面加载时获取默认数据
fetchODChartData()

// 组件卸载时清理图表实例
onUnmounted(() => {
  if (relationChartInstance) {
    relationChartInstance.dispose()
  }
  // 移除resize事件监听器
  window.removeEventListener('resize', () => {})
})

// 监听图表类型变化，重新渲染图表
const unwatchChartType = () => {}

/**
 * 切换全屏模式
 */
const toggleFullscreen = async () => {
  if (!relationChartRef.value) {
    ElMessage.error('关系图容器不存在')
    return
  }
  
  try {
    if (!isFullscreen.value) {
      // 进入全屏 - 全屏整个图表卡片区域
      const chartCard = relationChartRef.value.closest('.chart-card') || relationChartRef.value.parentElement;
      if (chartCard) {
        if (chartCard.requestFullscreen) {
          await chartCard.requestFullscreen()
        } else if (chartCard.webkitRequestFullscreen) { // Safari
          await chartCard.webkitRequestFullscreen()
        } else if (chartCard.msRequestFullscreen) { // IE11
          await chartCard.msRequestFullscreen()
        }
        isFullscreen.value = true
        // 设置全屏时的背景色
        document.body.style.backgroundColor = '#fff'
        ElMessage.success('已进入全屏模式')
      } else {
        // 如果找不到父元素，则全屏图表容器本身
        if (relationChartRef.value.requestFullscreen) {
          await relationChartRef.value.requestFullscreen()
        } else if (relationChartRef.value.webkitRequestFullscreen) { // Safari
          await relationChartRef.value.webkitRequestFullscreen()
        } else if (relationChartRef.value.msRequestFullscreen) { // IE11
          await relationChartRef.value.msRequestFullscreen()
        }
        isFullscreen.value = true
        // 设置全屏时的背景色
        document.body.style.backgroundColor = '#fff'
        ElMessage.success('已进入全屏模式')
      }
    } else {
      // 退出全屏
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if (document.webkitExitFullscreen) { // Safari
        await document.webkitExitFullscreen()
      } else if (document.msExitFullscreen) { // IE11
        await document.msExitFullscreen()
      }
      isFullscreen.value = false
      // 恢复原来的背景色
      document.body.style.backgroundColor = ''
      ElMessage.success('已退出全屏模式')
    }
    
    // 全屏状态变化后，调整图表大小
    setTimeout(() => {
      if (relationChartInstance) {
        relationChartInstance.resize();
        
        // 如果是关系图，重新初始化以确保正确显示
        if (chartType.value === 'relation' && chartData.value && chartData.value.nodes && chartData.value.edges) {
          initRelationChart();
        }
      }
    }, 300);
  } catch (error) {
    console.error('全屏操作失败:', error)
    ElMessage.error('全屏操作失败')
  }
}

// 监听全屏变化事件
const handleFullscreenChange = () => {
  const wasFullscreen = isFullscreen.value;
  isFullscreen.value = !!(document.fullscreenElement || 
                          document.webkitFullscreenElement || 
                          document.msFullscreenElement)
  
  // 设置全屏时的背景色
  if (document.fullscreenElement) {
    document.body.style.backgroundColor = '#fff'
  } else {
    // 恢复原来的背景色
    document.body.style.backgroundColor = ''
  }
  
  // 如果全屏状态发生变化，且当前是关系图模式，则调整图表大小
  if (relationChartInstance && chartType.value === 'relation') {
    setTimeout(() => {
      relationChartInstance.resize();
      
      // 如果是关系图，重新初始化以确保正确显示
      if (chartData.value && chartData.value.nodes && chartData.value.edges) {
        initRelationChart();
      }
    }, 300); // 延迟执行，确保DOM已更新
  }
}

// 组件挂载时添加事件监听
onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('msfullscreenchange', handleFullscreenChange)
})

// 组件卸载时移除事件监听
onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('msfullscreenchange', handleFullscreenChange)
  
  if (relationChartInstance) {
    relationChartInstance.dispose()
  }
  // 移除resize事件监听器
  window.removeEventListener('resize', () => {})
})


</script>

<style scoped>
.od-chart {
  margin-top: 2rem;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.header-section h3 {
  display: flex;
  align-items: center;
  color: #1890ff;
  font-weight: 600;
  font-size: 1.2rem;
}

.header-section h3 .el-icon {
  margin-right: 0.5rem;
}

.controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.station-select {
  width: 150px;
}

.date-picker {
  width: 200px;
}

.chart-type-select {
  width: 120px;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.chart-section {
  width: 100%;
}

.chart-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stats-section {
  width: 100%;
}

.stats-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1890ff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1890ff;
}

.chart-container {
  overflow: auto;
  min-height: 300px;
}

/* 矩阵图样式 */
.matrix-content {
  min-width: max-content;
}

.matrix-header {
  display: flex;
}

.matrix-corner {
  width: 100px;
  height: 40px;
  border: 1px solid #dcdfe6;
  background-color: #f5f7fa;
}

.matrix-cols {
  display: flex;
}

.matrix-header-item {
  min-width: 80px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dcdfe6;
  background-color: #f5f7fa;
  font-size: 12px;
  text-align: center;
  word-wrap: break-word;
}

.matrix-rows {
  display: flex;
  flex-direction: column;
}

.matrix-row {
  display: flex;
}

.matrix-row-header {
  width: 100px;
  min-height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dcdfe6;
  background-color: #f5f7fa;
  font-size: 12px;
  text-align: center;
  word-wrap: break-word;
}

.matrix-cells {
  display: flex;
}

.matrix-cell {
  min-width: 80px;
  min-height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ebeef5;
  font-size: 12px;
  color: #333;
  transition: all 0.3s;
}

.matrix-cell.has-data {
  border: 1px solid #dcdfe6;
  font-weight: bold;
  color: #111;
}

.matrix-cell:hover {
  transform: scale(1.05);
  z-index: 1;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.2);
}

/* 图表占位符样式 */
.chart-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 400px;
}

.placeholder-content {
  text-align: center;
  color: #666;
}

.placeholder-content .el-icon {
  color: #c0c4cc;
  margin-bottom: 1rem;
}

.placeholder-content h3 {
  margin: 0.5rem 0;
  color: #333;
}

.placeholder-content p {
  margin-bottom: 1rem;
  color: #999;
}

.data-preview {
  text-align: left;
  margin-top: 1rem;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.data-preview h4 {
  margin: 0.5rem 0;
  font-size: 1rem;
  color: #333;
}

.edges-info h4 {
  color: #66b1ff;
}

/* 图表渲染区域样式 */
.chart-render-area {
  height: 600px;
  width: 100%;
}

/* 全屏模式样式 */
.chart-card:-webkit-full-screen {
  height: 100vh !important;
  width: 100vw !important;
  max-height: 100vh;
  max-width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  background-color: #fff;
  padding: 0;
  margin: 0 !important;
  overflow: hidden;
}

.chart-card:fullscreen {
  height: 100vh !important;
  width: 100vw !important;
  max-height: 100vh;
  max-width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  background-color: #fff;
  padding: 0;
  margin: 0 !important;
  overflow: hidden;
}

/* 兼容IE/Edge */
.chart-card:-ms-fullscreen {
  height: 100vh !important;
  width: 100vw !important;
  max-height: 100vh;
  max-width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  background-color: #fff;
  padding: 0;
  margin: 0 !important;
  overflow: hidden;
}

/* 全屏模式下图表容器样式 */
.chart-card:-webkit-full-screen .chart-render-area,
.chart-card:fullscreen .chart-render-area,
.chart-card:-ms-fullscreen .chart-render-area {
  height: 100vh !important; /* 使用100vh而不是calc，确保占满全屏 */
  width: 100% !important;
  min-height: auto;
}

/* 全屏模式下ECharts容器样式 */
.chart-card:-webkit-full-screen .echarts-container,
.chart-card:fullscreen .echarts-container,
.chart-card:-ms-fullscreen .echarts-container {
  height: 100vh !important;
  width: 100% !important;
}

/* 全屏模式下图表容器整体样式 */
.chart-card:-webkit-full-screen .chart-container,
.chart-card:fullscreen .chart-container,
.chart-card:-ms-fullscreen .chart-container {
  height: 100vh !important; /* 使用100vh确保占满全屏 */
  width: 100% !important;
  min-height: auto;
  position: relative;
}

/* 全屏模式下关系图渲染区域样式 */
.chart-card:-webkit-full-screen .chart-render-area,
.chart-card:fullscreen .chart-render-area,
.chart-card:-ms-fullscreen .chart-render-area {
  height: 100vh !important; /* 使用100vh确保占满全屏 */
  width: 100% !important;
  position: relative;
  background-color: #fff;
  z-index: 10000;
}

.echarts-container {
  width: 100%;
  height: 100%;
}

.stats-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.stat-label {
  font-weight: 600;
  color: #666;
}

.stat-value {
  color: #333;
  font-weight: 500;
}

.no-data {
  text-align: center;
  padding: 2rem;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .controls {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .date-picker, .chart-type-select {
    width: 100% !important;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .matrix-header-item, .matrix-row-header, .matrix-cell {
    min-width: 60px;
    font-size: 10px;
  }
  
  .matrix-header-item, .matrix-row-header {
    width: 80px;
  }
  
  .chart-render-area {
    height: 400px;
  }
}
</style>
