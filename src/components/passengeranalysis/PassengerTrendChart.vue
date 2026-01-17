<template>
  <div class="chart-container">
    <div class="chart-header">
      <div class="chart-controls">
        <el-select v-model="selectedChartType" placeholder="选择图表类型" class="chart-type-select">
          <el-option label="折线图" value="line" />
          <el-option label="柱状图" value="bar" />
          <el-option label="饼图" value="pie" />
          <el-option label="面积图" value="area" />
        </el-select>
      </div>
    </div>
    <div v-if="currentTab === tabName" ref="chartContainer" class="chart-elem" style="width: 100%; height: 400px;"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import { ElSelect, ElOption } from 'element-plus'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  currentTab: {
    type: String,
    required: true
  },
  tabName: {
    type: String,
    required: true
  }
})

const chartContainer = ref(null)
let chartInstance = null
const selectedChartType = ref('line') // 默认为折线图

// 清除图表实例
const clearChart = () => {
  if (chartInstance) {
    if (chartInstance.handleResize) {
      window.removeEventListener('resize', chartInstance.handleResize)
    }
    echarts.dispose(chartInstance)
    chartInstance = null
  }
}

// 渲染图表
const renderChart = async () => {
  // 等待DOM完全更新
  await nextTick()

  // 获取图表容器
  const chartElement = chartContainer.value
  
  if (!chartElement) {
    console.log('Chart element not found for tab:', props.tabName)
    return
  }

  // 销毁之前的图表实例（如果存在）
  clearChart()

  // 检查是否有数据
  if (!props.data || props.data.length === 0) {
    console.log('No data to render for tab:', props.tabName)
    // 初始化图表实例
    chartInstance = echarts.init(chartElement)
    // 显示无数据提示
    chartInstance.setOption({
      title: {
        text: '暂无数据',
        subtext: '请先查询数据',
        left: 'center',
        top: 'center'
      }
    })
    return
  }

  // 准备图表数据
  const dates = props.data.map(item => {
    // 根据时间粒度选择合适的日期显示
    if (props.tabName === 'daily') {
      return item.beginDate
    } else if (props.tabName === 'weekly') {
      return `${item.beginDate} ~ ${item.endDate}`
    } else { // monthly
      return `${item.beginDate.substring(0, 7)}` // 显示年月
    }
  })
  
  // 为每个数据点准备详细信息
  const detailedData = props.data.map(item => ({
    value: item.passengerFlow,
    itemData: item // 保存完整数据对象用于tooltip显示
  }))

  // 根据时间粒度设置标题
  const periodText = props.tabName === 'daily' ? '日' : props.tabName === 'weekly' ? '周' : '月'

  // 初始化图表实例
  chartInstance = echarts.init(chartElement)

  // 根据选择的图表类型配置选项
  let option = {}
  
  switch(selectedChartType.value) {
    case 'line':
      option = getLineChartOption(dates, detailedData, periodText)
      break
    case 'bar':
      option = getBarChartOption(dates, detailedData, periodText)
      break
    case 'pie':
      option = getPieChartOption(dates, detailedData, periodText)
      break
    case 'area':
      option = getAreaChartOption(dates, detailedData, periodText)
      break
    default:
      option = getLineChartOption(dates, detailedData, periodText)
  }

  // 设置图表配置
  chartInstance.setOption(option)

  // 立即调整大小
  chartInstance.resize()

  // 监听窗口大小变化，自适应图表大小
  const handleResize = () => {
    if (chartInstance) {
      chartInstance.resize()
    }
  }

  window.addEventListener('resize', handleResize)

  // 为当前实例添加resize处理函数的引用，以便后续清理
  chartInstance.handleResize = handleResize
}

