<!--
  学习排行榜页面
  功能：
  1. 显示学习成绩和活跃度排行榜
  2. 支持日/周/月时间维度切换
  3. 支持学习成绩/活跃度排行类型切换
  4. 显示用户个人排名信息
  5. 显示排行榜奖励说明
  6. 支持API数据获取和Mock数据降级
-->
<template>
  <div class="leaderboard-container">
    <!-- 页面头部：标题、描述和加载状态 -->
    <div class="page-header">
      <h1>学习排行榜</h1>
      <p>查看学习成绩和活跃度排名，获取奖励</p>
      <!-- 数据加载提示 -->
      <div v-if="loading" class="loading-info">
        <el-icon class="is-loading"><Loading /></el-icon>
        正在加载排行榜数据...
      </div>
    </div>



    <!-- 
      排行榜主体选项卡区域
      支持日/周/月三个时间维度切换
      每个选项卡内支持学习成绩/活跃度排行类型切换
    -->
    <el-card class="leaderboard-card" shadow="hover">
      <el-tabs v-model="activeTab" class="leaderboard-tabs">
        <!-- 日排行选项卡 -->
        <el-tab-pane label="日排行" name="daily">
          <div class="tab-header">
            <h3>今日学习之星</h3>
            <!-- 排行类型切换：学习成绩 vs 活跃度 -->
            <el-radio-group v-model="rankType" size="small">
              <el-radio-button label="score">学习成绩</el-radio-button>
              <el-radio-button label="activity">活跃度</el-radio-button>
            </el-radio-group>
          </div>
          <!-- 排行榜表格组件：传入筛选后的数据、排行类型、时间周期和加载状态 -->
          <LeaderboardTable :data="filteredData" :rank-type="rankType" time-period="日" :loading="loading" />
        </el-tab-pane>
        
        <!-- 周排行选项卡 -->
        <el-tab-pane label="周排行" name="weekly">
          <div class="tab-header">
            <h3>本周学习之星</h3>
            <!-- 排行类型切换：学习成绩 vs 活跃度 -->
            <el-radio-group v-model="rankType" size="small">
              <el-radio-button label="score">学习成绩</el-radio-button>
              <el-radio-button label="activity">活跃度</el-radio-button>
            </el-radio-group>
          </div>
          <!-- 排行榜表格组件 -->
          <LeaderboardTable :data="filteredData" :rank-type="rankType" time-period="周" :loading="loading" />
        </el-tab-pane>
        
        <!-- 月排行选项卡 -->
        <el-tab-pane label="月排行" name="monthly">
          <div class="tab-header">
            <h3>本月学习之星</h3>
            <!-- 排行类型切换：学习成绩 vs 活跃度 -->
            <el-radio-group v-model="rankType" size="small">
              <el-radio-button label="score">学习成绩</el-radio-button>
              <el-radio-button label="activity">活跃度</el-radio-button>
            </el-radio-group>
          </div>
          <!-- 排行榜表格组件 -->
          <LeaderboardTable :data="filteredData" :rank-type="rankType" time-period="月" :loading="loading" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 
      排行榜奖励说明卡片
      展示不同排名等级对应的奖励内容
      激励用户参与学习并提高排名
    -->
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
        <!-- 第一名奖励：金色徽章 -->
        <div class="reward-item">
          <div class="reward-badge first">1</div>
          <div class="reward-info">
            <h3>第一名</h3>
            <p>获得 <span class="reward-coins">500</span> 金币 + <span class="reward-points">200</span> 积分</p>
          </div>
        </div>
        <!-- 第二名奖励：银色徽章 -->
        <div class="reward-item">
          <div class="reward-badge second">2</div>
          <div class="reward-info">
            <h3>第二名</h3>
            <p>获得 <span class="reward-coins">300</span> 金币 + <span class="reward-points">150</span> 积分</p>
          </div>
        </div>
        <!-- 第三名奖励：铜色徽章 -->
        <div class="reward-item">
          <div class="reward-badge third">3</div>
          <div class="reward-info">
            <h3>第三名</h3>
            <p>获得 <span class="reward-coins">200</span> 金币 + <span class="reward-points">100</span> 积分</p>
          </div>
        </div>
        <!-- 第4-10名奖励：蓝色徽章 -->
        <div class="reward-item">
          <div class="reward-badge other">4-10</div>
          <div class="reward-info">
            <h3>第4-10名</h3>
            <p>获得 <span class="reward-coins">100</span> 金币 + <span class="reward-points">50</span> 积分</p>
          </div>
        </div>
      </div>
      <!-- 奖励发放规则说明 -->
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

