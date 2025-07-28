<template>
  <div class="admin-container">
    <div class="admin-header">
      <div class="admin-title-box">
      <h1>系统管理控制台</h1>
      <div class="admin-user">
        <span>欢迎，{{ userName }} ({{ role }})</span>
        </div>
        
      </div>
    </div>
    
    <div class="admin-content">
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
      
      <div class="admin-section">
      <div class="admin-main">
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
        
        <div v-if="currentView === 'feedback'" class="feedback-view">
          <h2>用户反馈管理</h2>
          <el-button @click="currentView = 'dashboard'" class="back-btn">
            <i class="el-icon-back"></i> 返回控制面板
          </el-button>
          
          <el-table :data="feedbackData" style="width: 100%" class="feedback-table">
            <el-table-column prop="id" label="ID" width="230"align="center"
  header-align="center"></el-table-column>
            <el-table-column prop="user" label="用户" width="100"align="center"
  header-align="center"></el-table-column>
            <el-table-column prop="content" label="反馈内容" width="200"align="center"
  header-align="center"></el-table-column>
            <el-table-column prop="date" label="提交时间" width="200"align="center"
  header-align="center"></el-table-column>
            <el-table-column label="状态" width="120"align="center"
  header-align="center">
              <template #default="scope">
                <el-tag :type="scope.row.status === '已处理' ? 'success' : 'warning'">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" align="center" header-align="center">
  <template #default="scope">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
      <el-button 
        size="small" 
        style="width: 120px; text-align: center;margin: 0;" 
        @click="handleViewFeedback(scope.row)"
      >
        查看详情
      </el-button>
      <el-button 
        v-if="scope.row.status === '待处理'" 
        size="small" 
        type="primary" 
        style="width: 120px; text-align: center;margin: 0;" 
        @click="handleResolveFeedback(scope.row)"
      >
        标记为已处理
      </el-button>
    </div>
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
        
        <div v-if="currentView === 'users'" class="users-view">
          <h2>用户账户管理</h2>
          <div class="user-header">
            <el-button @click="currentView = 'dashboard'" class="back-btn">
              <i class="el-icon-back"></i> 返回控制面板
            </el-button>
            <el-button type="primary" @click="fetchUsers">
              <i class="el-icon-refresh"></i> 刷新数据
            </el-button>
          </div>
          
          <div class="user-search">
            <el-input
              v-model="searchUser"
              placeholder="搜索用户（用户名/邮箱）"
              prefix-icon="el-icon-search"
              style="width: 300px; margin-right: 15px;"
              @keyup.enter="fetchUsers"
            ></el-input>
            <el-button type="primary" @click="fetchUsers">搜索</el-button>
          </div>
          
          <el-table 
            :data="userData" 
            v-loading="loadingUsers"
            style="width: 100%" 
            class="user-table"
          >
            <el-table-column prop="id" label="ID" width="330"align="center"
  header-align="center"></el-table-column>
            <el-table-column prop="userName" label="用户名" width="80"align="center"
  header-align="center"></el-table-column>
            <el-table-column prop="email" label="邮箱" width="150"align="center"
  header-align="center"></el-table-column>
            <el-table-column label="角色" width="100"align="center"
  header-align="center">
              <template #default="scope">
                <el-tag :type="scope.row.category === 'admin' ? 'danger' : 'primary'">
                  {{ scope.row.category === 'admin' ? '管理员' : '普通用户' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="dateOfBirth" label="生日" width="120"align="center"
  header-align="center">
              <template #default="scope">
                {{ formatDate(scope.row.dateOfBirth) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80"align="center"
  header-align="center">
              <template #default="scope">
                <el-tag :type="scope.row.active ? 'success' : 'danger'">
                  {{ scope.row.active ? '登录' : '未登录' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150"align="center"
  header-align="center">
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
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="userPagination.currentPage"
              v-model:page-size="userPagination.pageSize"
              :total="userPagination.total"
              :page-sizes="[5, 10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchUsers"
              @current-change="fetchUsers"
            />
          </div>
          
          <el-dialog 
            v-model="editDialogVisible" 
            title="编辑用户" 
            width="500px"
          >
            <el-form 
              :model="editingUser" 
              label-width="100px"
              v-loading="savingUser"
            >
              <el-form-item label="用户ID">
                <el-input v-model="editingUser.id" disabled></el-input>
              </el-form-item>
              <el-form-item label="用户名">
                <el-input v-model="editingUser.userName"></el-input>
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input v-model="editingUser.email"></el-input>
              </el-form-item>
              <el-form-item label="角色">
                <el-select v-model="editingUser.category">
                  <el-option label="管理员" value="admin"></el-option>
                  <el-option label="普通用户" value="user"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="状态">
                <el-switch
                  v-model="editingUser.active"
                  active-text="登录"
                  inactive-text="未登录"
                ></el-switch>
              </el-form-item>
            </el-form>
            <template #footer>
              <el-button @click="editDialogVisible = false">取消</el-button>
              <el-button 
                type="primary" 
                @click="saveUser"
                :loading="savingUser"
              >
                保存
              </el-button>
            </template>
          </el-dialog>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'  
import { useRoute,useRouter } from 'vue-router' // 引入 router

const route = useRoute()
const router = useRouter()


// 定义API基础路径
const USERS_API = '/api/admin'

const currentView = ref('dashboard')
const userName = ref(localStorage.getItem('username') || '管理员')
const role = ref(localStorage.getItem('role') || 'unknown')

const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

const user = ref({
  username: '',
  Id: '',
  Email: '',
  DateOfBirth: new Date(),
  Gender: '',
  PhoneNumber: '',
  Category: '',
  level: 8,
  coins: 1500,
  avatarUrl: ''
})


const handleMenuSelect = (view) => {
  currentView.value = view
  if (view === 'users') {
    fetchUsers()
  }
}

const feedbackData = ref([
  { id: 12316546465616645154684, user: '张三', content: '学习模块加载太慢了，希望能优化', date: '2023-10-15 14:30', status: '待处理' },
  { id: 21565186456156161651516561618618, user: '李四', content: '单词发音功能有问题', date: '2023-10-16 09:15', status: '已处理' },
  { id: 315615161686156116168446, user: '王五', content: '建议增加更多练习题目', date: '2023-10-17 16:45', status: '待处理' },
  { id: 4597237537859785389597927529, user: '赵六', content: '账户登录有问题', date: '2023-10-18 11:20', status: '待处理' },
])

const selectedFeedback = ref(null)

const handleViewFeedback = (feedback) => {
  selectedFeedback.value = feedback
}

const handleResolveFeedback = (feedback) => {
  feedback.status = '已处理'
  ElMessage.success(`已处理反馈 #${feedback.id}`)
}

// 用户数据相关逻辑
const userData = ref([])
const searchUser = ref('')
const loadingUsers = ref(false)
const userPagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const editingUser = ref(null)
const editDialogVisible = ref(false)
const savingUser = ref(false)

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 获取用户列表
const fetchUsers = async () => {
  try {
    loadingUsers.value = true
    const params = {
      page: userPagination.value.currentPage,
      limit: userPagination.value.pageSize
    }
    
    if (searchUser.value) {
      params.search = searchUser.value
    }
    
    const response = await axios.get(`${USERS_API}/users`, {
      params,
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    
    userData.value = response.data.map(user => ({
      ...user,
      active: user.isActive === 1, // 将整数转换为布尔值
      
    }))
    
    // 更新分页总数
    userPagination.value.total = userData.value.length
  } catch (error) {
    if (error.response?.status === 401) {
      ElMessage.error('认证失败，请重新登录')
      logout()
    } else {
      ElMessage.error(error.response?.data?.message || '获取用户数据失败')
    }
  } finally {
    loadingUsers.value = false
  }
}

// 打开编辑对话框
const handleEditUser = (user) => {
  // 创建编辑对象的副本
  editingUser.value = { ...user }
  editDialogVisible.value = true
}

// 保存用户信息
const saveUser = async () => {
  try {
    savingUser.value = true
    
    const updateData = {
      UserName: editingUser.value.userName,
      Email: editingUser.value.email,
      Category: editingUser.value.category,
      IsActive: editingUser.value.active ? 1 : 0
    };
    
    await axios.put(
      `${USERS_API}/users/${editingUser.value.id}`,
      updateData, 
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    
    ElMessage.success('用户信息已更新')
    
    // 更新本地数据
    const index = userData.value.findIndex(u => u.id === editingUser.value.id)
    if (index !== -1) {
      userData.value[index] = {
        ...editingUser.value,
        // 保持active字段的布尔值
      }
    }
    
    editDialogVisible.value = false
  } catch (error) {
    if (error.response?.status === 401) {
      ElMessage.error('认证失败，请重新登录')
      logout()
    } else {
      ElMessage.error(error.response?.data?.message || '保存用户信息失败')
    }
  } finally {
    savingUser.value = false
  }
}

// 删除用户（使用邮箱）
const handleDeleteUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要永久删除用户 "${user.username}" 吗?`,
      '警告',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await axios.delete(`${USERS_API}/users/${user.email}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    userData.value = userData.value.filter(u => u.email !== user.email)
    ElMessage.success(`用户 "${user.username}" 已删除`)
  } catch (error) {
    if (error === 'cancel') return
    
    if (error.response?.status === 401) {
      ElMessage.error('认证失败，请重新登录')
      logout()
    } else {
      ElMessage.error(error.response?.data?.message || '删除用户失败')
    }
  }
}

onMounted(() => {
  window.addEventListener('unload', handlePageUnload)
  let data = route.query
        if (!data || !data.userName) {
            const stored = localStorage.getItem('user')
            if (stored) {
                data = JSON.parse(stored)
            }
        }

        // 初始化 user 数据
        if (data) {
            user.value = {
                username: data.userName,
                Id: data.Id,
                Email: data.Email || '',
                DateOfBirth: new Date(data.DateOfBirth),
                Gender: data.Gender || '',
                PhoneNumber: data.PhoneNumber || '',
                Category: data.Category || '',
                level: parseInt(data.level || 0),
                coins: parseInt(data.coins || 0),
                avatarUrl: data.avatarUrl || ''
            }
          }
})

const handlePageUnload = () => {
  const AEmail = localStorage.getItem('email')
  if (!AEmail) return
}

</script>

<style scoped>


.admin-container {
   background-color: #ffffff00;
  border-radius: 12px;
  padding: 30px;
  width: 60%;
  margin: 40px auto;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px 20px;
  border-bottom: 1px solid #ebeef5;
}

.admin-title-box {
  background-color: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  width: 100%;  
  margin: 0 auto;        
  display: flex;
  flex-direction: column; 
  align-items: center;    
  text-align: center;
  box-sizing: border-box;
}

.admin-user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-content {
  margin-top: 20px;
  margin: 0 auto;
}

.admin-menu {
  margin-bottom: 20px;
   border-radius: 12px;
}

.admin-section {
  width: 100%;
  display: flex;
  justify-content: center;
}

.admin-main {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
}

.dashboard-view h2 {
  width: 100%;
  margin-bottom: 15px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 30px;
}

.action-card {
  width: 100%;
  cursor: pointer;
  transition: transform 0.3s;
}

.action-card:nth-child(1) {
  background-color: #fffbfe; 
}

.action-card:nth-child(2) {
  background-color: #fff6fc; 
}

.action-card:hover {
  transform: translateY(-5px);
}

.card-content {
  text-align: center;
  padding: 20px;
}

.card-content i {
  font-size: 48px;
  color: #409EFF;
  margin-bottom: 15px;
}

.feedback-view, .users-view {
  position: relative;
}

.back-btn {
  margin-bottom: 20px;
}

.feedback-detail {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #fafafa;
}

.feedback-content {
  padding: 10px;
  background-color: white;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  margin: 0px 0 20px;
  min-height: 100px;
}

.user-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.user-search {
  display: flex;
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>