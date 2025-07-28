<template>
  <el-card class="card" shadow="hover">
    <div id = "welcome">Welcome to ALLEN</div>
    <p v-if="backendMsg">{{ backendMsg }}</p>
    <div class="actions">
      <el-button type="primary" @click="goModule('vocabulary')">Word Learning</el-button>
      <el-button type="success" @click="goModule('grammar')">Reading</el-button>
      <el-button type="warning" @click="goModule('listening')">Listening Practice</el-button>
    </div>
    <div class="api-demo">
      <el-button type="info" @click="callBackend">调用后端</el-button>
    </div>
  </el-card>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'

export default defineComponent({
  name: 'Home',
  setup() {
    const backendMsg = ref<string>('')

    const goModule = (module: string) => {
      console.log(`跳转到 ${module} 模块`)
      // 此处可以调用 router.push({ name: module }) 进行实际路由跳转
    }

    const callBackend = async () => {
      try {
        const response = await fetch('https://localhost:7071/api/english/hello')
        const result = await response.json()
        backendMsg.value = result.message
      } catch (error) {
        console.error('调用后端出错：', error)
        backendMsg.value = '调用后端出错'
      }
    }

    return {
      goModule,
      callBackend,
      backendMsg
    }
  }
})
</script>

<style scoped>
.card {
  width: 90%;
  max-width: 600px;
  margin: 0 auto;
  padding: 2vh 2vw;
  text-align: center;
  background: #fff;
}

#welcome {
  margin-bottom: 2vh;
  font-size: calc(24px + 1vw);
  font-weight:800;
  color: #ff66b3;
}

.card p {
  margin-bottom: 3vh;
  font-size: calc(14px + 0.5vw);
  color: #606266;
}

.actions {
  display: flex;
  justify-content: space-around;
  margin-bottom: 1.5rem;
}

.api-demo {
  margin-top: 20px;
}
</style>
