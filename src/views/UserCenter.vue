<template>
    <div class="user-center-layout">
        <!-- 主体容器 -->
        <div class="main-container">
            <!-- 左侧区域 -->
            <div class="left-section">
                <div class="header-section">
                    <div class="top-row">
                        <!-- 头像显示 -->
                        <el-avatar :size="80" :src="user.avatarUrl" class="avatar" />
                        <div class="user-info">
                            <h2>{{ user.username }}</h2>
                        </div>
                        <p class="level-badge"><strong>等级：</strong>Lv.{{ user.level }}</p>
                        <div class="coins-section">
                            <el-button type="primary" class="coins-button" plain>
                                <strong>虚拟币：</strong>{{ user.coins }} 💰
                            </el-button>
                            <el-button type="primary" @click="handleSignIn" class="signin-button">
                                每日签到
                            </el-button>
                        </div>
                    </div>

                    <div class="document-row">
                        <el-button type="primary" @click="goToEditPage">编辑资料</el-button>
                    </div>

                    <div class="info-row">
                        <p><strong>类型：</strong>{{ user.Category }}</p>
                    </div>
                </div>

                <!-- 按钮区 -->
                <el-button type="primary" plain class="block-button" @click="goToMyResources">📦 我的资源</el-button>
                <el-button type="primary" plain class="block-button" @click="goToMyAchievements">🏆 我的成就</el-button>
                <el-button type="primary" plain class="block-button" @click="goToMyFriends">👥 我的好友</el-button>
            </div>

            <!-- 右侧区域 -->
            <div class="right-section">
                <div class="posts-container">
                    <h3>我的帖子</h3>
                    <div class="posts-list">
                        <div class="post-item" v-for="post in posts" :key="post.id">
                            <h4>{{ post.title }}</h4>
                            <p>{{ post.content }}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>


        <!-- 右下角反馈入口按钮 -->
        <el-tooltip content="点击这里反馈问题" placement="top">
            <el-button type="primary" class="feedback-button" @click="onFeedbackClick">
                💬 反馈入口
            </el-button>
        </el-tooltip>
    </div>
</template>

