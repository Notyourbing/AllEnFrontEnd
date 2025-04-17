<template>
    <el-menu
      default-active="1"
      class="navbar"
      mode="horizontal"
      background-color="#e6f7ff"  
      text-color="#333"           
      active-text-color="#ff66b3"
    >
      <el-menu-item index="1">首页</el-menu-item>
      <el-menu-item index="2">单词记忆</el-menu-item>
      <el-menu-item index="3">语法练习</el-menu-item>
      <el-menu-item index="4">听力训练</el-menu-item>
      <el-menu-item index="5">个人中心</el-menu-item>
    </el-menu>
  </template>
  
  <script lang="ts">
  import { defineComponent } from 'vue'
  
  export default defineComponent({
    name: 'NavBar'
  })
  </script>
  
  <style scoped>
  .navbar {
    width: 100%;
  }
  </style>
  