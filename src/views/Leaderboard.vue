<template>
  <div class="leaderboard-container">
    <div class="page-header">
      <h1>学习排行榜</h1>
      <p>查看学习成绩和活跃度排名，获取奖励</p>
    </div>

    <!-- 排行榜选项卡 -->
    <el-card class="leaderboard-card" shadow="hover">
      <el-tabs v-model="activeTab" class="leaderboard-tabs">
        <el-tab-pane label="日排行" name="daily">
          <div class="tab-header">
            <h3>今日学习之星</h3>
            <el-radio-group v-model="rankType" size="small">
              <el-radio-button label="score">学习成绩</el-radio-button>
              <el-radio-button label="activity">活跃度</el-radio-button>
            </el-radio-group>
          </div>
          <LeaderboardTable :data="filteredData" :rank-type="rankType" time-period="日" />
        </el-tab-pane>
        
        <el-tab-pane label="周排行" name="weekly">
          <div class="tab-header">
            <h3>本周学习之星</h3>
            <el-radio-group v-model="rankType" size="small">
              <el-radio-button label="score">学习成绩</el-radio-button>
              <el-radio-button label="activity">活跃度</el-radio-button>
            </el-radio-group>
          </div>
          <LeaderboardTable :data="filteredData" :rank-type="rankType" time-period="周" />
        </el-tab-pane>
        
        <el-tab-pane label="月排行" name="monthly">
          <div class="tab-header">
            <h3>本月学习之星</h3>
            <el-radio-group v-model="rankType" size="small">
              <el-radio-button label="score">学习成绩</el-radio-button>
              <el-radio-button label="activity">活跃度</el-radio-button>
            </el-radio-group>
          </div>
          <LeaderboardTable :data="filteredData" :rank-type="rankType" time-period="月" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 奖励说明卡片 -->
    <el-card class="rewards-card" shadow="hover">
      <template #header>
        <div class="rewards-header">
          <h2>
            <el-icon><Trophy /></el-icon>
            排行榜奖励
          </h2>
        </div>
      </template>
      <div class="rewards-content">
        <div class="reward-item">
          <div class="reward-badge first">1</div>
          <div class="reward-info">
            <h3>第一名</h3>
            <p>获得 <span class="reward-coins">500</span> 金币 + <span class="reward-points">200</span> 积分</p>
          </div>
        </div>
        <div class="reward-item">
          <div class="reward-badge second">2</div>
          <div class="reward-info">
            <h3>第二名</h3>
            <p>获得 <span class="reward-coins">300</span> 金币 + <span class="reward-points">150</span> 积分</p>
          </div>
        </div>
        <div class="reward-item">
          <div class="reward-badge third">3</div>
          <div class="reward-info">
            <h3>第三名</h3>
            <p>获得 <span class="reward-coins">200</span> 金币 + <span class="reward-points">100</span> 积分</p>
          </div>
        </div>
        <div class="reward-item">
          <div class="reward-badge other">4-10</div>
          <div class="reward-info">
            <h3>第4-10名</h3>
            <p>获得 <span class="reward-coins">100</span> 金币 + <span class="reward-points">50</span> 积分</p>
          </div>
        </div>
      </div>
      <div class="rewards-note">
        <el-alert
          title="奖励发放说明"
          type="info"
          description="排名奖励将在每日/周/月结束时自动发放到您的账户中。请坚持学习，提高排名！"
          :closable="false"
          show-icon
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Trophy } from '@element-plus/icons-vue';
import LeaderboardTable from '../components/LeaderboardTable.vue';

// 活跃选项卡
const activeTab = ref('daily');
// 排行类型：学习成绩或活跃度
const rankType = ref('score');
// 排行榜数据
const leaderboardData = ref([]);
// 加载状态
const loading = ref(false);

