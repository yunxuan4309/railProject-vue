<template>
  <div class="permission-section">
    <div class="section-header">
      <h3>用户权限管理</h3>
      <div class="permission-controls">
        <el-button type="primary" @click="addUser">添加用户</el-button>
        <el-button type="success" @click="importUsers">批量导入</el-button>
      </div>
    </div>
    
    <el-card class="permission-card">
      <template #header>
        <div class="card-header">
          <el-icon><User /></el-icon>
          <span>用户权限配置 (RBAC)</span>
        </div>
      </template>
      <div class="permission-content">
        <el-table :data="users" style="width: 100%" stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="role" label="角色" width="120">
            <template #default="{ row }">
              <el-select v-model="row.role" placeholder="选择角色" size="small" @change="updateUserRole(row)">
                <el-option label="管理员" value="admin" />
                <el-option label="操作员" value="operator" />
                <el-option label="分析师" value="analyst" />
                <el-option label="访客" value="guest" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="department" label="部门" width="150" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-switch
                v-model="row.status"
                active-value="active"
                inactive-value="inactive"
                @change="updateUserStatus(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button size="small" @click="editUser(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteUser(row)">删除</el-button>
              <el-button size="small" type="info" @click="resetPassword(row)">重置密码</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { User } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 定义props和emits
const props = defineProps({
  initialUsers: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['add-user', 'import-users', 'update-user-role', 'update-user-status', 'edit-user', 'delete-user', 'reset-password'])

// 用户权限相关数据
const users = ref(props.initialUsers.length > 0 ? props.initialUsers : [
  { id: 1, username: 'admin', role: 'admin', department: '系统管理部', email: 'admin@example.com', status: 'active' },
  { id: 2, username: 'operator1', role: 'operator', department: '运营管理部', email: 'operator1@example.com', status: 'active' },
  { id: 3, username: 'analyst1', role: 'analyst', department: '数据分析部', email: 'analyst1@example.com', status: 'active' },
  { id: 4, username: 'guest1', role: 'guest', department: '访客', email: 'guest1@example.com', status: 'inactive' }
])

// 监听用户数据变化
watch(() => props.initialUsers, (newUsers) => {
  if(newUsers && newUsers.length > 0) {
    users.value = [...newUsers];
  }
}, { deep: true })

/**
 * 更新用户角色
 */
const updateUserRole = (user) => {
  console.log('更新用户角色', user)
  emit('update-user-role', user)
}

/**
 * 更新用户状态
 */
const updateUserStatus = (user) => {
  console.log('更新用户状态', user)
  emit('update-user-status', user)
}

/**
 * 编辑用户
 */
const editUser = (user) => {
  console.log('编辑用户', user)
  emit('edit-user', user)
}

/**
 * 删除用户
 */
const deleteUser = (user) => {
  console.log('删除用户', user)
  emit('delete-user', user)
}

/**
 * 重置用户密码
 */
const resetPassword = (user) => {
  console.log('重置用户密码', user)
  emit('reset-password', user)
}

/**
 * 添加用户
 */
const addUser = () => {
  console.log('添加用户')
  emit('add-user')
}

/**
 * 批量导入用户
 */
const importUsers = () => {
  console.log('批量导入用户')
  emit('import-users')
}
</script>

<style scoped>
.permission-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.permission-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.permission-card {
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

.permission-content {
  height: 400px;
}
</style>