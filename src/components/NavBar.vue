<template>
    <div class="navbar-container">
        <el-menu class="navbar"
                 mode="horizontal"
                 background-color="#e6f7ff"
                 text-color="#333"
                 active-text-color="#ff66b3"
                 :default-active="activeIndex"
                 @select="onSelect">
            <el-menu-item index="/home">Home</el-menu-item>
            <el-menu-item index="/word_learning">Word</el-menu-item>
            <el-menu-item index="/read_learning">Reading</el-menu-item>
            <el-menu-item index="/oral_practice">Oral</el-menu-item>
            <el-menu-item index="/listening_practice">Listening</el-menu-item>
            <!-- 新增学习计划入口 -->
            <el-menu-item index="/study-plans">Study Plans</el-menu-item>
            <el-menu-item index="/learningresources">Resources</el-menu-item>
            <el-menu-item index="/leaderboard">Leaderboard</el-menu-item>
            <el-menu-item index="/user_center">UserCenter</el-menu-item>
        </el-menu>

        <!-- 退出按钮：固定在导航栏右侧 -->
        <el-button class="logout-btn" type="danger" size="small" plain @click="logout">
            退出登录
        </el-button>
    </div>
</template>

<script lang="ts">
    import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import axios from 'axios'
    import { ElMessage } from 'element-plus'
    import { Trophy } from '@element-plus/icons-vue'

    export default defineComponent({
        name: 'NavBar',
        components: {
            Trophy
        },
        setup() {
            const router = useRouter();
            const route = useRoute();

            // 用于高亮当前路由
            const activeIndex = ref(route.path);

            // 监听路由变化，更新选中状态
            onMounted(() => {
                activeIndex.value = route.path;
            });

            const onSelect = (index: string) => {
                if (index !== route.path) {
                    router.push(index);
                    activeIndex.value = index;
                }
            };

            const logout = async () => {
                try {
                    const user = JSON.parse(localStorage.getItem('user') || '{}');
                    const email = user?.Email;

                    if (!email) {
                        ElMessage.error("用户邮箱不存在，无法退出");
                        return;
                    }

                    // 调用后端接口，退出登录
                    const res = await axios.post('/api/User/logout', null, {
                        params: { email }
                    });

                    if (res.status === 200) {
                        ElMessage.success("退出成功");
                    }

                } catch (err) {
                    console.error(err);
                    ElMessage.error("退出时出现错误，请稍后再试");
                } finally {
                    // 清除本地存储中的用户信息和认证信息
                    localStorage.removeItem('user');
                    localStorage.removeItem('isAuthenticated');
                    localStorage.removeItem('role');
                    localStorage.removeItem('token');  // 也清除 token

                    // 跳转到登录页面
                    router.push('/');
                }
            };

            // 在页面关闭时调用后端注销
            const sendLogoutRequest = async () => {
                try {
                    const user = JSON.parse(localStorage.getItem('user') || '{}');
                    const email = user?.Email;

                    if (!email) return;

                    // 调用后端注销 API
                    const res = await axios.post('/api/User/logout', null, {
                        params: { email }
                    });

                    if (res.status === 200) {
                        console.log('Logout request sent successfully');
                    }
                } catch (err) {
                    console.error('Error during logout request:', err);
                }
            };

            // 在组件加载时注册事件，页面关闭时发送注销请求
            onMounted(() => {
                window.addEventListener('beforeunload', sendLogoutRequest);
            });

            // 清理事件监听器
            onBeforeUnmount(() => {
                window.removeEventListener('beforeunload', sendLogoutRequest);
            });

            return {
                onSelect,
                activeIndex,
                logout
            };
        }
    });
</script>

<style scoped>
    .navbar-container {
        position: relative;
    }

    .navbar {
        width: 100%;
    }

    .logout-btn {
        position: absolute;
        right: 80px;
        top: 10px;
        z-index: 10;
        font-size: 16px;
        height: 36px;
        padding: 0 20px;
    }
</style>