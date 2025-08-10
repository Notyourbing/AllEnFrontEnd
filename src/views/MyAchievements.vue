<template>
    <div class="achievements-layout">
        <!-- 返回按钮 -->
        <div class="back-button-container">
            <el-button type="primary" plain @click="goBackToUserCenter" class="back-button">
                ← 返回用户中心
            </el-button>
        </div>
        
        <!-- 页面标题 -->
        <div class="page-header">
            <h1>我的成就</h1>
            <p>记录您的学习里程碑</p>
        </div>

        <!-- 成就分类 -->
        <div class="achievements-container">
            <AchievementCategory 
                v-for="category in achievementCategories" 
                :key="category.key"
                :category="category"
                :user-stats="userStats"
                @achievement-click="showAchievementDetail"
            />
        </div>

        <!-- 成就详情弹窗 -->
        <el-dialog v-model="dialogVisible" :title="selectedAchievement?.title" width="50%">
            <div v-if="selectedAchievement" class="achievement-detail">
                <div class="detail-icon">
                    <span class="detail-emoji">🎖️</span>
                </div>
                <div class="detail-info">
                    <p class="detail-description">{{ selectedAchievement.description }}</p>
                    <div class="detail-stats">
                        <p><strong>目标:</strong> {{ selectedAchievement.target }}</p>
                        <p><strong>当前进度:</strong> {{ getCurrentValue(selectedAchievement.category) }}</p>
                        <p><strong>状态:</strong> 
                            <el-tag :type="isUnlocked(selectedAchievement) ? 'success' : 'info'">
                                {{ isUnlocked(selectedAchievement) ? '已解锁' : '未解锁' }}
                            </el-tag>
                        </p>
                        <p v-if="isUnlocked(selectedAchievement)"><strong>解锁时间:</strong> {{ formatUnlockDate(selectedAchievement.unlockedAt) }}</p>
                    </div>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { Check } from '@element-plus/icons-vue'
import AchievementCategory from '../components/AchievementCategory.vue'

// 响应式数据
const router = useRouter()
const dialogVisible = ref(false)
const selectedAchievement = ref(null)

// 用户当前数据（硬编码，之后从后端获取）
const userStats = ref({
    totalArticles: 125,        // 累计阅读文章数
    totalWords: 3420,          // 累计学习单词数
    totalOralTime: 450,        // 累计口语练习时间（分钟）
    totalListeningTime: 680,   // 累计听力时间（分钟）
    dailyMaxArticles: 15,      // 一天最大阅读文章数
    dailyMaxWords: 180,        // 一天最大学习单词数
    dailyMaxOralTime: 60,      // 一天最大口语练习时间（分钟）
    dailyMaxListeningTime: 90  // 一天最大听力时间（分钟）
})