// 模拟数据
const mockData = [
  // 日排行数据
  {
    period: 'daily',
    users: [
      { rank: 1, userId: 1, username: '学霸一号', avatar: '/avatars/user1.png', score: 98, activityPoints: 120, coins: 500, points: 200 },
      { rank: 2, userId: 2, username: '英语达人', avatar: '/avatars/user2.png', score: 95, activityPoints: 115, coins: 300, points: 150 },
      { rank: 3, userId: 3, username: '坚持不懈', avatar: '/avatars/user3.png', score: 92, activityPoints: 110, coins: 200, points: 100 },
      { rank: 4, userId: 4, username: '勤奋学习', avatar: '/avatars/user.png', score: 90, activityPoints: 105, coins: 100, points: 50 },
      { rank: 5, userId: 5, username: '努力向上', avatar: '/avatars/user1.png', score: 88, activityPoints: 100, coins: 100, points: 50 },
      { rank: 6, userId: 6, username: '百尺竿头', avatar: '/avatars/user2.png', score: 85, activityPoints: 95, coins: 100, points: 50 },
      { rank: 7, userId: 7, username: '不断进步', avatar: '/avatars/user3.png', score: 82, activityPoints: 90, coins: 100, points: 50 },
      { rank: 8, userId: 8, username: '持之以恒', avatar: '/avatars/user.png', score: 80, activityPoints: 85, coins: 100, points: 50 },
      { rank: 9, userId: 9, username: '学无止境', avatar: '/avatars/user1.png', score: 78, activityPoints: 80, coins: 100, points: 50 },
      { rank: 10, userId: 10, username: '知识就是力量', avatar: '/avatars/user2.png', score: 75, activityPoints: 75, coins: 100, points: 50 },
    ]
  },
  // 周排行数据
  {
    period: 'weekly',
    users: [
      { rank: 1, userId: 3, username: '坚持不懈', avatar: '/avatars/user3.png', score: 96, activityPoints: 520, coins: 500, points: 200 },
      { rank: 2, userId: 1, username: '学霸一号', avatar: '/avatars/user1.png', score: 94, activityPoints: 480, coins: 300, points: 150 },
      { rank: 3, userId: 2, username: '英语达人', avatar: '/avatars/user2.png', score: 92, activityPoints: 450, coins: 200, points: 100 },
      { rank: 4, userId: 5, username: '努力向上', avatar: '/avatars/user1.png', score: 91, activityPoints: 430, coins: 100, points: 50 },
      { rank: 5, userId: 4, username: '勤奋学习', avatar: '/avatars/user.png', score: 89, activityPoints: 400, coins: 100, points: 50 },
      { rank: 6, userId: 8, username: '持之以恒', avatar: '/avatars/user.png', score: 87, activityPoints: 380, coins: 100, points: 50 },
      { rank: 7, userId: 6, username: '百尺竿头', avatar: '/avatars/user2.png', score: 85, activityPoints: 360, coins: 100, points: 50 },
      { rank: 8, userId: 7, username: '不断进步', avatar: '/avatars/user3.png', score: 83, activityPoints: 340, coins: 100, points: 50 },
      { rank: 9, userId: 9, username: '学无止境', avatar: '/avatars/user1.png', score: 80, activityPoints: 320, coins: 100, points: 50 },
      { rank: 10, userId: 10, username: '知识就是力量', avatar: '/avatars/user2.png', score: 78, activityPoints: 300, coins: 100, points: 50 },
    ]
  },
  // 月排行数据
  {
    period: 'monthly',
    users: [
      { rank: 1, userId: 2, username: '英语达人', avatar: '/avatars/user2.png', score: 95, activityPoints: 2200, coins: 500, points: 200 },
      { rank: 2, userId: 3, username: '坚持不懈', avatar: '/avatars/user3.png', score: 94, activityPoints: 2100, coins: 300, points: 150 },
      { rank: 3, userId: 1, username: '学霸一号', avatar: '/avatars/user1.png', score: 93, activityPoints: 2000, coins: 200, points: 100 },
      { rank: 4, userId: 8, username: '持之以恒', avatar: '/avatars/user.png', score: 92, activityPoints: 1900, coins: 100, points: 50 },
      { rank: 5, userId: 5, username: '努力向上', avatar: '/avatars/user1.png', score: 90, activityPoints: 1800, coins: 100, points: 50 },
      { rank: 6, userId: 4, username: '勤奋学习', avatar: '/avatars/user.png', score: 89, activityPoints: 1700, coins: 100, points: 50 },
      { rank: 7, userId: 9, username: '学无止境', avatar: '/avatars/user1.png', score: 87, activityPoints: 1600, coins: 100, points: 50 },
      { rank: 8, userId: 7, username: '不断进步', avatar: '/avatars/user3.png', score: 85, activityPoints: 1500, coins: 100, points: 50 },
      { rank: 9, userId: 6, username: '百尺竿头', avatar: '/avatars/user2.png', score: 83, activityPoints: 1400, coins: 100, points: 50 },
      { rank: 10, userId: 10, username: '知识就是力量', avatar: '/avatars/user2.png', score: 80, activityPoints: 1300, coins: 100, points: 50 },
    ]
  }
];

