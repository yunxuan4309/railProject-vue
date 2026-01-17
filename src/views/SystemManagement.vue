<template>
  <div class="system-management-container">
<!-- 顶部全局筛选区域已注释
    <div class="header-section">
      <div class="header-content">
        <div class="filter-area">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索系统功能..."
            prefix-icon="Search"
            class="search-input"
          />
        </div>
        <div class="user-actions">
          <el-button type="primary">系统设置</el-button>
          <el-dropdown>
            <el-button type="info">
              用户中心 <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item>权限管理</el-dropdown-item>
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
        <div class="system-management-content">
          <div class="page-header">
            <h2>系统管理</h2>
            <p class="page-description">参数设置管理</p>
          </div>

          <!-- 参数设置 -->
          <ParameterSettings 
            :initialParameters="parameters"
            @save-parameters="saveParameters"
            @reset-parameters="resetParameters"
            @update-parameters="updateParameters"
          />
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
  Top, Bottom, PieChart, Trophy, FolderOpened, ArrowDown,
  Document, Search
} from '@element-plus/icons-vue'
import { getPeakHourSensitivity, updateSensitivityConfigByType, updatePeakHourSensitivity, getSensitivityConfigByType } from '../api/sensitivityconfig.js'
import { ElMessage, ElMessageBox } from 'element-plus'
// 移除用户权限管理和日志审计组件的导入
import ParameterSettings from '../components/systemmanagement/ParameterSettings.vue'

const circleUrl = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const activeMenu = ref('system') // 默认显示系统管理页面
const searchKeyword = ref('')

// 移除用户权限相关数据
// 移除日志审计相关数据

