<template>
  <div class="data-validation-section">
    <div class="validation-section">
      <el-table :data="validationData" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="field" label="字段" width="120" />
        <el-table-column prop="errorType" label="错误类型" width="150" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="suggestion" label="建议" width="200" />
      </el-table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  validationData: {
    type: Array,
    default: () => []
  }
})
</script>

<style scoped>
.validation-section {
  margin-top: 1rem;
}
</style>