<!--
  学习排行榜页面 - 脚本部分
  
  主要功能模块：
  1. 排行榜数据获取和展示（支持学习成绩/活跃度两种类型）
  2. 用户个人排名信息获取和展示
  3. 日/周/月时间维度切换
  4. API数据获取失败时的Mock数据降级
  5. 响应式数据管理和状态控制
  
  技术特点：
  - 使用Vue 3 Composition API
  - TypeScript类型安全
  - Element Plus UI组件库
  - Axios HTTP客户端
  - 响应式数据绑定
-->
<script setup lang="ts">
// Vue 3 Composition API 导入
import { ref, computed, onMounted, watch } from 'vue';
// Element Plus 图标组件导入
import { Trophy, Loading, User, ArrowUp, ArrowDown, Minus } from '@element-plus/icons-vue';
// Element Plus 消息提示组件
import { ElMessage } from 'element-plus';
// 排行榜表格子组件
import LeaderboardTable from '../components/LeaderboardTable.vue';
// HTTP请求工具
import api from '../utils/axios';

// ===== 响应式状态管理 =====

/**
 * 当前激活的选项卡
 * 可选值: 'daily' | 'weekly' | 'monthly'
 * 控制显示日排行、周排行或月排行
 */
const activeTab = ref('daily');

/**
 * 当前排行类型
 * 可选值: 'score' | 'activity'
 * 'score': 按学习成绩排行
 * 'activity': 按活跃度排行
 */
const rankType = ref('score');

/**
 * 排行榜数据存储
 * 结构: Array<{ period: string, users: Array<UserInfo> }>
 * 缓存不同时间周期和排行类型的数据，避免重复请求
 */
const leaderboardData = ref([]);

/**
 * 排行榜数据加载状态
 * 控制加载动画显示和用户体验
 */
const loading = ref(false);

/**
 * 当前登录用户的ID
 * 从localStorage中获取，用于获取个人排名信息
 */
const userId = ref<number>(0);

/**
 * 用户个人排名数据
 * 包含排名、分数、历史最佳记录、附近用户等信息
 * 为null时不显示个人排名卡片
 */
const userRankData = ref<UserRankResponse | null>(null);

/**
 * 用户排名数据加载状态
 * 控制个人排名卡片的加载状态显示
 */
const userRankLoading = ref(false);

// ===== TypeScript 接口类型定义 =====

/**
 * 排行榜用户信息接口
 * 对应后端API /api/Leaderboard/{type} 返回的用户数据结构
 */
interface LeaderboardUser {
  userId: string;           // 用户唯一标识
  username: string;         // 用户名
  rank: number;            // 排名位置
  score: number;           // 分数（学习成绩或活跃度）
  change: string;          // 排名变化（如 "+3", "-1", "0"）
  trend: string;           // 趋势方向（"up", "down", "stable"）
  extraData: Record<string, string>; // 扩展数据字段
}

/**
 * 排行榜API响应数据接口
 * 对应后端API /api/Leaderboard/{type} 的完整响应结构
 */
interface LeaderboardResponse {
  total: number;           // 总记录数
  page: number;            // 当前页码
  size: number;            // 每页大小
  type: string;            // 排行类型（"score" 或 "activity"）
  updateTime: string;      // 数据更新时间
  rankings: LeaderboardUser[]; // 排行榜用户列表
}

/**
 * 用户个人排名信息接口
 * 对应后端API /api/Leaderboard/{type}/user/{userId} 的响应结构
 */
interface UserRankResponse {
  rank: number;            // 当前排名
  score: number;           // 当前分数
  totalUsers: number;      // 总用户数量
  percentile: number;      // 超越的用户百分比
  change: string;          // 排名变化数值
  trend: string;           // 排名变化趋势
  bestRanking: {           // 历史最佳记录
    bestRankScore: number;     // 学习成绩最佳排名
    bestRankActivity: number;  // 活跃度最佳排名
    bestScore: number;         // 最高学习分数
    bestActivityScore: number; // 最高活跃度分数
    achievedAt: string;        // 达成时间（ISO格式）
  };
  nearbyUsers: Array<{     // 附近用户列表
    rank: number;            // 用户排名
    username: string;        // 用户名
    score: number;           // 用户分数
  }>;
}

