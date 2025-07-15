<!-- src/views/AdminDashboard.vue -->
<template>
  <div class="admin-dashboard">
    <h2>管理员控制台</h2>
    <p>欢迎回来，{{ userName }}！今天是 {{ currentDate }}</p>
    
    <div class="admin-actions">
      <el-card class="action-card" @click="navigateTo('feedback')">
        <div class="card-content">
          <i class="el-icon-chat-line-round"></i>
          <h3>用户反馈管理</h3>
          <p>查看和处理用户提交的反馈</p>
        </div>
      </el-card>
      
      <el-card class="action-card" @click="navigateTo('users')">
        <div class="card-content">
          <i class="el-icon-user"></i>
          <h3>用户账户管理</h3>
          <p>管理系统用户账户和权限</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const userName = localStorage.getItem('userName') || '管理员'

// 获取当前日期
const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

// 导航到子页面
const navigateTo = (path) => {
  router.push(`/admin/${path}`)
}
</script>

<style scoped>
.admin-dashboard {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.admin-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.action-card {
  cursor: pointer;
  transition: all 0.3s ease;
  height: 180px;
  display: flex;
  align-items: center;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.card-content {
  text-align: center;
  width: 100%;
}

.card-content i {
  font-size: 48px;
  color: #409EFF;
  margin-bottom: 15px;
}

.card-content h3 {
  margin: 10px 0;
  color: #303133;
}

.card-content p {
  color: #606266;
  font-size: 14px;
}
</style>