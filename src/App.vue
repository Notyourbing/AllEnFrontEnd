<template>
  <div id="app">
    <!-- 导航栏组件 -->
    <NavBar />
    <!-- 主体内容区域，采用 Flex 布局居中 -->
    <main>
      <router-view />
    </main>
    <!-- 页脚区域 -->
    <footer>
      <p>&copy; 2025 English Learning Web</p>
    </footer>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import NavBar from './components/NavBar.vue'

export default defineComponent({
  name: 'App',
  components: {
    NavBar
  }
})
</script>

<style>
/* 整体背景使用淡粉色 */
#app {
  display: flex;
  flex-direction: column;
  padding: 0px;
  min-width: 100vw;
  min-height: 100vh;
  background: #ffe6e6;
}

/* 主体区域使用浅蓝色背景 */
main {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  background-color: #e6f7ff;
}

/* 页脚背景与整体风格保持一致 */
footer {
  text-align: center;
  padding: 1rem;
  background-color: #ffe6e6;
}
</style>
