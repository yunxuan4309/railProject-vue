<template>
  <div class="hub-section">
    <div class="section-header">
      <h3>枢纽识别</h3>
      <div class="hub-controls">
        <el-select 
          v-model="trainType" 
          placeholder="选择网别" 
          @change="fetchHubData" 
          style="width: 120px; margin-right: 10px;"
          clearable
        >
          <el-option label="全部" value=""></el-option>
          <el-option label="高铁" value="高铁"></el-option>
          <el-option label="城际" value="城际"></el-option>
          <el-option label="普速" value="普速"></el-option>
        </el-select>
        <el-input 
          v-model="topN" 
          placeholder="TOP N数量" 
          type="number" 
          @change="fetchHubData" 
          style="width: 100px; margin-right: 10px;" 
        />
        <el-button type="primary" @click="fetchHubData">查询</el-button>
      </div>
    </div>
    
    <el-card class="hub-card">
      <template #header>
        <div class="chart-header">
          <el-icon><LocationInformation /></el-icon>
          <span>枢纽站点识别</span>
        </div>
      </template>
      <div class="hub-container">
        <el-empty v-if="hubStations.length === 0" description="当前筛选条件下暂无数据，请尝试更改网别或查询条件" />
        <el-table v-else :data="hubStations" style="width: 100%" stripe>
          <el-table-column prop="siteId" label="站点ID" width="100" align="center" />
          <el-table-column prop="stationName" label="枢纽名称" width="150" />
          <el-table-column prop="stationLevel" label="站点等级" width="100" />
          <el-table-column prop="degreeCentrality" label="度中心性" width="120" />
          <el-table-column prop="betweennessCentrality" label="介数中心性" width="150" />
          <el-table-column prop="hubLevel" label="枢纽级别" width="120">
            <template #default="{ row }">
              <el-tag :type="getHubTypeTag(row.hubLevel)">{{ row.hubLevel }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="trainType" label="网别类型" width="100">
            <template #default="{ row }">
              <el-tag type="info">{{ row.trainType }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { LocationInformation } from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import { getTopHubs } from '../../api/hubanalysis.js'
import { ElMessage } from 'element-plus'

// 定义响应式数据
const hubStations = ref([])
const trainType = ref('')
const topN = ref(10)

// 定义方法
const fetchHubData = async () => {
  try {
    const params = {}
    if (trainType.value) {
      params.trainType = trainType.value
    }
    if (topN.value) {
      params.topN = parseInt(topN.value)
    }
    
    const response = await getTopHubs(params)
    if (response.success) {
      hubStations.value = response.data
      if (!response.data || response.data.length === 0) {
        ElMessage.warning('当前筛选条件下暂无数据，请尝试更改网别或查询条件')
      }
    } else {
      console.error('获取枢纽数据失败:', response.message)
      ElMessage.error(`获取枢纽数据失败: ${response.message}`)
    }
  } catch (error) {
    console.error('请求枢纽数据时发生错误:', error)
    ElMessage.error('请求枢纽数据时发生错误')
  }
}

const getHubTypeTag = (hubLevel) => {
  switch (hubLevel) {
    case '特级枢纽':
      return 'danger'
    case '一级枢纽':
      return 'warning'
    case '二级枢纽':
      return 'primary'
    case '三级枢纽':
      return 'success'
    case '四级枢纽':
      return 'info'
    default:
      return 'default'
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchHubData()
})

defineProps({
  getHubColor: {
    type: Function,
    default: () => '#67c23a'
  }
})

defineEmits(['filter-network', 'view-hub-details', 'view-hub-on-map'])
</script>

<style scoped>
.hub-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.hub-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.hub-card {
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

.hub-container {
  height: 400px;
  overflow-y: auto;
}
</style>