// 系统参数相关数据
const parameters = ref({
  peakSensitivity: 7, // 默认值，将从后端获取并转换
  loadThreshold: 85,
  sendWeight: 40,
  arrivalWeight: 35,
  transferWeight: 25,
  specialStationCapacity: 15000,
  firstStationCapacity: 10000,
  secondStationCapacity: 6000,
  thirdStationCapacity: 3001,
  fourthStationCapacity: 1500,
  fifthStationCapacity: 500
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
 * 更新参数
 */
const updateParameters = (newParams) => {
  parameters.value = newParams
}

/**
 * 更新权重
 */
const updateWeights = () => {
  console.log('更新权重', parameters.value)
  // 确保三个权重总和为100%
  const total = parameters.value.sendWeight + parameters.value.arrivalWeight + parameters.value.transferWeight;
  if (total !== 100) {
    console.log('权重总和不是100%，当前总和：' + total + '%')
    // 自动调整transferWeight以使总和为100%
    const remaining = 100 - (parameters.value.sendWeight + parameters.value.arrivalWeight);
    parameters.value.transferWeight = Math.round(remaining * 100) / 100; // 四舍五入到小数点后两位
    console.log('自动调整transferWeight为：' + parameters.value.transferWeight + '%，以确保总和为100%')
  }
}

/**
 * 保存参数设置
 */
const saveParameters = async (params) => {
  console.log('保存参数设置', params)
  
  // 在保存前检查权重总和是否为100%
  const weightTotal = params.sendWeight + params.arrivalWeight + params.transferWeight;
  if (weightTotal !== 100) {
    console.warn('权重总和不是100%，当前总和：' + weightTotal + '%');
    
    // 弹出确认框，询问用户是否自动调整权重
    const confirmResult = await ElMessageBox.confirm(
      `繁忙指数权重总和为 ${weightTotal}%，不是100%。是否自动调整权重以确保总和为100%？`,
      '权重配置检查',
      {
        confirmButtonText: '自动调整并保存',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).catch(() => {
      // 用户取消操作
      return false;
    });
    
    if (confirmResult) {
      // 自动调整transferWeight以使总和为100%
      const remaining = 100 - (params.sendWeight + params.arrivalWeight);
      params.transferWeight = Math.round(remaining * 100) / 100; // 四舍五入到小数点后两位
      console.log('自动调整transferWeight为：' + params.transferWeight + '%，以确保总和为100%');
      ElMessage.success('权重已自动调整为总和100%，继续保存...');
    } else {
      // 用户选择不自动调整，停止保存
      return; // 阻止保存操作
    }
  }
  
  try {
    // 更新客流高峰时段识别灵敏度
    if (params.peakSensitivity !== undefined) {
      const sensitivityValue = params.peakSensitivity / 10
      console.log('更新高峰时段统计灵敏度:', { sensitivityValue })
      const response1 = await updatePeakHourSensitivity({ 
        sensitivityValue: sensitivityValue
      })
      console.log('高峰时段统计灵敏度更新响应:', response1)
      if (response1.success) {
        console.log('更新客流高峰时段识别灵敏度成功')
      } else {
        console.error('更新客流高峰时段识别灵敏度失败:', response1.message)
        ElMessage.error('客流高峰时段识别灵敏度更新失败: ' + response1.message)
      }
    }
    
    // 更新满载率告警阈值
    if (params.loadThreshold !== undefined) {
      console.log('更新满载率告警阈值:', { configType: 'load_factor_threshold', sensitivityValue: params.loadThreshold / 100 })
      const response2 = await updateSensitivityConfigByType({ 
        configType: 'load_factor_threshold', 
        sensitivityValue: params.loadThreshold / 100 
      })
      console.log('满载率告警阈值更新响应:', response2)
      if (!response2.success) {
        console.error('更新满载率告警阈值失败:', response2.message)
        ElMessage.error('满载率告警阈值更新失败: ' + response2.message)
      }
    }
    
    // 更新繁忙指数权重 - 发送量
    if (params.sendWeight !== undefined) {
      console.log('更新繁忙指数权重 - 发送量:', { configType: 'busy_index_departure_weight', sensitivityValue: params.sendWeight / 100 })
      const response3 = await updateSensitivityConfigByType({ 
        configType: 'busy_index_departure_weight', 
        sensitivityValue: params.sendWeight / 100 
      })
      console.log('繁忙指数权重 - 发送量更新响应:', response3)
      if (!response3.success) {
        console.error('更新繁忙指数权重 - 发送量失败:', response3.message)
        ElMessage.error('繁忙指数权重 - 发送量更新失败: ' + response3.message)
      }
    }
    
    // 更新繁忙指数权重 - 到达量
    if (params.arrivalWeight !== undefined) {
      console.log('更新繁忙指数权重 - 到达量:', { configType: 'busy_index_arrival_weight', sensitivityValue: params.arrivalWeight / 100 })
      const response4 = await updateSensitivityConfigByType({ 
        configType: 'busy_index_arrival_weight', 
        sensitivityValue: params.arrivalWeight / 100 
      })
      console.log('繁忙指数权重 - 到达量更新响应:', response4)
      if (!response4.success) {
        console.error('更新繁忙指数权重 - 到达量失败:', response4.message)
        ElMessage.error('繁忙指数权重 - 到达量更新失败: ' + response4.message)
      }
    }
    
    // 更新繁忙指数权重 - 中转量
    if (params.transferWeight !== undefined) {
      console.log('更新繁忙指数权重 - 中转量:', { configType: 'busy_index_transfer_weight', sensitivityValue: params.transferWeight / 100 })
      const response5 = await updateSensitivityConfigByType({ 
        configType: 'busy_index_transfer_weight', 
        sensitivityValue: params.transferWeight / 100 
      })
      console.log('繁忙指数权重 - 中转量更新响应:', response5)
      if (!response5.success) {
        console.error('更新繁忙指数权重 - 中转量失败:', response5.message)
        ElMessage.error('繁忙指数权重 - 中转量更新失败: ' + response5.message)
      }
    }
    
    // 更新特等站容量
    if (params.specialStationCapacity !== undefined) {
      console.log('更新特等站容量:', { configType: 'station_level_capacity_特等', sensitivityValue: params.specialStationCapacity });
      const response6 = await updateSensitivityConfigByType({ 
        configType: 'station_level_capacity_特等', 
        sensitivityValue: params.specialStationCapacity 
      });
      console.log('特等站容量更新响应:', response6);
      if (!response6.success) {
        console.error('更新特等站容量失败:', response6.message);
        ElMessage.error('特等站容量更新失败: ' + response6.message);
      }
    }
    
    // 更新一等站容量
    if (params.firstStationCapacity !== undefined) {
      console.log('更新一等站容量:', { configType: 'station_level_capacity_一等', sensitivityValue: params.firstStationCapacity });
      const response7 = await updateSensitivityConfigByType({ 
        configType: 'station_level_capacity_一等', 
        sensitivityValue: params.firstStationCapacity 
      });
      console.log('一等站容量更新响应:', response7);
      if (!response7.success) {
        console.error('更新一等站容量失败:', response7.message);
        ElMessage.error('一等站容量更新失败: ' + response7.message);
      }
    }
    
    // 更新二等站容量
    if (params.secondStationCapacity !== undefined) {
      console.log('更新二等站容量:', { configType: 'station_level_capacity_二等', sensitivityValue: params.secondStationCapacity });
      const response8 = await updateSensitivityConfigByType({ 
        configType: 'station_level_capacity_二等', 
        sensitivityValue: params.secondStationCapacity 
      });
      console.log('二等站容量更新响应:', response8);
      if (!response8.success) {
        console.error('更新二等站容量失败:', response8.message);
        ElMessage.error('二等站容量更新失败: ' + response8.message);
      }
    }
    
    // 更新三等站容量
    if (params.thirdStationCapacity !== undefined) {
      console.log('更新三等站容量:', { configType: 'station_level_capacity_三等', sensitivityValue: params.thirdStationCapacity });
      const response9 = await updateSensitivityConfigByType({ 
        configType: 'station_level_capacity_三等', 
        sensitivityValue: params.thirdStationCapacity 
      });
      console.log('三等站容量更新响应:', response9);
      if (!response9.success) {
        console.error('更新三等站容量失败:', response9.message);
        ElMessage.error('三等站容量更新失败: ' + response9.message);
      }
    }
    
    // 更新四等站容量
    if (params.fourthStationCapacity !== undefined) {
      console.log('更新四等站容量:', { configType: 'station_level_capacity_四等', sensitivityValue: params.fourthStationCapacity });
      const response10 = await updateSensitivityConfigByType({ 
        configType: 'station_level_capacity_四等', 
        sensitivityValue: params.fourthStationCapacity 
      });
      console.log('四等站容量更新响应:', response10);
      if (!response10.success) {
        console.error('更新四等站容量失败:', response10.message);
        ElMessage.error('四等站容量更新失败: ' + response10.message);
      }
    }
    
    // 更新五等站容量
    if (params.fifthStationCapacity !== undefined) {
      console.log('更新五等站容量:', { configType: 'station_level_capacity_五等', sensitivityValue: params.fifthStationCapacity });
      const response11 = await updateSensitivityConfigByType({ 
        configType: 'station_level_capacity_五等', 
        sensitivityValue: params.fifthStationCapacity 
      });
      console.log('五等站容量更新响应:', response11);
      if (!response11.success) {
        console.error('更新五等站容量失败:', response11.message);
        ElMessage.error('五等站容量更新失败: ' + response11.message);
      }
    }
    
    // 如果所有更新都成功，显示成功消息
    ElMessage.success('所有参数保存成功')
  } catch (error) {
    console.error('保存参数时发生异常:', error)
    ElMessage.error('保存失败: ' + error.message)
  }
}

// 页面加载时获取所有灵敏度值
onMounted(() => {
  loadAllSensitivityConfigs();
})

// 获取所有灵敏度配置
const loadAllSensitivityConfigs = async () => {
  try {
    // 获取高峰时段灵敏度
    const peakHourResponse = await getPeakHourSensitivity();
    if (peakHourResponse.success) {
      parameters.value.peakSensitivity = peakHourResponse.data * 10; // 转换为0-10的范围
      console.log('获取高峰时段灵敏度成功:', peakHourResponse.data);
    } else {
      console.error('获取高峰时段灵敏度失败:', peakHourResponse.message);
    }
    
    // 获取满载率告警阈值
    const loadThresholdResponse = await getSensitivityConfigByType({ configType: 'load_factor_threshold' });
    if (loadThresholdResponse.success) {
      parameters.value.loadThreshold = loadThresholdResponse.data.sensitivityValue * 100; // 转换为百分比显示
      console.log('获取满载率告警阈值成功:', loadThresholdResponse.data.sensitivityValue);
    } else {
      console.error('获取满载率告警阈值失败:', loadThresholdResponse.message);
    }
    
    // 获取繁忙指数权重 - 发送量
    const sendWeightResponse = await getSensitivityConfigByType({ configType: 'busy_index_departure_weight' });
    if (sendWeightResponse.success) {
      parameters.value.sendWeight = sendWeightResponse.data.sensitivityValue * 100; // 转换为百分比显示
      console.log('获取繁忙指数权重 - 发送量成功:', sendWeightResponse.data.sensitivityValue);
    } else {
      console.error('获取繁忙指数权重 - 发送量失败:', sendWeightResponse.message);
    }
    
    // 获取繁忙指数权重 - 到达量
    const arrivalWeightResponse = await getSensitivityConfigByType({ configType: 'busy_index_arrival_weight' });
    if (arrivalWeightResponse.success) {
      parameters.value.arrivalWeight = arrivalWeightResponse.data.sensitivityValue * 100; // 转换为百分比显示
      console.log('获取繁忙指数权重 - 到达量成功:', arrivalWeightResponse.data.sensitivityValue);
    } else {
      console.error('获取繁忙指数权重 - 到达量失败:', arrivalWeightResponse.message);
    }
    
    // 获取繁忙指数权重 - 中转量
    const transferWeightResponse = await getSensitivityConfigByType({ configType: 'busy_index_transfer_weight' });
    if (transferWeightResponse.success) {
      parameters.value.transferWeight = transferWeightResponse.data.sensitivityValue * 100; // 转换为百分比显示
      console.log('获取繁忙指数权重 - 中转量成功:', transferWeightResponse.data.sensitivityValue);
    } else {
      console.error('获取繁忙指数权重 - 中转量失败:', transferWeightResponse.message);
    }
    
    // 获取特等站容量
    const specialStationCapacityResponse = await getSensitivityConfigByType({ configType: 'station_level_capacity_特等' });
    if (specialStationCapacityResponse.success) {
      parameters.value.specialStationCapacity = specialStationCapacityResponse.data.sensitivityValue; // 直接使用实际容量值
      console.log('获取特等站容量成功:', specialStationCapacityResponse.data.sensitivityValue);
    } else {
      console.error('获取特等站容量失败:', specialStationCapacityResponse.message);
    }
    
    // 获取一等站容量
    const firstStationCapacityResponse = await getSensitivityConfigByType({ configType: 'station_level_capacity_一等' });
    if (firstStationCapacityResponse.success) {
      parameters.value.firstStationCapacity = firstStationCapacityResponse.data.sensitivityValue; // 直接使用实际容量值
      console.log('获取一等站容量成功:', firstStationCapacityResponse.data.sensitivityValue);
    } else {
      console.error('获取一等站容量失败:', firstStationCapacityResponse.message);
    }
    
    // 获取二等站容量
    const secondStationCapacityResponse = await getSensitivityConfigByType({ configType: 'station_level_capacity_二等' });
    if (secondStationCapacityResponse.success) {
      parameters.value.secondStationCapacity = secondStationCapacityResponse.data.sensitivityValue; // 直接使用实际容量值
      console.log('获取二等站容量成功:', secondStationCapacityResponse.data.sensitivityValue);
    } else {
      console.error('获取二等站容量失败:', secondStationCapacityResponse.message);
    }
    
    // 获取三等站容量
    const thirdStationCapacityResponse = await getSensitivityConfigByType({ configType: 'station_level_capacity_三等' });
    if (thirdStationCapacityResponse.success) {
      parameters.value.thirdStationCapacity = thirdStationCapacityResponse.data.sensitivityValue; // 直接使用实际容量值
      console.log('获取三等站容量成功:', thirdStationCapacityResponse.data.sensitivityValue);
    } else {
      console.error('获取三等站容量失败:', thirdStationCapacityResponse.message);
    }
    
    // 获取四等站容量
    const fourthStationCapacityResponse = await getSensitivityConfigByType({ configType: 'station_level_capacity_四等' });
    if (fourthStationCapacityResponse.success) {
      parameters.value.fourthStationCapacity = fourthStationCapacityResponse.data.sensitivityValue; // 直接使用实际容量值
      console.log('获取四等站容量成功:', fourthStationCapacityResponse.data.sensitivityValue);
    } else {
      console.error('获取四等站容量失败:', fourthStationCapacityResponse.message);
    }
    
    // 获取五等站容量
    const fifthStationCapacityResponse = await getSensitivityConfigByType({ configType: 'station_level_capacity_五等' });
    if (fifthStationCapacityResponse.success) {
      parameters.value.fifthStationCapacity = fifthStationCapacityResponse.data.sensitivityValue; // 直接使用实际容量值
      console.log('获取五等站容量成功:', fifthStationCapacityResponse.data.sensitivityValue);
    } else {
      console.error('获取五等站容量失败:', fifthStationCapacityResponse.message);
    }
    
  } catch (error) {
    console.error('获取灵敏度配置时发生异常:', error);
  }
}

/**
 * 恢复默认参数
 */
const resetParameters = (params) => {
  // 只重置非客流高峰时段识别灵敏度的参数
  parameters.value = {
    peakSensitivity: parameters.value.peakSensitivity, // 保持当前的灵敏度值
    loadThreshold: 85,
    sendWeight: 40,
    arrivalWeight: 35,
    transferWeight: 25, // 40 + 35 + 25 = 100
    specialStationCapacity: 15000,
    firstStationCapacity: 10000,
    secondStationCapacity: 6000,
    thirdStationCapacity: 3001,
    fourthStationCapacity: 1500,
    fifthStationCapacity: 500
  }
  console.log('恢复默认参数')
}

// 获取客流高峰时段识别灵敏度值
const loadPeakSensitivity = async () => {
  try {
    const response = await getPeakHourSensitivity()
    if (response.success) {
      // 将获取到的灵敏度值转换为0-10的范围，方便slider显示
      parameters.value.peakSensitivity = response.data * 10
      console.log('获取客流高峰时段识别灵敏度成功:', response.data)
    } else {
      console.error('获取客流高峰时段识别灵敏度失败:', response.message)
    }
  } catch (error) {
    console.error('获取客流高峰时段识别灵敏度异常:', error)
  }
}

</script>

<style scoped>
.system-management-container {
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
  flex: 1;
  max-width: 400px;
}

.search-input {
  width: 100%;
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

.system-management-content {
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

.parameter-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.parameter-card {
  border: none;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #1890ff;
}

.parameter-content {
  padding: 1rem 0;
}

.parameter-form {
  max-width: 800px;
}

.param-description {
  font-size: 0.9rem;
  color: #999;
  margin-top: 0.5rem;
}

.unit {
  margin-left: 1rem;
  color: #666;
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
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .parameter-controls {
    width: 100%;
    justify-content: center;
  }
  
  .parameter-form {
    width: 100%;
  }
  
  .el-form-item__label {
    width: 100% !important;
    text-align: left;
    margin-bottom: 0.5rem;
  }
  
  .el-form-item__content {
    margin-left: 0 !important;
  }
}
</style>