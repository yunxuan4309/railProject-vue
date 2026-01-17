<template>
  <el-card class="data-table-card">
    <template #header>
      <div class="chart-header">
        <el-icon><DataAnalysis /></el-icon>
        <span>客流统计数据</span>
      </div>
    </template>
    <el-table :data="data" style="width: 100%" v-loading="loading">
      <el-table-column prop="beginDate" label="开始日期" width="120" />
      <el-table-column prop="endDate" label="结束日期" width="120" />
      <el-table-column prop="periodType" label="统计周期" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.periodType === 'daily'" type="primary">日统计</el-tag>
          <el-tag v-else-if="row.periodType === 'weekly'" type="success">周统计</el-tag>
          <el-tag v-else-if="row.periodType === 'monthly'" type="warning">月统计</el-tag>
          <el-tag v-else type="info">{{ row.periodType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="passengerFlow" label="客流量" width="120">
        <template #default="{ row }">
          {{ formatNumber(row.passengerFlow) }}
        </template>
      </el-table-column>
      <el-table-column prop="comparisonRate" label="环比增长率" width="120" />
      <el-table-column prop="yearOnYearRate" label="同比增长率" width="120" />
      <el-table-column prop="isHoliday" label="是否节假日" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isHoliday === 1 ? 'danger' : 'success'">
            {{ row.isHoliday === 1 ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="data.length === 0 && !loading" class="no-data">
      <p>暂无数据，请选择日期范围并查询</p>
    </div>
  </el-card>
</template>

<script setup>
import { DataAnalysis } from '@element-plus/icons-vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

// 数字格式化（千分位）
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
</script>

<style scoped>
.data-table-card {
  margin-top: 2rem;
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

.no-data {
  text-align: center;
  padding: 2rem;
  color: #999;
}
</style>