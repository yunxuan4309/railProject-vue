<template>
  <div class="parameter-section">
    <div class="section-header">
      <h3>参数设置</h3>
      <div class="parameter-controls">
        <el-button type="primary" @click="saveParameters">保存设置</el-button>
        <el-button @click="resetParameters">恢复默认</el-button>
      </div>
    </div>
    
    <el-card class="parameter-card">
      <template #header>
        <div class="card-header">
          <el-icon><Setting /></el-icon>
          <span>系统参数配置</span>
        </div>
      </template>
      <div class="parameter-content">
        <el-form :model="parameters" label-width="200px" class="parameter-form">
          <el-form-item label="客流高峰时段识别灵敏度">
            <el-slider v-model="parameters.peakSensitivity" :min="0" :max="10" :step="0.1" show-input />
            <div class="param-description">设置客流高峰时段的识别灵敏度，数值越高越敏感</div>
          </el-form-item>
          
          <el-form-item label="满载率告警阈值">
            <el-input-number v-model="parameters.loadThreshold" :min="50" :max="100" :step="5" />
            <span class="unit">%</span>
            <div class="param-description">线路满载率超过此阈值时触发告警</div>
          </el-form-item>
          
          <el-form-item label="繁忙指数权重 - 发送量">
            <el-slider v-model="parameters.sendWeight" :min="0" :max="100" @change="updateWeights" />
            <span class="unit">{{ parameters.sendWeight }}%</span>
            <div class="param-description">发送量在繁忙指数计算中的权重</div>
          </el-form-item>
          
          <el-form-item label="繁忙指数权重 - 到达量">
            <el-slider v-model="parameters.arrivalWeight" :min="0" :max="100" @change="updateWeights" />
            <span class="unit">{{ parameters.arrivalWeight }}%</span>
            <div class="param-description">到达量在繁忙指数计算中的权重</div>
          </el-form-item>
          
          <el-form-item label="繁忙指数权重 - 中转量">
            <el-slider v-model="parameters.transferWeight" :min="0" :max="100" @change="updateWeights" />
            <span class="unit">{{ parameters.transferWeight }}%</span>
            <div class="param-description">中转量在繁忙指数计算中的权重</div>
          </el-form-item>
          
          <el-divider content-position="left">站点等级容量配置</el-divider>
          
          <el-form-item label="特等站容量">
            <el-input-number v-model="parameters.specialStationCapacity" :min="0" :max="50000" />
            <span class="unit">人</span>
            <div class="param-description">特等站的容量配置</div>
          </el-form-item>
          
          <el-form-item label="一等站容量">
            <el-input-number v-model="parameters.firstStationCapacity" :min="0" :max="20000" />
            <span class="unit">人</span>
            <div class="param-description">一等站的容量配置</div>
          </el-form-item>
          
          <el-form-item label="二等站容量">
            <el-input-number v-model="parameters.secondStationCapacity" :min="0" :max="10000" />
            <span class="unit">人</span>
            <div class="param-description">二等站的容量配置</div>
          </el-form-item>
          
          <el-form-item label="三等站容量">
            <el-input-number v-model="parameters.thirdStationCapacity" :min="0" :max="5000" />
            <span class="unit">人</span>
            <div class="param-description">三等站的容量配置</div>
          </el-form-item>
          
          <el-form-item label="四等站容量">
            <el-input-number v-model="parameters.fourthStationCapacity" :min="0" :max="2000" />
            <span class="unit">人</span>
            <div class="param-description">四等站的容量配置</div>
          </el-form-item>
          
          <el-form-item label="五等站容量">
            <el-input-number v-model="parameters.fifthStationCapacity" :min="0" :max="1000" />
            <span class="unit">人</span>
            <div class="param-description">五等站的容量配置</div>
          </el-form-item>
          
        </el-form>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Setting } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, ElDivider } from 'element-plus'

// 定义props和emits
const props = defineProps({
  initialParameters: {
    type: Object,
    default: () => ({
      peakSensitivity: 7,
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
  }
})

const emit = defineEmits(['save-parameters', 'reset-parameters', 'update-parameters'])

// 系统参数相关数据
const parameters = ref({ ...props.initialParameters })

// 监听参数变化并通知父组件
watch(parameters, (newParams) => {
  emit('update-parameters', newParams)
}, { deep: true })

// 监听来自父组件的参数更新
watch(() => props.initialParameters, (newParams) => {
  // 更新所有参数值
  Object.assign(parameters.value, newParams);
}, { deep: true })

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
const saveParameters = async () => {
  console.log('保存参数设置', parameters.value)
  
  // 在保存前检查权重总和是否为100%
  const weightTotal = parameters.value.sendWeight + parameters.value.arrivalWeight + parameters.value.transferWeight;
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
      const remaining = 100 - (parameters.value.sendWeight + parameters.value.arrivalWeight);
      parameters.value.transferWeight = Math.round(remaining * 100) / 100; // 四舍五入到小数点后两位
      console.log('自动调整transferWeight为：' + parameters.value.transferWeight + '%，以确保总和为100%');
      ElMessage.success('权重已自动调整为总和100%，继续保存...');
    } else {
      // 用户选择不自动调整，停止保存
      return; // 阻止保存操作
    }
  }
  
  emit('save-parameters', parameters.value)
}

/**
 * 恢复默认参数
 */
const resetParameters = () => {
  // 重置参数为默认值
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
  emit('reset-parameters', parameters.value)
}
</script>

// ... existing style ...