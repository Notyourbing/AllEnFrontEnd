<template>
    <el-menu

      class="navbar"
      mode="horizontal"
      background-color="#e6f7ff"  
      text-color="#333"           
      active-text-color="#ff66b3"
      :default-active="activeIndex"
      @select="onSelect"
    >
      <el-menu-item index="/">Home</el-menu-item>
      <el-menu-item index="/word_learning">Word</el-menu-item>
      <el-menu-item index="/read_learning">Reading</el-menu-item>
      <el-menu-item index="/oral_practice">Oral</el-menu-item>
      <el-menu-item index="5">Account</el-menu-item>
    </el-menu>
  </template>
  
  <script lang="ts">
  import { defineComponent, ref, onMounted } from 'vue'
  import {useRoute, useRouter} from 'vue-router'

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
      return { onSelect, activeIndex };
    }

  })
  </script>
  
  <style scoped>
  .navbar {
    width: 100%;
  }
  </style>
  