<template>
  <div class="admin-container">
    <div class="admin-header">
      <h1>系统管理控制台</h1>
      <div class="admin-user">
        <span>欢迎，{{ userName }} ({{ role }})</span>
        <el-button type="text" @click="logout">退出登录</el-button>
      </div>
    </div>
    
    <div class="admin-content">
      <!-- 导航菜单 -->
      <el-menu 
        mode="horizontal"
        :default-active="currentView"
        @select="handleMenuSelect"
        class="admin-menu"
      >
        <el-menu-item index="dashboard">控制面板</el-menu-item>
        <el-menu-item index="feedback">用户反馈</el-menu-item>
        <el-menu-item index="users">用户管理</el-menu-item>
      </el-menu>
      
      <!-- 内容区域 -->
      <div class="admin-main">
        <!-- 控制面板视图 -->
        <div v-if="currentView === 'dashboard'" class="dashboard-view">
          <h2>管理员控制台</h2>
          <p>欢迎回来，{{ userName }}！今天是 {{ currentDate }}</p>
          
          <div class="action-buttons">
            <el-card class="action-card" @click="currentView = 'feedback'">
              <div class="card-content">
                <i class="el-icon-chat-line-round"></i>
                <h3>用户反馈管理</h3>
                <p>查看和处理用户提交的反馈</p>
              </div>
            </el-card>
            
            <el-card class="action-card" @click="currentView = 'users'">
              <div class="card-content">
                <i class="el-icon-user"></i>
                <h3>用户账户管理</h3>
                <p>管理系统用户账户和权限</p>
              </div>
            </el-card>
          </div>
        </div>
        
        <!-- 用户反馈管理视图 -->
        <div v-if="currentView === 'feedback'" class="feedback-view">
          <h2>用户反馈管理</h2>
          <el-button @click="currentView = 'dashboard'" class="back-btn">
            <i class="el-icon-back"></i> 返回控制面板
          </el-button>
          
          <el-table :data="feedbackData" style="width: 100%" class="feedback-table">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="user" label="用户" width="150"></el-table-column>
            <el-table-column prop="content" label="反馈内容"></el-table-column>
            <el-table-column prop="date" label="提交时间" width="180"></el-table-column>
            <el-table-column label="状态" width="120">
              <template #default="scope">
                <el-tag :type="scope.row.status === '已处理' ? 'success' : 'warning'">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleViewFeedback(scope.row)">查看详情</el-button>
                <el-button 
                  size="small" 
                  type="primary" 
                  @click="handleResolveFeedback(scope.row)"
                  v-if="scope.row.status === '待处理'"
                >
                  标记为已处理
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="feedback-detail" v-if="selectedFeedback">
            <h3>反馈详情 #{{ selectedFeedback.id }}</h3>
            <p><strong>用户:</strong> {{ selectedFeedback.user }}</p>
            <p><strong>提交时间:</strong> {{ selectedFeedback.date }}</p>
            <p><strong>内容:</strong></p>
            <div class="feedback-content">{{ selectedFeedback.content }}</div>
            <el-button type="primary" @click="selectedFeedback = null">关闭详情</el-button>
          </div>
        </div>
        
        <!-- 用户管理视图 -->
        <div v-if="currentView === 'users'" class="users-view">
          <h2>用户账户管理</h2>
          <el-button @click="currentView = 'dashboard'" class="back-btn">
            <i class="el-icon-back"></i> 返回控制面板
          </el-button>
          
          <div class="user-search">
            <el-input
              v-model="searchUser"
              placeholder="搜索用户"
              prefix-icon="el-icon-search"
              style="width: 300px; margin-right: 15px;"
            ></el-input>
            <el-button type="primary">搜索</el-button>
          </div>
          
          <el-table :data="userData" style="width: 100%" class="user-table">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="name" label="用户名" width="150"></el-table-column>
            <el-table-column prop="email" label="邮箱"></el-table-column>
            <el-table-column prop="role" label="角色" width="120">
              <template #default="scope">
                <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'primary'">
                  {{ scope.row.role === 'admin' ? '管理员' : '普通用户' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="joinDate" label="注册时间" width="180"></el-table-column>
            <el-table-column label="状态" width="120">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.active"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                ></el-switch>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" @click="handleEditUser(scope.row)">编辑</el-button>
                <el-button 
                  size="small" 
                  type="danger" 
                  @click="handleDeleteUser(scope.row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="user-edit" v-if="editingUser">
            <h3>编辑用户 #{{ editingUser.id }}</h3>
            <el-form label-width="80px">
              <el-form-item label="用户名">
                <el-input v-model="editingUser.name"></el-input>
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input v-model="editingUser.email"></el-input>
              </el-form-item>
              <el-form-item label="角色">
                <el-select v-model="editingUser.role">
                  <el-option label="管理员" value="admin"></el-option>
                  <el-option label="普通用户" value="user"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="状态">
                <el-switch
                  v-model="editingUser.active"
                  active-text="启用"
                  inactive-text="禁用"
                ></el-switch>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveUser">保存</el-button>
                <el-button @click="editingUser = null">取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

// 当前视图
const currentView = ref('dashboard')

// 用户信息
const userName = ref(localStorage.getItem('userName') || '管理员')
const role = ref(localStorage.getItem('role') || 'unknown')

// 获取当前日期
const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

// 处理菜单选择
const handleMenuSelect = (view) => {
  currentView.value = view
}

// 反馈数据
const feedbackData = ref([
  { id: 1, user: '张三', content: '学习模块加载太慢了，希望能优化', date: '2023-10-15 14:30', status: '待处理' },
  { id: 2, user: '李四', content: '单词发音功能有问题', date: '2023-10-16 09:15', status: '已处理' },
  { id: 3, user: '王五', content: '建议增加更多练习题目', date: '2023-10-17 16:45', status: '待处理' },
  { id: 4, user: '赵六', content: '账户登录有问题', date: '2023-10-18 11:20', status: '待处理' },
])

// 选中的反馈
const selectedFeedback = ref(null)

// 查看反馈详情
const handleViewFeedback = (feedback) => {
  selectedFeedback.value = feedback
}

// 处理反馈
const handleResolveFeedback = (feedback) => {
  feedback.status = '已处理'
  ElMessage.success(`已处理反馈 #${feedback.id}`)
}

// 用户数据
const userData = ref([
  { id: 1, name: '张三', email: 'zhangsan@example.com', role: 'user', joinDate: '2023-01-15', active: true },
  { id: 2, name: '李四', email: 'lisi@example.com', role: 'user', joinDate: '2023-02-20', active: true },
  { id: 3, name: '王五', email: 'wangwu@example.com', role: 'admin', joinDate: '2023-03-10', active: true },
  { id: 4, name: '赵六', email: 'zhaoliu@example.com', role: 'user', joinDate: '2023-04-05', active: false },
])

// 搜索用户
const searchUser = ref('')

// 编辑用户
const editingUser = ref(null)
const handleEditUser = (user) => {
  // 创建副本以避免直接修改原始数据
  editingUser.value = { ...user }
}

// 保存用户编辑
const saveUser = () => {
  if (editingUser.value) {
    // 在实际应用中，这里应该调用API
    const index = userData.value.findIndex(u => u.id === editingUser.value.id)
    if (index !== -1) {
      userData.value[index] = { ...editingUser.value }
    }
    ElMessage.success('用户信息已更新')
    editingUser.value = null
  }
}

// 删除用户
const handleDeleteUser = (user) => {
  ElMessageBox.confirm(`确定要删除用户 ${user.name} 吗?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 在实际应用中这里应该是API调用
    userData.value = userData.value.filter(u => u.id !== user.id)
    ElMessage.success('用户已删除')
  }).catch(() => {})
}

// 退出登录
const logout = () => {
  localStorage.removeItem('isAuthenticated')
  localStorage.removeItem('role')
  localStorage.removeItem('userName')
  ElMessage.success('已退出登录')
  router.push('/')
}

// 权限检查
onMounted(() => {
  const storedRole = localStorage.getItem('role')
  if (storedRole !== 'admin') {
    ElMessage.error('您无权限访问管理员页面')
    router.replace('/')
  }
  
  // 添加登录成功消息
  if (localStorage.getItem('isAuthenticated') === 'true') {
    ElMessage.success(`管理员登录成功！欢迎回来，${userName.value}`)
  }
})
</script>

<style scoped>
.admin-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', Arial, sans-serif;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.admin-header h1 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.admin-user {
  display: flex;
  align-items: center;
  gap: 15px;
}

.admin-user span {
  font-size: 14px;
  color: #606266;
}

.admin-content {
  max-width: 1400px;
  margin: 20px auto;
  padding: 0 20px;
}

.admin-menu {
  margin-bottom: 20px;
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.admin-main {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  padding: 25px;
  min-height: calc(100vh - 200px);
}

/* 控制面板样式 */
.dashboard-view h2 {
  margin-top: 0;
  color: #303133;
}

.action-buttons {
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
  border-radius: 8px;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.action-card .card-content {
  text-align: center;
  width: 100%;
}

.action-card .card-content i {
  font-size: 48px;
  margin-bottom: 15px;
}

.action-card:nth-child(1) i {
  color: #67C23A;
}
.action-card:nth-child(2) i {
  color: #409EFF;
}

.action-card .card-content h3 {
  margin: 10px 0;
  color: #303133;
}

.action-card .card-content p {
  color: #606266;
  font-size: 14px;
}

/* 反馈管理样式 */
.feedback-view h2,
.users-view h2 {
  margin-top: 0;
  color: #303133;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 20px;
}

.user-search {
  display: flex;
  margin-bottom: 20px;
}

.back-btn {
  margin-bottom: 20px;
}

.feedback-detail {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #f8f9fa;
}

.feedback-content {
  padding: 15px;
  background-color: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  margin: 15px 0;
  min-height: 100px;
}

.user-edit {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #f8f9fa;
}
</style>
