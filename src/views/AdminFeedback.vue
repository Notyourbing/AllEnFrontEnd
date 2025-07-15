<template>
  <div class="feedback-container">
    <h2>用户反馈列表</h2>
    <el-table :data="feedbackList" stripe style="width: 100%">
      <el-table-column prop="email" label="用户邮箱" width="200" />
      <el-table-column prop="content" label="反馈内容" />
      <el-table-column prop="createdAt" label="提交时间" width="180" />
    </el-table>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const feedbackList = ref([
  {
    email: 'user1@example.com',
    content: '这个系统很棒，但能否加个深色模式？',
    createdAt: '2025-10-01 10:30:00'
  },
  {
    email: 'user2@example.com',
    content: '希望在首页增加搜索功能，谢谢！',
    createdAt: '2025-10-02 14:15:00'
  },
  {
    email: 'user3@example.com',
    content: '移动端界面有点拥挤，建议优化布局。',
    createdAt: '2025-10-03 09:00:00'
  }
])
</script>

<style scoped>
.feedback-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 20px;
  background: #fff;
  border-radius: 10px;
}
</style>
