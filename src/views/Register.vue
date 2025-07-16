<template>
  <div class="register-container">
    <div class="register-box">
      <h2 class="register-title">注册账号</h2>

      <!-- 第一级页面：邮箱 + 验证码 -->
      <el-form
        v-if="step === 1"
        ref="emailFormRef"
        :model="emailForm"
        :rules="emailRules"
        label-position="top"
        class="register-form"
      >
        <el-form-item label="邮箱地址" prop="email">
          <el-input v-model="emailForm.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>

        <el-form-item label="验证码" prop="code">
          <el-input
            v-model="emailForm.code"
            placeholder="请输入验证码"
            style="width: 70%; margin-right: 10px"
          ></el-input>
          <el-button @click="sendCode" :disabled="codeSent">{{ codeSent ? '已发送(' + countdown + 's)' : '发送验证码' }}</el-button>
        </el-form-item>

        <div class="form-actions">
          <el-button type="primary" @click="verifyCode">下一步</el-button>
          <el-button type="text" @click="goBackToLogin">返回登录</el-button>
        </div>
      </el-form>

      <!-- 第二级页面：用户信息 -->
      <el-form
        v-else
        ref="infoFormRef"
        :model="infoForm"
        :rules="infoRules"
        label-position="top"
        class="register-form"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="infoForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input v-model="infoForm.password" type="password" placeholder="请输入密码" show-password></el-input>
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="infoForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password></el-input>
        </el-form-item>

        <el-form-item label="性别" prop="gender">
          <el-select v-model="infoForm.gender" placeholder="请选择性别">
            <el-option label="男" value="male" />
            <el-option label="女" value="female" />
            <el-option label="不愿透露" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="生日" prop="birthday">
          <!-- 添加日期格式化 -->
          <el-date-picker 
            v-model="infoForm.birthday" 
            type="date" 
            placeholder="选择日期" 
            style="width: 100%;"
            value-format="YYYY-MM-DD" />
        </el-form-item>

        <el-form-item label="电话号码" prop="phone">
          <el-input v-model="infoForm.phone" placeholder="请输入电话号码"></el-input>
        </el-form-item>

        <div class="form-actions">
          <el-button type="primary" @click="submitRegister">注册</el-button>
          <el-button type="text" @click="step = 1">上一步</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const step = ref(1)
const codeSent = ref(false)
const countdown = ref(60)
const emailForRegister = ref('')  // 存储验证通过的邮箱

const emailFormRef = ref(null)
const infoFormRef = ref(null)

const emailForm = reactive({
  email: '',
  code: ''
})

const infoForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  gender: '',
  birthday: '',
  phone: ''
})

const emailRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

const infoRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== infoForm.password) {
          callback(new Error('两次密码输入不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  birthday: [{ required: true, message: '请选择生日', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码', trigger: 'blur' }
  ]
}

const sendCode = async () => {
  if (!emailForm.email) {
    ElMessage.warning('请先输入邮箱地址')
    return
  }

  try {
    const response = await axios.post('https://localhost:7071/api/user/send-verification-code', {
      email: emailForm.email
    })

    // 接口调用成功
    ElMessage.success(response.data || '验证码已发送至邮箱')
    codeSent.value = true

    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
        codeSent.value = false
        countdown.value = 60
      }
    }, 1000)
  } catch (error) {
    // 接口失败
    console.error(error)
    ElMessage.error(error.response?.data || '发送验证码失败')
  }
}

const verifyCode = async () => {
  // 表单字段是否填写
  if (!emailForm.email || !emailForm.code) {
    ElMessage.warning('请填写邮箱和验证码')
    return
  }

  try {
    const response = await axios.post('https://localhost:7071/api/user/verify-code', {
      email: emailForm.email,
      code: emailForm.code
    })

    // 验证成功
    if (response?.status === 200) {
      ElMessage.success(response.data || '验证码验证成功');
      // 保存验证通过的邮箱
      emailForRegister.value = emailForm.email;
      step.value = 2;
    }
  } catch (error) {
    console.error(error)
    if (error.response?.status === 400) {
      ElMessage.error(error.response.data || '验证码错误')
    } else {
      ElMessage.error('服务器错误，请稍后再试')
    }
  }
}

// 修改后的注册提交方法
const submitRegister = async () => {
  try {
    // 验证表单
    await infoFormRef.value.validate()
    
    // 准备注册数据
    const registerData = {
      UserName: infoForm.username,
      Password: infoForm.password,
      Email: emailForRegister.value,  // 使用第一步验证的邮箱
      Gender: infoForm.gender,
      PhoneNumber: infoForm.phone,
      DateOfBirth: infoForm.birthday, // 已经是YYYY-MM-DD格式
      PasswordVerify: infoForm.confirmPassword
    }
    
    // 调用注册API
    const response = await axios.post(
      'https://localhost:7071/api/user/register', 
      registerData
    )
    
    // 处理响应
      ElMessage.success('注册成功')
      // 注册成功后跳转到登录页面
      router.push('/account')
    
  } catch (error) {
    console.error('注册错误:', error)
    
    // 错误处理
    if (error.response) {
      // 处理400错误（客户端错误）
      if (error.response.status === 400) {
        // 显示后端返回的具体错误信息
        ElMessage.error(error.response.data || '注册失败，请检查输入')
      } 
      // 处理500错误
      else if (error.response.status === 500) {
        ElMessage.error('服务器内部错误，请稍后再试')
      }
    } 
    // 处理网络错误
    else if (error.request) {
      ElMessage.error('网络错误，请检查您的连接')
    } 
    // 其他错误
    else {
      ElMessage.error('注册过程中发生未知错误')
    }
  }
}

const goBackToLogin = () => {
  router.push('/account')
}
</script>


<style scoped>
    .register-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 20px;
    background-color: transparent;
    }

    .register-box {
    width: 600px;
    padding: 50px 40px;
    background-color: #fff;
    border-radius: 16px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
    }

    .register-title {
    text-align: center;
    font-size: 28px;
    color: #303133;
    margin-bottom: 30px;
    }

    .register-form {
    background-color: transparent;
    }

    .form-actions {
    display: flex;
    justify-content: space-between;
    margin-top: 20px;
    }

    :deep(.el-form-item) {
    background-color: transparent;
    margin-bottom: 20px;
    }

    :deep(.el-input__wrapper) {
    background-color: #fff;
    box-shadow: 0 0 0 1px #dcdfe6 inset;
    }

    :deep(.el-form-item__label) {
    padding-bottom: 8px;
    color: #606266;
    font-size: 14px;
    font-weight: normal;
    }
</style>