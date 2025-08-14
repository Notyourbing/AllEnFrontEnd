<template>
  <el-card class="card" shadow="hover">
    <div id = "welcome">Welcome to ALLEN</div>
    <p v-if="backendMsg">{{ backendMsg }}</p>
    <div class="actions">
      <el-button type="primary" @click="goModule('vocabulary')">Word Learning</el-button>
      <el-button type="success" @click="goModule('grammar')">Reading</el-button>
      <el-button type="warning" @click="goModule('listening')">Listening Practice</el-button>
      <el-button type="danger" @click="goModule('adventure')" class="adventure-btn">
        🗺️ Adventure Path
      </el-button>
    </div>
    <div class="api-demo">
      <el-button type="info" @click="callBackend">调用后端</el-button>
    </div>
  </el-card>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'Home',
  setup() {
    const backendMsg = ref<string>('')
    const router = useRouter()

    const goModule = (module: string) => {
      console.log(`跳转到 ${module} 模块`)
      
      // 根据模块类型进行路由跳转
      switch(module) {
        case 'vocabulary':
          router.push('/word_learning')
          break
        case 'grammar':
          router.push('/read_learning')
          break
        case 'listening':
          router.push('/listening_practice')
          break
        case 'adventure':
          router.push('/adventure')
          break
        default:
          console.log('未知模块')
      }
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
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-bottom: 1.5rem;
}

.actions .el-button {
  margin: 5px;
}

.adventure-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
}

.adventure-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.api-demo {
  margin-top: 20px;
}
</style>
