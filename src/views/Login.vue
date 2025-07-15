<template>
  <div class="wrapped">
    <div class="login-box">
      <h2 class="login-title">个人中心登录</h2>
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        label-position="top"
        class="login-form"
      >
        <el-form-item label="用户邮箱" prop="email">
          <el-input
            v-model="loginForm.email"
            placeholder="请输入邮箱"
            type="email"
          />
        </el-form-item>

        <el-form-item label="用户密码" prop="password">
          <el-input
            v-model="loginForm.password"
            placeholder="请输入密码"
            type="password"
            show-password
          />
        </el-form-item>

        <div class="action-buttons">
          <el-button type="text" @click="handleRegister">注册账号</el-button>
          <el-button type="text" @click="handleForgotPassword">找回密码</el-button>
        </div>

        <el-button
          type="primary"
          class="login-btn"
          @click="handleLogin"
          :loading="loading"
        >
          登录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const loginForm = ref({
  email: '',
  password: ''
})

const loginRules = ref({
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址',trigger: ['blur', 'change'] }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ]
})

const loading = ref(false)
const loginFormRef = ref(null)

import axios from 'axios'

const handleLogin = () => {
  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const response = await axios.post('/api/user/login', {
          email: loginForm.value.email,
          password: loginForm.value.password
        })

        const data = response.data

        // 保存角色和用户名等信息到 localStorage
        localStorage.setItem('isAuthenticated', 'true')
        localStorage.setItem('role', data.category)  // 例如 'admin' 或 'user'
        localStorage.setItem('userName', data.userName)

        ElMessage.success(data.message || '登录成功')

        // 根据身份跳转并打印调试信息
      console.log('登录身份信息：', data.category);

        if (data.category === 'admin') {
          console.log('已识别为管理员身份，跳转至 /admin 页面');
          router.push('/admin');
        } else {
          console.log('非管理员身份，跳转至 / 页面');
           router.push('/');
        }

      } catch (error) {
        if (error.response?.status === 401) {
          ElMessage.error('用户名或密码错误')
        } else {
          ElMessage.error('服务器错误，请稍后再试')
        }
      } finally {
        loading.value = false
      }
    }
  })
}


const handleRegister = () => {
  router.push('/register')
}

const handleForgotPassword = () => {
  router.push('/forgot-password')
}
</script>

<style scoped>
.wrapped {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
  padding: 20px;
  background-color: #f5f7fa;
  background-image: linear-gradient(120deg, #fdfbfb 0%, #ebedee 100%);
}

.login-box {
  width: 420px;
  padding: 40px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 6px 18px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.login-box:hover {
  box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.login-title {
  margin-bottom: 30px;
  text-align: center;
  color: #303133;
  font-size: 24px;
  font-weight: 500;
}

.login-form {
  margin-top: 20px;
}

.action-buttons {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.login-btn {
  width: 100%;
  margin-top: 10px;
  height: 44px;
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .wrapped {
    padding: 10px;
  }
  
  .login-box {
    width: 100%;
    padding: 30px 20px;
  }
}
</style>