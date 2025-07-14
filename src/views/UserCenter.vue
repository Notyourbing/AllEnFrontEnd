<template>
    <div class="user-center">
        <!-- 头像和基本信息 -->
        <div class="header-section">
            <el-avatar :size="80" src="" class="avatar"></el-avatar>
            <div class="user-info">
                <h2>{{ user.username }}</h2>
                <span class="user-type">{{ user.type }}</span>
                <el-button type="primary" @click="editing = !editing">
                    {{ editing ? '保存资料' : '编辑资料' }}
                </el-button>
            </div>
        </div>

        <!-- 编辑区域 -->
        <el-form :model="form" label-width="80px" class="edit-form" v-if="editing">
            <el-form-item label="用户名">
                <el-input v-model="form.username" />
            </el-form-item>

            <el-form-item label="性别">
                <el-select v-model="form.gender" placeholder="请选择">
                    <el-option label="男" value="male" />
                    <el-option label="女" value="female" />
                    <el-option label="其他" value="other" />
                </el-select>
            </el-form-item>

            <el-form-item label="生日">
                <el-date-picker v-model="form.birthday" type="date" placeholder="选择日期" />
            </el-form-item>

            <el-form-item label="电话">
                <el-input v-model="form.phone" />
            </el-form-item>

            <el-form-item label="修改密码">
                <el-button type="text" @click="handleChangePassword">修改密码</el-button>
            </el-form-item>
        </el-form>

        <!-- 静态信息展示 -->
        <div class="static-info">
            <el-card shadow="hover">
                <p><strong>等级：</strong>Lv.{{ user.level }}</p>
                <p><strong>资源数：</strong>{{ user.resources }}</p>
                <p><strong>好友数：</strong>{{ user.friends }}</p>
                <p><strong>成就：</strong>{{ user.achievements }}</p>
                <p><strong>虚拟币：</strong>{{ user.coins }} 💰</p>
                <p><strong>反馈入口：</strong> <el-button type="text" @click="handleFeedback">去反馈</el-button></p>
            </el-card>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 用户信息数据
const user = ref({
  username: '默认用户',
  type: '普通用户',
  level: 5,
  resources: 12,
  friends: 8,
  achievements: 3,
  coins: 350
})

// 可编辑的表单数据
const form = ref({
  username: user.value.username,
  gender: '',
  birthday: '',
  phone: ''
})

// 编辑状态控制
const editing = ref(false)

const handleChangePassword = () => {
  router.push('/forgot-password')
}

const handleFeedback = () => {
  router.push('/feedback')
}
</script>

<style scoped>
    .user-center {
        max-width: 1600px;
        margin: 30px auto;
        padding: 50px;
        background-color: #ffffff; 
        border-radius: 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    .header-section {
        display: flex;
        align-items: center;
        margin-bottom: 20px;
    }

    .avatar {
        margin-right: 20px;
        border: 3px solid #fff;
        box-shadow: 0 0 8px rgba(255, 102, 179, 0.4); 
    }

    .user-info h2 {
        margin: 0;
        font-size: 24px;
        color: #ff66b3; 
    }

    .user-type {
        font-size: 14px;
        color: #409EFF; 
        margin-right: 10px;
    }

    .edit-form {
        background-color: #ffffff;
        padding: 20px;
        border-radius: 12px;
        margin-bottom: 30px;
        border: 1px solid #e0e0e0;
    }

    .static-info el-card {
        background-color: #ffffff;
        border-radius: 12px;
    }

    .static-info p {
        font-size: 16px;
        margin: 8px 0;
        color: #606266;
    }

    .el-button--primary {
        background-color: #409EFF;
        border-color: #409EFF;
        color: white;
    }

        .el-button--primary:hover {
            background-color: #66b1ff;
            border-color: #66b1ff;
        }

</style>