<script setup>

    import { ref, onMounted, watch } from 'vue'
    import { useRoute, useRouter } from 'vue-router' // 引入 router
    import { getCoinBalance, dailySignIn } from '@/api';
    import api from '../utils/axios'
    import { ElMessage } from 'element-plus'

    const editing = ref(false)
    const route = useRoute()
    const router = useRouter() // 初始化 router

    const user = ref({
        username: '',
        Id: '',
        Email: '',
        DateOfBirth: new Date(),
        Gender: '',
        PhoneNumber: '',
        Category: '',
        level: 8,
        coins: 0, // 先设为0，后面异步获取
        avatarUrl: ''
    })


    const posts = ref([
        { id: 1, title: '欢迎大家！', content: '这是我的第一个帖子，欢迎大家交流讨论。' },
        { id: 2, title: '分享技巧', content: '分享一个很实用的技巧，希望对大家有帮助。' },
        { id: 3, title: '求助', content: '遇到了一个问题，求教大家怎么解决。' },
        { id: 4, title: '闲聊', content: '今天心情不错，来这里聊聊天吧。' },
        { id: 5, title: '推荐好书', content: '最近看了一本书，非常推荐给大家。' },
        { id: 6, title: '学习记录', content: '这是今天的学习成果！。' },
    ])

    onMounted(async () => {
        
        let data = localStorage.getItem('user')
        if (!data || !data.userName) {
            const stored = localStorage.getItem('user')
            if (stored) {
                const parsed = JSON.parse(stored)
                if (parsed.Category=== 'admin') {
                localStorage.setItem('user', JSON.stringify(parsed))
                localStorage.setItem('isAuthenticated', 'true')
                localStorage.setItem('role', parsed.Category)
                localStorage.setItem('email', parsed.Email)

                router.push('/admin')
            }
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
                coins: 0, // 先设为0，后面异步获取
                avatarUrl: data.avatarUrl || ''
            }

            // 获取虚拟币余额
            try {
                const res = await api.get('/api/paying/coin-balance', { params: { userId: user.value.Id } });
                user.value.coins = res.data.coin;
            } catch (e) {
                user.value.coins = 0;
            }

            // 获取用户类型
            try {
                const response = await api.get('/api/paying/category', { params: { userId: user.value.Id } });
                user.value.Category = response.data.category;
            } catch (e) {
                console.error('获取用户类型失败：', e);
            }

            if(user.value.username===undefined)
            router.push('/')
        }
    })

    watch(() => route.fullPath, () => {
        const stored = localStorage.getItem('user')
        if (stored) {
            const data = JSON.parse(stored)
            user.value = {
                username: data.userName || data.username,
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

    function goToEditPage() {
        router.push({
            name: 'Editdocument',
            query: {
                id: user.value.Id,
                username: user.value.username,
                email: user.value.Email,
                gender: user.value.Gender,
                phone: user.value.PhoneNumber,
                category: user.value.Category,
                avatarUrl: user.value.avatarUrl
            }
        })
    }

    function onFeedbackClick() {
        alert('打开反馈入口')
    }

    function logout() {
        // 清除 localStorage 中的用户信息
        localStorage.removeItem('user')

        // 跳转到登录页
        router.push('/')
    }

    // 签到功能
    async function handleSignIn() {
        if (!user.value.Id) return;
        try {
            const res = await dailySignIn(user.value.Id);
            if (res.data && res.data.message) {
                ElMessage.success(res.data.message);
                // 更新虚拟币余额
                const coinRes = await api.get('/api/paying/coin-balance', { params: { userId: user.value.Id } });
                user.value.coins = coinRes.data.coin;
            }
        } catch (e) {
            ElMessage.error('签到失败，今日已签到');
        }
    }
    
    function goToMyFriends() {
        router.push('/user/friends')
    }
    function goToMyResources() {
        router.push('/user/resources')
    }
    
    function goToMyAchievements() {
        router.push('/user/achievements')
    }

</script>

<style scoped>
    .user-center-layout {
        width: 70%;
        min-height: 90vh;
        margin: 10px auto 30px auto;
        padding: 30px;
        background-color: #e6f7ff;
        border-radius: 20px;
    }

    .header-section {
        background-color: transparent;
        padding: 0;
        border-radius: 0;
        margin-bottom: 0;
        box-shadow: none;
    }

    .top-row {
        display: flex;
        flex-wrap: wrap; 
        align-items: center;
        gap: 12px;
    }

    /* 用户名容器 */
    .user-info {
        min-width: 100px;
        flex-shrink: 1;
    }

    /* 等级徽章 */
    .level-badge {
        background-color: #ff66b3;
        color: #fff;
        padding: 4px 12px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 14px;
        white-space: nowrap;
        flex-shrink: 0;
    }

    /* 虚拟币区域 */
    .coins-section {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
    }

    .coins-button {
        font-size: 14px;
        white-space: nowrap;
        flex-shrink: 0;
        border-radius: 6px;
        padding: 4px 12px;
    }

    .coins-button:hover {
        background-color: #ff66b3;
        color: white;
        border-color: #ff66b3;
    }

    .signin-button {
        font-size: 14px;
        padding: 6px 16px;
        border-radius: 6px;
        background-color: #409EFF;
        border-color: #409EFF;
        color: white;
        transition: all 0.3s;
        height: 32px;
    }

    .signin-button:hover {
        background-color: #66b1ff;
        border-color: #66b1ff;
    }

    .document-row {
        display: flex;
        align-items: center;
        margin-top: 20px;
        margin-bottom: 10px;
    }

    .user-info h2 {
        font-size: 24px;
        margin: 0;
        color: #000000;
    }

    .info-row {
        font-size: 16px;
        color: #606266;
        justify-content: flex-start;
        gap: 10px;
        text-align: left;
    }

    .divider {
        border: none;
        border-top: 1px solid #dcdfe6;
        margin: 20px 0;
    }

    .main-container {
        display: flex;
        gap: 40px;
        align-items: flex-start; 
        flex-wrap: wrap; 
    }

    /* 左侧区域 */
    .left-section {
        flex: 1.3;
        background-color: #fff;
        border-radius: 16px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        overflow: auto;
        height: 30%;
    }

    .block-button {
        width: auto !important;
        height: 70px !important;
        font-size: 16px;
        border: none;
        border-bottom: 1px solid #eee;
        border-radius: 0;
        color: #909399;
        background-color: #fff;
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        padding-left: 20px !important;
        padding-right: 0 !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        --el-button-padding-left: 20px;
        --el-button-padding-right: 0;
    }

        .block-button:hover,
        .block-button.active {
            color: #409EFF;
            background-color: #f5f7fa;
        }

    /* 右侧区域 */
    .right-section {
        flex: 1.7;
        height: 75vh;
        background-color: #fff;
        border-radius: 16px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    /* 滚动帖子容器 */
    .posts-container {
        display: flex;
        flex-grow: 1;
        flex-direction: column;
        height: 400px;
        border: 1px solid #dcdfe6;
        border-radius: 12px;
        overflow-y: auto;
        background-color: #fafafa;
        padding: 0;
        color: #000;
    }

        .posts-container h3 {
            position: sticky;
            top: 0;
            background-color: #fafafa;
            margin: 0;
            padding: 12px 16px;
            font-size: 20px;
            font-weight: 600;
            border-bottom: 1px solid #dcdfe6;
            z-index: 10;
        }

    .posts-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
    }

    .post-item {
        background: #fff;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 1px 4px rgb(0 0 0 / 0.1);
    }

        .post-item h4 {
            margin: 0 0 6px 0;
            font-size: 18px;
            color: #333;
        }

        .post-item p {
            margin: 0;
            color: #666;
            font-size: 14px;
        }

    /* 右下角反馈按钮 */
    .feedback-button {
        position: fixed;
        right: 30px;
        bottom: 30px;
        z-index: 1000;
        min-width: 120px;
        height: 50px;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        gap: 8px;
        padding: 0 16px;
    }

    .avatar {
        width: 60px !important;
        height: 60px !important;
        border-radius: 50% !important;
        object-fit: cover;
        flex-shrink: 0; 
    }

    .logout-button {
        margin: auto auto 0 auto;
        width: 80%;
        height: 40px;
        font-size: 16px;
        color: #f56c6c;
        border-color: #f56c6c;
    }

        .logout-button:hover {
            background-color: #f56c6c;
            color: white;
        }


</style>