// 折线图配置
const getLineChartOption = (dates, detailedData, periodText) => {
  return {
    title: {
      text: `${periodText}客流趋势分析 - 折线图`,
      subtext: `根据时间范围展示${periodText}客流变化趋势`,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#1890ff',
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 12
      },
      formatter: function(params) {
        if (params && params.length > 0) {
          const param = params[0]; // 取第一个系列的数据
          const dataIndex = param.dataIndex; // 获取数据索引
          const item = props.data[dataIndex]; // 获取原始数据项
          
          if (!item) return param.name; // 如果找不到数据项，返回名称
          
          let result = `<div style="font-weight: bold;">${param.name}</div>`;
          result += `<div style="margin-top: 5px;">客流: ${param.value.toLocaleString()}</div>`;
          
          // 根据数据项的字段显示更多详细信息
          if (item.periodType) {
            result += `<div>统计周期: ${item.periodType === 'daily' ? '日统计' : item.periodType === 'weekly' ? '周统计' : '月统计'}</div>`;
          }
          
          if (item.comparisonRate !== undefined) {
            result += `<div>环比增长率: ${item.comparisonRate}%</div>`;
          }
          
          if (item.yearOnYearRate !== undefined) {
            result += `<div>同比增长率: ${item.yearOnYearRate}%</div>`;
          }
          
          if (item.isHoliday !== undefined) {
            result += `<div>是否节假日: ${item.isHoliday === 1 ? '是' : '否'}</div>`;
          }
          
          if (item.endDate && props.tabName !== 'daily') {
            result += `<div>结束日期: ${item.endDate}</div>`;
          }
          
          return result;
        }
        return '';
      }
    },
    legend: {
      data: ['客流量'],
      top: 30
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      axisTick: {
        alignWithLabel: true
      },
      axisLabel: {
        interval: 0, // 显示所有标签
        rotate: 45,  // 旋转标签以防重叠
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '客流量',
        type: 'line',
        data: detailedData, // 使用包含详细信息的数据
        smooth: true,
        lineStyle: {
          color: '#1890ff',
          width: 2
        },
        itemStyle: {
          color: '#58b3ff',
          emphasis: {
            color: '#0050b3',
            borderColor: '#fff',
            borderWidth: 2
          }
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: 'rgba(24, 144, 255, 0.2)'
              },
              {
                offset: 1,
                color: 'rgba(24, 144, 255, 0.05)'
              }
            ]
          },
          opacity: 0.1
        },
        emphasis: {
          itemStyle: {
            color: '#0050b3'
          }
        },
        // 开启数据标签显示
        label: {
          show: false, // 默认不显示，避免图表过于拥挤
          position: 'top',
          formatter: '{c}',
          fontSize: 10
        }
      }
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '20%',
      containLabel: true
    }
  }
}

// 柱状图配置
const getBarChartOption = (dates, detailedData, periodText) => {
  return {
    title: {
      text: `${periodText}客流趋势分析 - 柱状图`,
      subtext: `根据时间范围展示${periodText}客流变化趋势`,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#52c41a',
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 12
      },
      formatter: function(params) {
        if (params && params.length > 0) {
          const param = params[0]; // 取第一个系列的数据
          const dataIndex = param.dataIndex; // 获取数据索引
          const item = props.data[dataIndex]; // 获取原始数据项
          
          if (!item) return param.name; // 如果找不到数据项，返回名称
          
          let result = `<div style="font-weight: bold;">${param.name}</div>`;
          result += `<div style="margin-top: 5px;">客流: ${param.value.toLocaleString()}</div>`;
          
          // 根据数据项的字段显示更多详细信息
          if (item.periodType) {
            result += `<div>统计周期: ${item.periodType === 'daily' ? '日统计' : item.periodType === 'weekly' ? '周统计' : '月统计'}</div>`;
          }
          
          if (item.comparisonRate !== undefined) {
            result += `<div>环比增长率: ${item.comparisonRate}%</div>`;
          }
          
          if (item.yearOnYearRate !== undefined) {
            result += `<div>同比增长率: ${item.yearOnYearRate}%</div>`;
          }
          
          if (item.isHoliday !== undefined) {
            result += `<div>是否节假日: ${item.isHoliday === 1 ? '是' : '否'}</div>`;
          }
          
          if (item.endDate && props.tabName !== 'daily') {
            result += `<div>结束日期: ${item.endDate}</div>`;
          }
          
          return result;
        }
        return '';
      }
    },
    legend: {
      data: ['客流量'],
      top: 30
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisTick: {
        alignWithLabel: true
      },
      axisLabel: {
        interval: 0, // 显示所有标签
        rotate: 45,  // 旋转标签以防重叠
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '客流量',
        type: 'bar',
        data: detailedData.map(item => item.value),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#1890ff' },
            { offset: 1, color: '#188df0' }
          ]),
          borderRadius: [2, 2, 0, 0] // 设置柱子顶部圆角
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#2378f7' },
              { offset: 0.7, color: '#2378f7' },
              { offset: 1, color: '#83bff6' }
            ])
          }
        }
      }
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '20%',
      containLabel: true
    }
  }
}

// 饼图配置
const getPieChartOption = (dates, detailedData, periodText) => {
  // 取前10个数据点以避免饼图过于复杂
  const pieData = detailedData.slice(0, 10).map((item, index) => ({
    value: item.value,
    name: dates[index],
    itemData: item.itemData
  }))
  
  // 如果数据超过10个，将剩余数据合并为"其他"
  if (detailedData.length > 10) {
    const otherValue = detailedData.slice(10).reduce((sum, item) => sum + item.value, 0)
    pieData.push({
      value: otherValue,
      name: '其他',
      itemData: null
    })
  }

  return {
    title: {
      text: `${periodText}客流分布分析 - 饼图`,
      subtext: `展示${periodText}客流在不同时间段的占比`,
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#faad14',
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 12
      },
      formatter: function(params) {
        const item = params.data.itemData;
        let result = `<div style="font-weight: bold;">${params.name}</div>`;
        result += `<div style="margin-top: 5px;">客流: ${params.value.toLocaleString()}</div>`;
        result += `<div>占比: ${(params.percent || 0).toFixed(2)}%</div>`;
        
        if (item) {
          // 根据数据项的字段显示更多详细信息
          if (item.periodType) {
            result += `<div>统计周期: ${item.periodType === 'daily' ? '日统计' : item.periodType === 'weekly' ? '周统计' : '月统计'}</div>`;
          }
          
          if (item.comparisonRate !== undefined) {
            result += `<div>环比增长率: ${item.comparisonRate}%</div>`;
          }
          
          if (item.yearOnYearRate !== undefined) {
            result += `<div>同比增长率: ${item.yearOnYearRate}%</div>`;
          }
          
          if (item.isHoliday !== undefined) {
            result += `<div>是否节假日: ${item.isHoliday === 1 ? '是' : '否'}</div>`;
          }
        }
        
        return result;
      }
    },
    legend: {
      type: 'scroll',
      orient: 'vertical',
      right: 10,
      top: 20,
      bottom: 20,
      formatter: function(name) {
        // 获取对应数据项的值
        const dataItem = pieData.find(item => item.name === name);
        if (dataItem) {
          return `${name}: ${dataItem.value}`;
        }
        return name;
      }
    },
    series: [
      {
        name: '客流量',
        type: 'pie',
        radius: '60%',
        center: ['40%', '50%'],
        data: pieData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {d}%'  // 显示名称和百分比
        }
      }
    ]
  }
}

