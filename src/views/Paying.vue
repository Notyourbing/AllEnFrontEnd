<template>
  <div class="paying-container">
    <div class="paying-box">
      <div class="top-row">
        <span class="coin-label">虚拟币余额：{{ coin }}</span>
        <el-button type="primary" @click="handleSignIn">每日签到</el-button>
      </div>
      <div class="bottom-blank"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getCoinBalance, dailySignIn } from '@/api';
import { ElMessage } from 'element-plus';

// 假设userId从localStorage获取
const user = JSON.parse(localStorage.getItem('user') || '{}');
const userId = user.Id;
const coin = ref(0);

const fetchCoin = async () => {
  if (!userId) return;
  try {
    const res = await getCoinBalance(userId);
    coin.value = res.data.coin;
  }
  catch (e) {
    coin.value = 0;
  }
};

const handleSignIn = async () => {
  if (!userId) return;
  try {
    const res = await dailySignIn(userId);
    if (res.data && res.data.message) {
        ElMessage.success(res.data.message);
        fetchCoin();
    }
  } catch (e) {
    ElMessage.error('签到失败，今日已签到');
    }
};

onMounted(fetchCoin);
</script>

<style scoped>
.paying-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 60vh;
  padding: 40px 0;
}
.paying-box {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  padding: 48px 60px 80px 60px;
  min-width: 500px;
  min-height: 300px;
  display: flex;
  flex-direction: column;
}
.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
}
.coin-label {
  font-size: 20px;
  font-weight: 600;
  color: #409EFF;
}
.bottom-blank {
  flex: 1;
}
</style>