// ===== Mock数据定义 =====

/**
 * 排行榜模拟数据
 * 用于API请求失败时的降级展示
 * 包含日/周/月三个时间维度的用户排行数据
 * 
 * 数据结构说明：
 * - period: 时间周期标识
 * - users: 用户列表，包含排名、分数、活跃度等信息
 */
const mockData = [
  // 日排行模拟数据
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

/**
 * 用户个人排名模拟数据
 * 用于用户排名API请求失败时的降级展示
 * 
 * 包含内容：
 * - 当前排名和分数信息
 * - 历史最佳记录
 * - 附近用户对比数据
 * - 排名变化趋势
 */
const mockUserRankData: UserRankResponse = {
  rank: 15,              // 当前排名第15位
  score: 85,             // 当前学习分数85分
  totalUsers: 1000,      // 总用户数1000人
  percentile: 85,        // 超越85%的用户
  change: "+3",          // 排名上升3位
  trend: "up",           // 上升趋势
  bestRanking: {         // 历史最佳记录
    bestRankScore: 8,        // 学习成绩最佳排名第8位
    bestRankActivity: 12,    // 活跃度最佳排名第12位
    bestScore: 95,           // 历史最高学习分数95分
    bestActivityScore: 520,  // 历史最高活跃度分数520分
    achievedAt: "2025-01-15T10:30:00.000Z" // 达成时间
  },
  nearbyUsers: [         // 附近用户排名（前后各2位）
    { rank: 13, username: "学习达人", score: 87 },
    { rank: 14, username: "勤奋小蜜蜂", score: 86 },
    { rank: 15, username: "我", score: 85 },        // 当前用户
    { rank: 16, username: "努力学习者", score: 84 },
    { rank: 17, username: "进步青年", score: 83 }
  ]
};

// ===== 计算属性 =====

/**
 * 根据当前选择的选项卡和排行类型过滤数据
 * 
 * 功能说明：
 * 1. 优先使用API返回的实时数据
 * 2. API数据不存在时降级使用Mock数据
 * 3. 根据排行类型进行数据排序
 * 4. 保证数据的响应式更新
 * 
 * @returns {Array} 经过筛选和排序的用户排行数据
 */
const filteredData = computed(() => {
  // 首先尝试从API数据中获取当前时间周期的数据
  let periodData = leaderboardData.value.find(item => item.period === activeTab.value);
  
  // 如果API数据为空，则使用Mock数据作为降级方案
  if (!periodData) {
    const mockPeriodData = mockData.find(item => item.period === activeTab.value);
    if (!mockPeriodData) return [];
    periodData = mockPeriodData;
  }
  
  // 复制数组以避免修改原始数据，保证数据不变性
  const users = [...periodData.users];
  
  // 根据当前选择的排行类型进行排序
  // API数据通常已经排序，但为了保险起见还是重新排序
  if (rankType.value === 'score') {
    // 按学习成绩降序排列
    return users.sort((a, b) => b.score - a.score);
  } else {
    // 按活跃度降序排列
    return users.sort((a, b) => b.activityPoints - a.activityPoints);
  }
});

// ===== API调用函数 =====

/**
 * 获取排行榜数据
 * 调用后端API获取指定类型的排行榜数据，支持容错降级
 * 
 * API接口: GET /api/Leaderboard/{type}
 * 
 * @param {string} type - 排行类型，可选值: 'score' | 'activity'
 *   - 'score': 获取学习成绩排行榜
 *   - 'activity': 获取活跃度排行榜
 * 
 * 功能特点：
 * 1. 数据转换：将API数据转换为组件所需格式
 * 2. 容错处理：API失败时自动使用Mock数据
 * 3. 数据缓存：避免重复请求相同数据
 * 4. 用户友好：失败时显示友好提示信息
 */
const fetchLeaderboardData = async (type: string = 'score') => {
  loading.value = true;
  try {
    // 调用后端API获取排行榜数据
    const response = await api.get<LeaderboardResponse>(`/api/Leaderboard/${type}`);
    
    if (response.data && response.data.rankings && response.data.rankings.length > 0) {
      // API返回数据成功，转换为组件需要的格式
      const apiData = {
        period: activeTab.value,  // 当前时间周期
        users: response.data.rankings.map((user, index) => ({
          rank: user.rank || (index + 1),                    // 排名（降级使用索引+1）
          userId: parseInt(user.userId) || (index + 1),      // 用户ID（转换为数字）
          username: user.username || `用户${index + 1}`,      // 用户名（降级使用默认名）
          avatar: `/avatars/user${(index % 4) + 1}.png`,     // 随机分配头像（4个头像循环）
          score: type === 'score' ? user.score : Math.floor(Math.random() * 100 + 60), // 学习成绩分数处理
          activityPoints: type === 'activity' ? user.score : Math.floor(Math.random() * 500 + 100), // 活跃度分数处理
          coins: [500, 300, 200, 100, 100, 100, 100, 100, 100, 100][index] || 100,  // 奖励金币（前三名高奖励）
          points: [200, 150, 100, 50, 50, 50, 50, 50, 50, 50][index] || 50,         // 奖励积分（前三名高奖励）
          change: user.change || '0',   // 排名变化（降级为无变化）
          trend: user.trend || 'stable' // 变化趋势（降级为稳定）
        }))
      };
      
      // 更新或添加排行榜数据到缓存中
      const existingPeriodIndex = leaderboardData.value.findIndex(item => item.period === activeTab.value);
      if (existingPeriodIndex >= 0) {
        // 更新已存在的时间周期数据
        leaderboardData.value[existingPeriodIndex] = apiData;
      } else {
        // 添加新的时间周期数据
        leaderboardData.value.push(apiData);
      }
      
      console.log('排行榜数据获取成功:', response.data);
    } else {
      throw new Error('API返回数据为空');
    }
  } catch (error) {
    console.error('获取排行榜数据失败，使用Mock数据:', error);
    // API调用失败或返回空数据，使用Mock数据作为降级方案
    leaderboardData.value = mockData;
    ElMessage.warning('排行榜数据获取失败，显示模拟数据');
  } finally {
    // 无论成功失败都要关闭加载状态
    loading.value = false;
  }
};

// ===== 工具函数 =====

/**
 * 日期格式化工具函数
 * 将ISO格式的日期字符串转换为易读的YYYY-MM-DD格式
 * 
 * @param {string} dateStr - ISO格式的日期字符串
 * @returns {string} 格式化后的日期字符串 (YYYY-MM-DD) 或错误提示
 * 
 * 示例：
 * formatDate("2025-01-15T10:30:00.000Z") => "2025-01-15"
 * formatDate("invalid") => "日期格式错误"
 * formatDate(null) => "未知日期"
 */
const formatDate = (dateStr: string): string => {
  if (!dateStr) return '未知日期';
  try {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  } catch (e) {
    console.error('日期格式化错误:', e);
    return '日期格式错误';
  }
};

/**
 * 获取用户个人排名数据
 * 调用后端API获取当前用户的详细排名信息，包括历史最佳记录和附近用户
 * 
 * API接口: GET /api/Leaderboard/score/user/{userId}
 * 注意：排行类型固定为'score'（学习成绩），不随页面rankType变化
 * 
 * 功能特点：
 * 1. 数据验证：检查返回数据的有效性（排名>0或分数>0）
 * 2. 容错处理：API失败时自动使用Mock数据
 * 3. 用户体验：显示加载状态和错误提示
 * 4. 依赖检查：用户ID不存在时直接返回
 * 
 * 返回数据包含：
 * - 当前排名和分数
 * - 超越用户百分比
 * - 排名变化趋势
 * - 历史最佳记录
 * - 附近用户列表
 */
const fetchUserRankData = async () => {
  // 检查用户ID是否存在，不存在则直接返回
  if (!userId.value) return;
  
  userRankLoading.value = true;
  try {
    // 调用后端API获取用户排名数据
    // 注意：这里的type固定为'score'，表示只获取学习成绩排名
    const response = await api.get<UserRankResponse>(`/api/Leaderboard/score/user/${userId.value}`);
    
    // 验证API返回数据的有效性
    if (response.data && (response.data.rank > 0 || response.data.score > 0)) {
      // API返回有效数据，直接使用
      userRankData.value = response.data;
      console.log('用户排名数据获取成功:', response.data);
    } else {
      throw new Error('API返回数据为空或无效');
    }
  } catch (error) {
    console.error('获取用户排名数据失败，使用Mock数据:', error);
    // API调用失败或返回无效数据，使用Mock数据作为降级方案
    userRankData.value = mockUserRankData;
    ElMessage.warning('用户排名数据获取失败，显示模拟数据');
  } finally {
    // 无论成功失败都要关闭加载状态
    userRankLoading.value = false;
  }
};

// ===== 响应式监听器 =====

/**
 * 监听排行类型变化
 * 当用户在"学习成绩"和"活跃度"之间切换时，重新获取对应的排行榜数据
 * 
 * 触发时机：
 * - 用户点击排行类型单选按钮时
 * - 程序化改变rankType值时
 */
watch(rankType, (newType) => {
  fetchLeaderboardData(newType);
});

/**
 * 监听选项卡变化
 * 当用户在"日排行"、"周排行"、"月排行"之间切换时，重新获取数据
 * 
 * 触发时机：
 * - 用户点击选项卡标签时
 * - 程序化改变activeTab值时
 * 
 * 注意：虽然目前API不区分时间周期，但为将来扩展做准备
 */
watch(activeTab, () => {
  fetchLeaderboardData(rankType.value);
});

// ===== 生命周期钩子 =====

/**
 * 组件挂载时的初始化操作
 * 执行页面数据的首次加载和用户信息的获取
 * 
 * 初始化步骤：
 * 1. 从localStorage获取用户ID，用于后续获取个人排名
 * 2. 获取排行榜数据（使用当前选中的排行类型）
 * 3. 获取用户个人排名数据
 * 
 * 错误处理：
 * - localStorage数据解析失败时使用默认值0
 * - 网络请求失败时会在相应函数内部处理
 */
onMounted(() => {
  // 从localStorage获取当前登录用户的ID
  const userData = localStorage.getItem('user');
  if (userData) {
    try {
      const parsedData = JSON.parse(userData);
      userId.value = parsedData.Id || 0;  // 获取用户ID，失败则使用0
    } catch (error) {
      console.error('解析用户数据失败:', error);
      userId.value = 0;  // JSON解析失败时使用默认值
    }
  }
  
  // 初始化排行榜数据（使用当前选中的排行类型）
  fetchLeaderboardData(rankType.value);
  
  // 初始化用户个人排名数据
  fetchUserRankData();
});
</script>

<!--
  学习排行榜页面样式表
  
  样式结构：
  1. 页面布局样式 - 整体容器和页面头部
  2. 用户排名卡片样式 - 个人排名信息展示
  3. 排行榜表格样式 - 排行榜主体内容
  4. 奖励说明样式 - 奖励规则展示
  5. 响应式样式 - 移动端适配
  
  设计原则：
  - 使用粉色主题色 (#ff66b3) 保持品牌一致性
  - 采用卡片式设计提升视觉层次
  - 添加交互动画增强用户体验
  - 实现响应式设计适配各种设备
-->
<style scoped>
/* ===== 页面整体布局样式 ===== */

.leaderboard-container {
  max-width: 1200px;     /* 最大宽度限制，确保大屏幕下的可读性 */
  margin: 0 auto;        /* 水平居中对齐 */
  padding: 20px;         /* 内边距，确保边缘不贴边 */
}

/* 页面头部样式 */
.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h1 {
  color: #ff66b3;         /* 主题色：粉色 */
  font-size: 28px;
  margin-bottom: 10px;
}

.page-header p {
  color: #606266;         /* 描述文字：中性灰色 */
  font-size: 16px;
}

/* 数据加载提示样式 */
.loading-info {
  margin-top: 10px;
  color: #ff66b3;         /* 加载提示：使用主题色 */
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;               /* 图标和文字间距 */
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

/* 奖励徽章样式 - 不同排名使用不同颜色 */
.reward-badge.first {
  background: linear-gradient(135deg, #ffb900, #ff7730);    /* 第一名：金色渐变 */
}

.reward-badge.second {
  background: linear-gradient(135deg, #b4b4b4, #efefef);    /* 第二名：银色渐变 */
}

.reward-badge.third {
  background: linear-gradient(135deg, #cd7f32, #e9967a);    /* 第三名：铜色渐变 */
}

.reward-badge.other {
  background: linear-gradient(135deg, #4ab8ff, #91d5ff);    /* 4-10名：蓝色渐变 */
  font-size: 14px;                                          /* 较小字体适应更多文字 */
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

/* ===== 响应式设计 - 移动端适配 ===== */

@media (max-width: 768px) {
  /* 奖励说明区域 - 移动端垂直布局 */
  .rewards-content {
    flex-direction: column;     /* 改为垂直排列 */
  }
  
  .reward-item {
    width: 100%;               /* 奖励项占满宽度 */
  }
  

}
</style> 