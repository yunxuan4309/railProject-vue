<template>
  <div class="station-evaluation-combined">
    <!-- 繁忙指数Top20表格 -->
    <div class="busyness-section">
      <div class="section-header">
        <h3>繁忙指数Top20</h3>
      </div>
      
      <el-card class="busyness-card">
        <template #header>
          <div class="chart-header">
            <el-icon><TrendCharts /></el-icon>
            <span>站点繁忙指数统计</span>
          </div>
        </template>
        <div class="busyness-content">
          <el-table 
            :data="top20Stations" 
            style="width: 100%" 
            :default-sort="{ prop: 'rank', order: 'ascending' }"
            v-loading="loading"
          >
            <el-table-column prop="rank" label="排名" width="80" sortable>
              <template #default="{ row }">
                <span :class="getRankClass(row.rank)">{{ row.rank }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="siteName" label="站点名称" sortable></el-table-column>
            <el-table-column prop="departureCount" label="发送量" sortable></el-table-column>
            <el-table-column prop="arrivalCount" label="到达量" sortable></el-table-column>
            <el-table-column prop="busyIndex" label="繁忙指数" sortable :formatter="formatBusyIndex"></el-table-column>
            <el-table-column label="容量匹配度" width="150">
              <template #default="{ row }">
                <div 
                  class="capacity-matching-cell"
                  @mouseenter="showCapacityDetails(row)"
                  @mouseleave="hideCapacityDetails"
                >
                  <el-tag 
                    :type="getCapacityMatchingType(row.capacityMatching?.matchingStatus)" 
                    size="small"
                    v-if="row.capacityMatching"
                  >
                    {{ getCapacityMatchingText(row.capacityMatching?.matchingStatus) }}
                  </el-tag>
                  <el-tag type="info" size="small" v-else-if="row.loadingCapacity">
                    加载中...
                  </el-tag>
                  <el-tag type="info" size="small" v-else>
                    暂无
                  </el-tag>
                  
                  <!-- 悬浮提示框 -->
                  <el-popover
                    v-if="row.capacityMatching && row.peakHourData"
                    :visible="row.showDetails"
                    placement="top"
                    :width="400"
                    trigger="manual"
                  >
                    <template #reference>
                      <div></div>
                    </template>
                    <div class="capacity-details">
                      <h4>容量匹配详情</h4>
                      <p><strong>站点名称:</strong> {{ row.siteName }}</p>
                      <p><strong>高峰时段:</strong> {{ row.peakHourData.startTime }} - {{ row.peakHourData.endTime }}</p>
                      <p><strong>高峰客流量:</strong> {{ row.peakHourData.passengerCount }}</p>
                      <p><strong>匹配百分比:</strong> {{ (row.capacityMatching.matchingPercentage).toFixed(2) }}%</p>
                      <p><strong>匹配等级:</strong> 
                        <el-tag :type="getCapacityMatchingType(row.capacityMatching.matchingStatus)" size="small">
                          {{ getCapacityMatchingText(row.capacityMatching.matchingStatus) }}
                        </el-tag>
                      </p>
                    </div>
                  </el-popover>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="stationRole" label="站点角色" width="120">
              <template #default="{ row }">
                <el-tag 
                  :type="getStationRoleType(row.stationRole)" 
                  size="small"
                  v-if="row.stationRole"
                >
                  {{ getStationRoleText(row.stationRole) }}
                </el-tag>
                <el-tag type="info" size="small" v-else-if="row.loadingRole">
                  加载中...
                </el-tag>
                <el-tag type="info" size="small" v-else>
                  暂无
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="date-range-selector">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              @change="handleDateChange"
            />
            <el-button type="primary" :loading="loading" @click="fetchTop20Stations">查询</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 容量匹配度分析 -->
    <div class="capacity-section">
      <div class="section-header">
        <h3>容量匹配度</h3>
        <div class="capacity-controls">
          <el-button type="warning" @click="viewCapacityReport">预警报告</el-button>
        </div>
      </div>
      
      <el-card class="capacity-card">
        <template #header>
          <div class="chart-header">
            <el-icon><Histogram /></el-icon>
            <span>容量匹配度分析</span>
          </div>
        </template>
        <div class="capacity-content">
          <!-- 综合匹配度显示 -->
          <div class="overall-metric">
            <div class="metric-title">综合匹配度</div>
            <div class="metric-value">{{ overallMatch }}%</div>
            <el-progress :percentage="overallMatch" :color="getCapacityColor(overallMatch)" :show-text="false" class="metric-progress" />
            <div class="metric-info">基于 {{ calculatedSitesCount }} 个繁忙站点的容量匹配度平均值</div>
          </div>
          
          <!-- 红灯站点警告区域 -->
          <div class="red-light-warning" v-if="redLightStations && redLightStations.length > 0">
            <el-alert
              title="红灯站点警告"
              type="error"
              description="以下站点容量匹配度过低，建议调整站点等级以提高容量"
              :closable="false"
              show-icon
            >
              <div class="red-light-stations-list">
                <el-table :data="redLightStations" style="width: 100%; margin-top: 10px;">
                  <el-table-column prop="siteId" label="站点ID" width="100"></el-table-column>
                  <el-table-column prop="siteName" label="站点名称"></el-table-column>
                  <el-table-column prop="busyIndex" label="繁忙指数" :formatter="formatBusyIndex"></el-table-column>
                  <el-table-column label="匹配百分比">
                    <template #default="{ row }">
                      {{ formatPercentage(row) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="150">
                    <template #default="{ row }">
                      <el-button 
                        size="small" 
                        type="primary" 
                        @click="adjustStationGrade(row)"
                      >
                        调整站点等级
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-alert>
          </div>
          
          <div class="capacity-analysis">
            <h4>容量分析报告</h4>
            <p>{{ capacityAnalysis }}</p>
            <el-button type="primary" @click="viewCapacityReport">查看详细报告</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { TrendCharts, Histogram } from '@element-plus/icons-vue'
import { getTop20BusyStations } from '@/api/busystatistics.js'
import { getTopPeakHourByStation } from '@/api/peakhour.js'
import { calculateCapacityMatchingBySite } from '@/api/capacitymatching.js'
import { classifyStationRole } from '@/api/stationrole.js'
import { updateStation } from '@/api/stations.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed } from 'vue'

// 定义响应式数据
const top20Stations = ref([])
const loading = ref(false)
const dateRange = ref([])
const hoveredRow = ref(null)

// 容量匹配度相关数据
const capacityAnalysis = computed(() => {
  const totalStations = top20Stations.value.length
  const redLightCount = redLightStations.value.length
  const yellowLightCount = top20Stations.value.filter(station => 
    station.capacityMatching && 
    (station.capacityMatching.matchingStatus?.toUpperCase() === 'YELLOW' || 
     station.capacityMatching.matchingStatus?.toUpperCase() === 'YELLOW_LIGHT' ||
     station.capacityMatching.matchingStatus?.toUpperCase() === '黄灯')
  ).length
  const avgMatch = overallMatch.value
  const calculatedCount = calculatedSitesCount.value
  
  if (totalStations === 0) {
    return '暂无数据，请先加载站点信息。'
  }
  
  let analysis = `当前系统共有 ${totalStations} 个站点参与评估，其中 ${calculatedCount} 个站点用于综合匹配度计算。`
  analysis += `当前红灯站点 ${redLightCount} 个，黄灯站点 ${yellowLightCount} 个，整体综合匹配度为 ${avgMatch}%。`
  
  // 根据综合匹配度水平生成不同分析
  if (avgMatch < 60) {
    analysis += `系统存在严重容量不足风险，需紧急处理。`
  } else if (avgMatch < 75) {
    analysis += `系统容量匹配度偏低，建议增加运力或调整站点等级。`
  } else if (avgMatch < 90) {
    analysis += `系统容量匹配度基本满足需求，但需关注红灯站点。`
  } else {
    analysis += `系统容量匹配度良好，运行状况优秀。`
  }
  
  if (redLightCount > 0) {
    analysis += `目前有 ${redLightCount} 个红灯站点需要重点关注和调整。`
  }
  
  if (yellowLightCount > 0) {
    analysis += `同时有 ${yellowLightCount} 个黄灯站点需加强监控。`
  }
  
  return analysis
})

// 获取日期范围的默认值（2015-01-01至2015-01-02）
const getDefaultDateRange = () => {
  return ['2015-01-01', '2015-01-02']
}

// 设置默认日期范围
dateRange.value = getDefaultDateRange()

// 获取排名样式
const getRankClass = (rank) => {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return ''
}

// 根据匹配状态获取标签类型
const getCapacityMatchingType = (status) => {
  if (!status) return 'info'
  switch (status.toUpperCase()) {
    case 'GREEN': 
    case 'GREEN_LIGHT': 
    case '绿灯': 
      return 'success'
    case 'YELLOW': 
    case 'YELLOW_LIGHT': 
    case '黄灯': 
      return 'warning'
    case 'RED': 
    case 'RED_LIGHT': 
    case '红灯': 
      return 'danger'
    default: return 'info'
  }
}

// 根据匹配状态获取显示文本
const getCapacityMatchingText = (status) => {
  if (!status) return '未知'
  switch (status.toUpperCase()) {
    case 'GREEN': 
    case 'GREEN_LIGHT': 
    case '绿灯': 
      return '绿灯'
    case 'YELLOW': 
    case 'YELLOW_LIGHT': 
    case '黄灯': 
      return '黄灯'
    case 'RED': 
    case 'RED_LIGHT': 
    case '红灯': 
      return '红灯'
    default: return status
  }
}

// 根据站点角色获取标签类型
const getStationRoleType = (role) => {
  if (!role) return 'info'
  switch (role.toUpperCase()) {
    case 'DEPARTURE_STATION': 
      return 'primary'
    case 'ARRIVAL_STATION': 
      return 'success'
    case 'TRANSFER_STATION': 
      return 'warning'
    case 'PASS_THROUGH_STATION': 
      return 'info'
    default: return 'info'
  }
}

// 根据站点角色获取显示文本
const getStationRoleText = (role) => {
  if (!role) return '未知'
  switch (role.toUpperCase()) {
    case 'DEPARTURE_STATION': 
      return '始发站'
    case 'ARRIVAL_STATION': 
      return '终到站'
    case 'TRANSFER_STATION': 
      return '中转站'
    case 'PASS_THROUGH_STATION': 
      return '通过站'
    default: return role
  }
}

// 格式化繁忙指数显示
const formatBusyIndex = (row, column, cellValue) => {
  if (typeof cellValue === 'number') {
    return cellValue.toFixed(2)
  }
  return cellValue
}

// 显示容量详情
const showCapacityDetails = async (row) => {
  // 如果已经获取过数据，则直接显示
  if (row.capacityMatching && row.peakHourData) {
    // 设置当前行显示详情
    top20Stations.value = top20Stations.value.map(item => ({
      ...item,
      showDetails: item.siteId === row.siteId
    }))
    return
  }

  // 设置加载状态
  row.loadingDetails = true
  
  try {
    // 获取站点高峰时段数据
    const peakHourParams = {
      stationId: row.siteId,
      date: dateRange.value[0] // 使用开始日期作为高峰时段查询日期
    }
    const peakHourResponse = await getTopPeakHourByStation(peakHourParams)
    
    if (peakHourResponse.success && peakHourResponse.data) {
      // 保存高峰时段数据
      row.peakHourData = peakHourResponse.data
      
      // 检查是否有 passengerCount 数据
      const passengerCount = peakHourResponse.data.passengerCount
      
      // 只有当 passengerCount 存在且为有效数值时才继续
      if (passengerCount !== undefined && passengerCount !== null && !isNaN(passengerCount)) {
        // 获取容量匹配度数据
        const capacityParams = {
          siteId: row.siteId,
          peakPassengerFlow: passengerCount
        }
        const capacityResponse = await calculateCapacityMatchingBySite(capacityParams)
        
        if (capacityResponse.success) {
          // 保存容量匹配度数据
          row.capacityMatching = capacityResponse.data
        } else {
          console.error('获取容量匹配度数据失败:', capacityResponse.message)
        }
      } else {
        console.warn('高峰时段数据中缺少有效的 passengerCount:', peakHourResponse.data)
        // 如果没有有效的 passengerCount，仍然可以尝试使用其他数据或标记为无法计算
      }
    } else {
      console.error('获取高峰时段数据失败:', peakHourResponse.message || '未知错误')
    }
  } catch (error) {
    console.error('获取容量匹配度相关数据异常:', error)
  } finally {
    row.loadingDetails = false
    
    // 设置当前行显示详情
    top20Stations.value = top20Stations.value.map(item => ({
      ...item,
      showDetails: item.siteId === row.siteId
    }))
  }
}

// 隐藏容量详情
const hideCapacityDetails = () => {
  top20Stations.value = top20Stations.value.map(item => ({
    ...item,
    showDetails: false
  }))
}

// 获取单个站点的容量匹配度数据
const fetchCapacityMatchingForStation = async (station) => {
  try {
    // 获取站点高峰时段数据
    const peakHourParams = {
      stationId: station.siteId,
      date: dateRange.value[0] // 使用开始日期作为高峰时段查询日期
    }
    const peakHourResponse = await getTopPeakHourByStation(peakHourParams)
    
    if (peakHourResponse.success && peakHourResponse.data) {
      // 保存高峰时段数据
      station.peakHourData = peakHourResponse.data
      
      // 检查是否有 passengerCount 数据
      const passengerCount = peakHourResponse.data.passengerCount
      
      // 只有当 passengerCount 存在且为有效数值时才继续
      if (passengerCount !== undefined && passengerCount !== null && !isNaN(passengerCount)) {
        // 获取容量匹配度数据
        const capacityParams = {
          siteId: station.siteId,
          peakPassengerFlow: passengerCount
        }
        const capacityResponse = await calculateCapacityMatchingBySite(capacityParams)
        
        if (capacityResponse.success) {
          // 保存容量匹配度数据
          station.capacityMatching = capacityResponse.data
        } else {
          console.error('获取容量匹配度数据失败:', capacityResponse.message)
        }
      } else {
        console.warn('高峰时段数据中缺少有效的 passengerCount:', peakHourResponse.data)
        // 如果没有有效的 passengerCount，仍然可以尝试使用其他数据或标记为无法计算
        // 这里可以设置一个默认值或标记，但更安全的做法是跳过容量匹配度计算
      }
    } else {
      console.error('获取高峰时段数据失败:', peakHourResponse.message || '未知错误')
    }
  } catch (error) {
    console.error('获取容量匹配度相关数据异常:', error)
  } finally {
    station.loadingCapacity = false
  }
}

// 获取单个站点的站点角色数据
const fetchStationRoleForStation = async (station) => {
  try {
    // 使用当前日期范围的开始日期作为分析日期
    const roleParams = {
      stationId: station.siteId,
      analysisDate: dateRange.value[0] || '2015-01-01' // 默认使用2015-01-01
    }
    const roleResponse = await classifyStationRole(roleParams)
    
    if (roleResponse.success) {
      // 保存站点角色数据
      station.stationRole = roleResponse.data
    } else {
      console.error('获取站点角色数据失败:', roleResponse.message)
      station.stationRole = null
    }
  } catch (error) {
    console.error('获取站点角色数据异常:', error)
    station.stationRole = null
  } finally {
    station.loadingRole = false
  }
}

// 获取Top20繁忙站点数据
const fetchTop20Stations = async () => {
  try {
    loading.value = true
    const params = {
      startTime: dateRange.value[0],
      endTime: dateRange.value[1]
    }
    const response = await getTop20BusyStations(params)
    if (response.success) {
      // 添加排名信息到数据中，并初始化容量匹配度和站点角色相关字段
      const stations = response.data.map((item, index) => ({
        ...item,
        rank: index + 1,
        capacityMatching: null,
        peakHourData: null,
        showDetails: false,
        loadingDetails: false,
        loadingCapacity: true, // 新增字段用于标识正在加载容量匹配度数据
        stationRole: null, // 新增字段用于存储站点角色
        loadingRole: true // 新增字段用于标识正在加载站点角色数据
      }))
      
      // 更新表格数据
      top20Stations.value = stations
      
      // 并行获取所有站点的容量匹配度数据和站点角色数据
      const capacityPromises = stations.map(station => fetchCapacityMatchingForStation(station))
      const rolePromises = stations.map(station => fetchStationRoleForStation(station))
      
      // 等待所有请求完成
      await Promise.all([...capacityPromises, ...rolePromises])
    } else {
      console.error('获取Top20繁忙站点数据失败:', response.message)
    }
  } catch (error) {
    console.error('获取Top20繁忙站点数据异常:', error)
  } finally {
    loading.value = false
  }
}

// 日期范围变化处理
const handleDateChange = () => {
  fetchTop20Stations()
}

// 计算综合匹配度
const overallMatch = computed(() => {
  if (!top20Stations.value || top20Stations.value.length === 0) {
    return 0
  }

  // 过滤出有容量匹配数据且繁忙指数不为0的站点
  const validStations = top20Stations.value.filter(station => 
    station.capacityMatching && 
    station.capacityMatching.matchingPercentage !== undefined && 
    station.busyIndex > 0 // 只计算繁忙指数不为0的站点
  )

  if (validStations.length === 0) {
    return 0
  }

  // 计算平均匹配度
  const totalMatching = validStations.reduce((sum, station) => {
    // 如果匹配百分比是小数形式（如0.85），需要转换为百分比形式
    const matchingValue = station.capacityMatching.matchingPercentage <= 1 
      ? station.capacityMatching.matchingPercentage * 100 
      : station.capacityMatching.matchingPercentage
    return sum + matchingValue
  }, 0)

  return parseFloat((totalMatching / validStations.length).toFixed(2))
})

// 计算参与平均值计算的站点数量
const calculatedSitesCount = computed(() => {
  if (!top20Stations.value || top20Stations.value.length === 0) {
    return 0
  }

  // 过滤出有容量匹配数据且繁忙指数不为0的站点
  return top20Stations.value.filter(station => 
    station.capacityMatching && 
    station.capacityMatching.matchingPercentage !== undefined && 
    station.busyIndex > 0 // 只计算繁忙指数不为0的站点
  ).length
})

// 获取红灯站点
const redLightStations = computed(() => {
  if (!top20Stations.value || top20Stations.value.length === 0) {
    return []
  }
  
  // 筛选出容量匹配度为红灯的站点
  return top20Stations.value.filter(station => {
    // 检查是否存在容量匹配数据，且匹配状态为红灯
    return station.capacityMatching && 
           (station.capacityMatching.matchingStatus?.toUpperCase() === 'RED' || 
            station.capacityMatching.matchingStatus?.toUpperCase() === 'RED_LIGHT' ||
            station.capacityMatching.matchingStatus?.toUpperCase() === '红灯')
  })
})

// 格式化百分比显示
const formatPercentage = (row) => {
  if (row.capacityMatching && typeof row.capacityMatching.matchingPercentage === 'number') {
    // 如果匹配百分比是小数形式（如0.85），转换为百分比
    if (row.capacityMatching.matchingPercentage <= 1) {
      return (row.capacityMatching.matchingPercentage * 100).toFixed(2) + '%'
    } else {
      return row.capacityMatching.matchingPercentage.toFixed(2) + '%'
    }
  }
  return 'N/A'
}

// 生成容量分析报告
const generateCapacityAnalysisReport = () => {
  const totalStations = top20Stations.value.length
  const redLightCount = redLightStations.value.length
  const yellowLightCount = top20Stations.value.filter(station => 
    station.capacityMatching && 
    (station.capacityMatching.matchingStatus?.toUpperCase() === 'YELLOW' || 
     station.capacityMatching.matchingStatus?.toUpperCase() === 'YELLOW_LIGHT' ||
     station.capacityMatching.matchingStatus?.toUpperCase() === '黄灯')
  ).length
  const avgMatch = overallMatch.value
  const calculatedCount = calculatedSitesCount.value
  
  // 根据不同情况生成不同类型的报告
  let analysis = `当前站点容量分析报告：\n`
  analysis += `共有 ${totalStations} 个站点参与评估，其中 ${calculatedCount} 个站点用于综合匹配度计算。\n`
  analysis += `当前红灯站点 ${redLightCount} 个，黄灯站点 ${yellowLightCount} 个，整体综合匹配度为 ${avgMatch}%。\n\n`
  
  // 根据综合匹配度水平生成不同分析
  if (avgMatch < 60) {
    analysis += `【风险提示】整体容量匹配度严重偏低，系统运力严重不足！\n`
    analysis += `建议立即增加运力投入，对所有红灯站点进行紧急扩容处理。\n`
    analysis += `同时需优化客流组织，考虑实施限流措施以确保安全。\n`
  } else if (avgMatch < 75) {
    analysis += `【重点关注】整体容量匹配度较低，系统运力紧张。\n`
    analysis += `建议增加运力或调整站点等级以缓解客流压力，优先处理红灯站点。\n`
    analysis += `建议高峰期增加引导人员，优化客流组织。\n`
  } else if (avgMatch < 90) {
    analysis += `【一般关注】整体容量匹配度适中，大部分站点运行良好。\n`
    analysis += `但存在部分站点容量匹配度不足的情况，需关注红灯和黄灯站点。\n`
    analysis += `建议对红灯站点进行等级调整，对黄灯站点进行监控。\n`
  } else {
    analysis += `【运行良好】整体容量匹配度优秀，站点运行状况良好。\n`
    analysis += `当前运力配置基本满足客流需求，继续保持现有运营策略。\n`
    analysis += `建议定期监控黄灯站点，预防潜在风险。\n`
  }
  
  // 根据红灯站点数量生成不同建议
  if (redLightCount > 0) {
    analysis += `\n【红灯站点处理建议】\n`
    analysis += `当前有 ${redLightCount} 个红灯站点需要重点关注：\n`
    if (redLightCount <= 3) {
      analysis += `建议立即对这些站点进行等级提升，增加运力配置。\n`
    } else {
      analysis += `建议制定分批处理计划，优先处理繁忙指数较高的红灯站点。\n`
    }
    
    // 列出具体的红灯站点
    if (redLightStations.value.length > 0) {
      analysis += `红灯站点清单：\n`
      redLightStations.value.slice(0, 5).forEach((station, index) => {
        analysis += `${index + 1}. ${station.siteName} (ID: ${station.siteId}, 繁忙指数: ${station.busyIndex?.toFixed(2) || 'N/A'})\n`
      })
      if (redLightStations.value.length > 5) {
        analysis += `... 还有 ${redLightCount - 5} 个红灯站点\n`
      }
    }
  }
  
  // 根据黄灯站点数量生成建议
  if (yellowLightCount > 0) {
    analysis += `\n【黄灯站点关注建议】\n`
    analysis += `当前有 ${yellowLightCount} 个黄灯站点需关注，建议加强监控并准备应急预案。\n`
  }
  
  // 根据繁忙指数分布给出建议
  const highBusyStations = top20Stations.value.filter(station => station.busyIndex > 100)
  if (highBusyStations.length > 0) {
    analysis += `\n【高繁忙站点关注】\n`
    analysis += `检测到 ${highBusyStations.length} 个高繁忙站点 (繁忙指数>100)，建议重点关注这些站点的客流变化。\n`
  }
  
  analysis += `\n【总体建议】\n`
  analysis += `根据当前数据分析，建议定期评估站点容量配置，优化运力分配，确保系统持续稳定运行。\n`
  
  return analysis
}

// 获取容量颜色
const getCapacityColor = (utilization) => {
  if (utilization >= 90) return '#f56c6c'
  if (utilization >= 75) return '#e6a23c'
  return '#67c23a'
}

// 调整站点等级
const adjustStationGrade = async (station) => {
  try {
    // 使用弹窗让用户选择要调整到的站点等级
    const { ElMessageBox: ElMessageBox2 } = await import('element-plus')
    
    const gradeOptions = ['特等', '一等', '二等', '三等']
    
    const result = await ElMessageBox2.prompt(
      '请选择要调整到的站点等级',
      '调整站点等级',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'select',
        inputValue: gradeOptions[0],
        inputOptions: gradeOptions.map(grade => ({
          label: grade,
          value: grade
        })),
        inputPlaceholder: '请选择站点等级',
        showCancelButton: true,
        closeOnClickModal: false,
        inputValidator: (value) => {
          if (!value) {
            return '请选择站点等级'
          }
          return true
        }
      }
    ).catch(() => {
      // 用户取消操作
      return null
    })
    
    if (!result) {
      return // 用户取消操作
    }
    
    // 构建要更新的站点数据，只取用户选择的值
    const stationData = {
      ...station,
      stationLevel: result.value
    }
    
    const response = await updateStation(stationData)
    
    if (response.success) {
      ElMessage.success(`站点 ${station.siteName} 等级已调整为 ${result.value}`)
      // 重新加载数据以更新显示
      fetchTop20Stations()
    } else {
      ElMessage.error(`调整站点 ${station.siteName} 等级失败: ${response.message}`)
    }
  } catch (error) {
    console.error('调整站点等级失败:', error)
    ElMessage.error('调整站点等级失败，请稍后重试')
  }
}

// 查看容量报告
const viewCapacityReport = () => {
  // 生成详细的容量分析报告
  const report = generateCapacityAnalysisReport()
  
  // 使用ElMessageBox显示报告内容
  ElMessageBox({
    title: '容量分析详细报告',
    message: report,
    dangerouslyUseHTMLString: true,
    customClass: 'capacity-report-dialog',
    showClose: true,
    closeOnClickModal: true,
    closeOnPressEscape: true,
    confirmButtonText: '确定',
    width: '60%',
  }).catch(() => {
    // 用户取消或关闭对话框时的处理
    console.log('容量分析报告对话框已关闭')
  })
}

// 组件挂载时获取数据
onMounted(() => {
  fetchTop20Stations()
})

// 暴露数据和方法给父组件
defineExpose({
  top20Stations,
  fetchTop20Stations
})
</script>

<style scoped>
.station-evaluation-combined {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.busyness-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.capacity-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.busyness-card, .capacity-card {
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

.busyness-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.date-range-selector {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.rank-first {
  color: #d4380d;
  font-weight: bold;
}

.rank-second {
  color: #d46b08;
  font-weight: bold;
}

.rank-third {
  color: #52c41a;
  font-weight: bold;
}

.capacity-matching-cell {
  position: relative;
}

.capacity-details {
  text-align: left;
}

.capacity-details h4 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #333;
}

.capacity-details p {
  margin: 0.5rem 0;
  line-height: 1.4;
}

.capacity-details .el-tag {
  margin-left: 0.5rem;
}

.overall-metric {
  text-align: center;
  margin-bottom: 2rem;
}

.metric-title {
  font-weight: 500;
  color: #666;
  margin-bottom: 0.5rem;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 0.5rem;
}

.metric-progress {
  margin: 0.5rem auto;
  width: 80%;
}

.metric-info {
  font-size: 0.9rem;
  color: #999;
  margin-top: 0.5rem;
}

.capacity-analysis {
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.capacity-analysis h4 {
  color: #1890ff;
  margin-bottom: 0.5rem;
}

.capacity-analysis p {
  color: #666;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.red-light-warning {
  margin-bottom: 2rem;
}

.red-light-stations-list {
  margin-top: 1rem;
}
</style>