// 面积图配置
const getAreaChartOption = (dates, detailedData, periodText) => {
  return {
    title: {
      text: `${periodText}客流趋势分析 - 面积图`,
      subtext: `根据时间范围展示${periodText}客流变化趋势`,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#722ed1',
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 12
      },
      formatter: function(params) {
        if (params && params.length > 0) {
          const param = params[0]; // 取第一个系列的数据
          const dataIndex = param.dataIndex; // 获取数据索引
          const item = props.data[dataIndex]; // 获取原始数据项
          
          if (!item) return param.name; // 如果找不到数据项，返回名称
          
          let result = `<div style="font-weight: bold;">${param.name}</div>`;
          result += `<div style="margin-top: 5px;">客流: ${param.value.toLocaleString()}</div>`;
          
          // 根据数据项的字段显示更多详细信息
          if (item.periodType) {
            result += `<div>统计周期: ${item.periodType === 'daily' ? '日统计' : item.periodType === 'weekly' ? '周统计' : '月统计'}</div>`;
          }
          
          if (item.comparisonRate !== undefined) {
            result += `<div>环比增长率: ${item.comparisonRate}%</div>`;
          }
          
          if (item.yearOnYearRate !== undefined) {
            result += `<div>同比增长率: ${item.yearOnYearRate}%</div>`;
          }
          
          if (item.isHoliday !== undefined) {
            result += `<div>是否节假日: ${item.isHoliday === 1 ? '是' : '否'}</div>`;
          }
          
          if (item.endDate && props.tabName !== 'daily') {
            result += `<div>结束日期: ${item.endDate}</div>`;
          }
          
          return result;
        }
        return '';
      }
    },
    legend: {
      data: ['客流量'],
      top: 30
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      axisTick: {
        alignWithLabel: true
      },
      axisLabel: {
        interval: 0, // 显示所有标签
        rotate: 45,  // 旋转标签以防重叠
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '客流量',
        type: 'line',
        data: detailedData.map(item => item.value),
        smooth: true,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: 'rgba(114, 46, 209, 0.3)'
              },
              {
                offset: 1,
                color: 'rgba(114, 46, 209, 0.05)'
              }
            ]
          },
          opacity: 0.4
        },
        lineStyle: {
          color: '#722ed1',
          width: 2
        },
        itemStyle: {
          color: '#945eb8',
          emphasis: {
            color: '#5a2a9c',
            borderColor: '#fff',
            borderWidth: 2
          }
        },
        emphasis: {
          itemStyle: {
            color: '#5a2a9c'
          }
        },
        // 开启数据标签显示
        label: {
          show: false, // 默认不显示，避免图表过于拥挤
          position: 'top',
          formatter: '{c}',
          fontSize: 10
        }
      }
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '20%',
      containLabel: true
    }
  }
}

// 监听数据变化
watch(() => props.data, async () => {
  if (props.currentTab === props.tabName && props.data.length > 0) {
    await renderChart()
  }
}, { deep: true })

// 监听标签页变化
watch(() => props.currentTab, async (newTab) => {
  if (newTab === props.tabName && props.data.length > 0) {
    await renderChart()
  } else if (newTab !== props.tabName && chartInstance) {
    clearChart()
  }
})

// 监听图表类型变化
watch(() => selectedChartType.value, async () => {
  if (props.currentTab === props.tabName && props.data.length > 0) {
    await renderChart()
  }
})

// 组件挂载后初始化
onMounted(async () => {
  if (props.currentTab === props.tabName && props.data.length > 0) {
    await renderChart()
  }
})

// 组件卸载时清理图表实例
onUnmounted(() => {
  clearChart()
})
</script>

<style scoped>
.chart-container {
  height: 100%;
  width: 100%;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.chart-controls {
  display: flex;
  gap: 1rem;
}

.chart-type-select {
  width: 120px;
}
</style>