// 成就分类配置
const achievementCategories = ref([
    {
        key: 'totalArticles',
        title: '累计阅读文章',
        icon: 'Reading',
        achievements: [
            {
                id: 'articles_50',
                category: 'totalArticles',
                title: '阅读新手',
                description: '累计阅读50篇文章',
                target: 50,
                icon: 'Trophy',
                unlockedAt: '2024-07-15'
            },
            {
                id: 'articles_100',
                category: 'totalArticles',
                title: '阅读达人',
                description: '累计阅读100篇文章',
                target: 100,
                icon: 'Trophy',
                unlockedAt: '2024-08-01'
            },
            {
                id: 'articles_200',
                category: 'totalArticles',
                title: '阅读专家',
                description: '累计阅读200篇文章',
                target: 200,
                icon: 'Medal'
            }
        ]
    },
    {
        key: 'totalWords',
        title: '累计学习单词',
        icon: 'Edit',
        achievements: [
            {
                id: 'words_1000',
                category: 'totalWords',
                title: '单词初学者',
                description: '累计学习1000个单词',
                target: 1000,
                icon: 'School',
                unlockedAt: '2024-06-20'
            },
            {
                id: 'words_3000',
                category: 'totalWords',
                title: '单词收集家',
                description: '累计学习3000个单词',
                target: 3000,
                icon: 'Star',
                unlockedAt: '2024-08-05'
            },
            {
                id: 'words_5000',
                category: 'totalWords',
                title: '词汇大师',
                description: '累计学习5000个单词',
                target: 5000,
                icon: 'Star'
            }
        ]
    },
    {
        key: 'totalOralTime',
        title: '累计口语练习',
        icon: 'Microphone',
        achievements: [
            {
                id: 'oral_300',
                category: 'totalOralTime',
                title: '口语新手',
                description: '累计口语练习300分钟',
                target: 300,
                icon: 'VideoPlay',
                unlockedAt: '2024-07-10'
            },
            {
                id: 'oral_600',
                category: 'totalOralTime',
                title: '口语爱好者',
                description: '累计口语练习600分钟',
                target: 600,
                icon: 'ChatDotRound'
            },
            {
                id: 'oral_1000',
                category: 'totalOralTime',
                title: '口语专家',
                description: '累计口语练习1000分钟',
                target: 1000,
                icon: 'Medal'
            }
        ]
    },
    {
        key: 'totalListeningTime',
        title: '累计听力练习',
        icon: 'Headset',
        achievements: [
            {
                id: 'listening_400',
                category: 'totalListeningTime',
                title: '听力新手',
                description: '累计听力练习400分钟',
                target: 400,
                icon: 'Headset',
                unlockedAt: '2024-07-01'
            },
            {
                id: 'listening_800',
                category: 'totalListeningTime',
                title: '听力达人',
                description: '累计听力练习800分钟',
                target: 800,
                icon: 'Service'
            },
            {
                id: 'listening_1200',
                category: 'totalListeningTime',
                title: '听力专家',
                description: '累计听力练习1200分钟',
                target: 1200,
                icon: 'Medal'
            }
        ]
    },
    {
        key: 'dailyMaxArticles',
        title: '单日最大阅读',
        icon: 'Calendar',
        achievements: [
            {
                id: 'daily_articles_10',
                category: 'dailyMaxArticles',
                title: '日读勤奋者',
                description: '单日阅读10篇文章',
                target: 10,
                icon: 'Sunny',
                unlockedAt: '2024-07-20'
            },
            {
                id: 'daily_articles_20',
                category: 'dailyMaxArticles',
                title: '日读狂魔',
                description: '单日阅读20篇文章',
                target: 20,
                icon: 'Trophy'
            },
            {
                id: 'daily_articles_30',
                category: 'dailyMaxArticles',
                title: '阅读传奇',
                description: '单日阅读30篇文章',
                target: 30,
                icon: 'Medal'
            }
        ]
    },
    {
        key: 'dailyMaxWords',
        title: '单日最大学词',
        icon: 'ChatLineRound',
        achievements: [
            {
                id: 'daily_words_100',
                category: 'dailyMaxWords',
                title: '单词学习者',
                description: '单日学习100个单词',
                target: 100,
                icon: 'Trophy',
                unlockedAt: '2024-07-25'
            },
            {
                id: 'daily_words_200',
                category: 'dailyMaxWords',
                title: '记忆达人',
                description: '单日学习200个单词',
                target: 200,
                icon: 'Star'
            },
            {
                id: 'daily_words_300',
                category: 'dailyMaxWords',
                title: '超级大脑',
                description: '单日学习300个单词',
                target: 300,
                icon: 'Medal'
            }
        ]
    },
    {
        key: 'dailyMaxOralTime',
        title: '单日最大口语',
        icon: 'ChatRound',
        achievements: [
            {
                id: 'daily_oral_30',
                category: 'dailyMaxOralTime',
                title: '口语坚持者',
                description: '单日口语练习30分钟',
                target: 30,
                icon: 'Clock',
                unlockedAt: '2024-08-01'
            },
            {
                id: 'daily_oral_60',
                category: 'dailyMaxOralTime',
                title: '表达能手',
                description: '单日口语练习60分钟',
                target: 60,
                icon: 'Timer',
                unlockedAt: '2024-08-03'
            },
            {
                id: 'daily_oral_90',
                category: 'dailyMaxOralTime',
                title: '口语马拉松',
                description: '单日口语练习90分钟',
                target: 90,
                icon: 'Medal'
            }
        ]
    },
    {
        key: 'dailyMaxListeningTime',
        title: '单日最大听力',
        icon: 'Service',
        achievements: [
            {
                id: 'daily_listening_60',
                category: 'dailyMaxListeningTime',
                title: '专注听众',
                description: '单日听力练习60分钟',
                target: 60,
                icon: 'AlarmClock',
                unlockedAt: '2024-07-18'
            },
            {
                id: 'daily_listening_90',
                category: 'dailyMaxListeningTime',
                title: '听力专家',
                description: '单日听力练习90分钟',
                target: 90,
                icon: 'UserFilled',
                unlockedAt: '2024-08-02'
            },
            {
                id: 'daily_listening_120',
                category: 'dailyMaxListeningTime',
                title: '听力传奇',
                description: '单日听力练习120分钟',
                target: 120,
                icon: 'Medal'
            }
        ]
    }
])