// 根据当前选择的选项卡和排行类型过滤数据
const filteredData = computed(() => {
  const periodData = mockData.find(item => item.period === activeTab.value);
  if (!periodData) return [];
  
  // 复制数组以避免修改原始数据
  const users = [...periodData.users];
  
  // 根据排行类型排序
  if (rankType.value === 'score') {
    return users.sort((a, b) => b.score - a.score);
  } else {
    return users.sort((a, b) => b.activityPoints - a.activityPoints);
  }
});

// 获取排行榜数据
const fetchLeaderboardData = async () => {
  loading.value = true;
  try {
    // 此处模拟API调用，实际项目中应该调用后端API
    await new Promise(resolve => setTimeout(resolve, 500));
    leaderboardData.value = mockData;
  } catch (error) {
    console.error('获取排行榜数据失败:', error);
  } finally {
    loading.value = false;
  }
};

// 页面挂载时获取数据
onMounted(() => {
  fetchLeaderboardData();
});
</script>

<style scoped>
.leaderboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h1 {
  color: #ff66b3;
  font-size: 28px;
  margin-bottom: 10px;
}

.page-header p {
  color: #606266;
  font-size: 16px;
}

.leaderboard-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.leaderboard-tabs {
  width: 100%;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.tab-header h3 {
  font-size: 18px;
  color: #ff66b3;
  margin: 0;
}

.rewards-card {
  border-radius: 12px;
  margin-bottom: 30px;
}

.rewards-header {
  display: flex;
  align-items: center;
}

.rewards-header h2 {
  font-size: 20px;
  color: #ff66b3;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.rewards-content {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
}

.reward-item {
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
  padding: 15px;
  border-radius: 8px;
  background-color: #f8f8f8;
  transition: all 0.3s;
}

.reward-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.reward-badge {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 18px;
  color: white;
  margin-right: 15px;
  flex-shrink: 0;
}

.reward-badge.first {
  background: linear-gradient(135deg, #ffb900, #ff7730);
}

.reward-badge.second {
  background: linear-gradient(135deg, #b4b4b4, #efefef);
}

.reward-badge.third {
  background: linear-gradient(135deg, #cd7f32, #e9967a);
}

.reward-badge.other {
  background: linear-gradient(135deg, #4ab8ff, #91d5ff);
  font-size: 14px;
}

.reward-info h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
  color: #333;
}

.reward-info p {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.reward-coins {
  font-weight: bold;
  color: #ff9800;
}

.reward-points {
  font-weight: bold;
  color: #ff66b3;
}

.rewards-note {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .rewards-content {
    flex-direction: column;
  }
  
  .reward-item {
    width: 100%;
  }
}
</style> 