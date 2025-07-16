<template>
  <div class="user-management">
    <h2>用户管理</h2>
    <el-table :data="users" stripe style="width: 100%">
      <el-table-column prop="userName" label="用户名" width="150" />
      <el-table-column prop="email" label="邮箱" width="220" />
      <el-table-column prop="role" label="角色" width="100" />
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <el-button type="danger" size="small" @click="deleteUser(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'

const users = ref([
  { id: '1', userName: '张三', email: 'zhangsan@example.com', role: 'user' },
  { id: '2', userName: '李四', email: 'lisi@example.com', role: 'user' },
  { id: '3', userName: '管理员', email: 'admin@example.com', role: 'admin' }
])

const deleteUser = (user) => {
  ElMessageBox.confirm(
    `确认删除用户 ${user.userName} 吗？`,
    '警告',
    {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    users.value = users.value.filter(u => u.id !== user.id)
    ElMessage.success('用户已删除（本地模拟）')
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}
</script>

<style scoped>
.user-management {
  max-width: 1000px;
  margin: 40px auto;
  padding: 20px;
  background: #fff;
  border-radius: 10px;
}
</style>
