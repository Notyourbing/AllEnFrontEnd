<template>
    <div class="navbar-container">
        <el-menu class="navbar"
                 mode="horizontal"
                 background-color="#e6f7ff"
                 text-color="#333"
                 active-text-color="#ff66b3"
                 :default-active="activeIndex"
                 @select="onSelect">
            <el-menu-item index="/">Home</el-menu-item>
            <el-menu-item index="/word_learning">Word</el-menu-item>
            <el-menu-item index="/read_learning">Reading</el-menu-item>
            <el-menu-item index="/oral_practice">Oral</el-menu-item>
            <el-menu-item index="/user_center">UserCenter</el-menu-item>
        </el-menu>

        <!-- 退出按钮：固定在导航栏右侧 -->
        <el-button class="logout-btn" type="danger" size="small" plain @click="logout">
            退出登录
        </el-button>
    </div>
</template>
  
<script lang="ts">
    import { defineComponent, ref, onMounted } from 'vue'
    import {useRoute, useRouter} from 'vue-router'
    import axios from 'axios'
    import { ElMessage } from 'element-plus'

    export default defineComponent({
    name: 'NavBar',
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
            localStorage.removeItem('user');
            router.push('/account');
            ElMessage.error("用户邮箱不存在，无法退出");
            return;
        }

        // 调用后端接口
        const res = await axios.post('/api/User/logout', null, {
            params: { email }
        });

        if (res.status === 200) {
            ElMessage.success("退出成功");
        }

    } catch (err) {
        console.error(err);
        ElMessage.error("退出时出现错误");
    } finally {
        // 无论请求成功与否都清除本地缓存并跳转
        localStorage.removeItem('user');
        localStorage.clear();
        router.push('/account');
    }
    };

    return { onSelect, activeIndex, logout }
    }


  })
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
  