// 计算方法
const getCurrentValue = (category) => {
    return userStats.value[category] || 0
}

const isUnlocked = (achievement) => {
    return getCurrentValue(achievement.category) >= achievement.target
}

const formatUnlockDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    })
}

const showAchievementDetail = (achievement) => {
    selectedAchievement.value = achievement
    dialogVisible.value = true
}

const goBackToUserCenter = () => {
    router.push('/user_center')
}

// 组件挂载
onMounted(() => {
    // 这里之后可以调用API获取用户真实数据
    // loadUserAchievements()
    ElMessage.success('成就数据加载完成')
})
</script>

<style scoped>
.achievements-layout {
    width: 90%;
    min-height: 90vh;
    margin: 10px auto 30px auto;
    padding: 30px;
    background-color: #e6f7ff;
    border-radius: 20px;
}

.back-button-container {
    margin-bottom: 20px;
    display: flex;
    justify-content: flex-start;
}

.back-button {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    padding: 8px 16px;
    border-radius: 8px;
    transition: all 0.3s;
}

.back-button:hover {
    background-color: #ff66b3;
    border-color: #ff66b3;
    color: white;
}

.page-header {
    text-align: center;
    margin-bottom: 40px;
}

.page-header h1 {
    color: #ff66b3;
    font-size: 32px;
    margin-bottom: 10px;
    font-weight: 600;
}

.page-header p {
    color: #606266;
    font-size: 16px;
    margin: 0;
}

/* 统计概览卡片 */
.stats-overview {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 40px;
}

.stat-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 15px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    transition: all 0.3s;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.stat-icon {
    width: 50px;
    height: 50px;
    border-radius: 12px;
    background: linear-gradient(135deg, #ff66b3, #ff99cc);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 20px;
}

.stat-info h3 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: #303133;
}

.stat-info p {
    margin: 5px 0 0 0;
    font-size: 14px;
    color: #606266;
}

/* 成就分类区域 */
.achievements-container {
    display: flex;
    flex-direction: column;
    gap: 40px;
}

/* 弹窗样式 */
.achievement-detail {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.detail-icon {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #ff66b3, #ff99cc);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 32px;
}

.detail-emoji {
    font-size: 36px;
}

.detail-info {
    text-align: center;
    width: 100%;
}

.detail-description {
    font-size: 16px;
    color: #303133;
    margin-bottom: 20px;
    line-height: 1.6;
}

.detail-stats {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 8px;
    text-align: left;
}

.detail-stats p {
    margin: 8px 0;
    font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .achievements-layout {
        width: 95%;
        padding: 20px;
    }
    
    .stats-overview {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 15px;
    }
}

@media (max-width: 480px) {
    .page-header h1 {
        font-size: 24px;
    }
}
</style>