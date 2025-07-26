<template>
  <div class="study-plan-search-container">
    <h1>学习计划搜索</h1>
    
    <template v-if="!showDetail">
      <div class="search-controls">
        <input
          type="text"
          v-model="searchParams.searchTerm"
          placeholder="输入关键词搜索学习计划"
        />
        
        <select v-model="searchParams.difficulty">
          <option value="">所有难度</option>
          <option value="1">初级</option>
          <option value="2">中级</option>
          <option value="3">高级</option>
        </select>
        
        <select v-model="searchParams.category">
          <option value="">所有分类</option>
          <option value="编程">编程</option>
          <option value="语言学习">语言学习</option>
          <option value="职业技能">职业技能</option>
          <option value="考试准备">考试准备</option>
        </select>
        
        <button @click="handleSearch" :disabled="loading">
          {{ loading ? '搜索中...' : '搜索' }}
        </button>
      </div>
      
      <div v-if="error" class="error-message">{{ error }}</div>
      
      <div class="recommended-plans">
        <h2>推荐学习计划</h2>
        <div class="plan-grid">
          <div 
            v-for="plan in recommendedPlans" 
            :key="plan.id" 
            class="plan-card"
            @click="handleViewDetail(plan.id)"
          >
            <img 
              v-if="plan.coverImage" 
              :src="plan.coverImage" 
              :alt="plan.title" 
              class="plan-cover" 
            />
            <h3>{{ plan.title }}</h3>
            <p>{{ plan.description }}</p>
            <div class="plan-meta">
              <span :class="`difficulty difficulty-${plan.difficulty}`">
                {{ plan.difficultyLevel }}
              </span>
              <span class="category">{{ plan.category }}</span>
              <span class="duration">{{ plan.duration }}天</span>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="studyPlans.length > 0" class="search-results">
        <h2>搜索结果</h2>
        <div class="plan-grid">
          <div 
            v-for="plan in studyPlans" 
            :key="plan.id" 
            class="plan-card"
            @click="handleViewDetail(plan.id)"
          >
            <img 
              v-if="plan.coverImage" 
              :src="plan.coverImage" 
              :alt="plan.title" 
              class="plan-cover" 
            />
            <h3>{{ plan.title }}</h3>
            <p>{{ plan.description }}</p>
            <div class="plan-meta">
              <span :class="`difficulty difficulty-${plan.difficulty}`">
                {{ plan.difficultyLevel }}
              </span>
              <span class="category">{{ plan.category }}</span>
              <span class="duration">{{ plan.duration }}天</span>
            </div>
          </div>
        </div>
      </div>
    </template>
    
    <div v-else class="plan-detail">
      <button @click="handleBackToList" class="back-button">
        &larr; 返回列表
      </button>
      
      <template v-if="selectedPlan">
        <h2>{{ selectedPlan.title }}</h2>
        
        <div class="detail-header">
          <img 
            v-if="selectedPlan.coverImage" 
            :src="selectedPlan.coverImage" 
            :alt="selectedPlan.title" 
            class="detail-cover" 
          />
          
          <div class="detail-meta">
            <span :class="`difficulty difficulty-${selectedPlan.difficulty}`">
              {{ selectedPlan.difficultyLevel }}
            </span>
            <span class="category">{{ selectedPlan.category }}</span>
            <span class="duration">{{ selectedPlan.duration }}天学习计划</span>
          </div>
        </div>
        
        <div class="plan-content" v-html="selectedPlan.content"></div>
        
        <div v-if="selectedPlan.objectives?.length" class="plan-objectives">
          <h3>学习目标</h3>
          <ul>
            <li v-for="(obj, index) in selectedPlan.objectives" :key="index">
              {{ obj }}
            </li>
          </ul>
        </div>
        
        <div v-if="selectedPlan.resources?.length" class="plan-resources">
          <h3>学习资源</h3>
          <ul>
            <li v-for="(res, index) in selectedPlan.resources" :key="index">
              <a :href="res.url" target="_blank" rel="noopener noreferrer">
                {{ res.title }} ({{ res.type }})
              </a>
            </li>
          </ul>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { 
  getStudyPlans, 
  getRandomStudyPlans, 
  getStudyPlanById 
} from '@/api/studyPlan'

export default {
  name: 'StudyPlanSearch',
  setup() {
    const searchParams = ref({
      pageNumber: 1,
      pageSize: 8,
      searchTerm: '',
      difficulty: '',
      category: ''
    })
    
    const studyPlans = ref([])
    const recommendedPlans = ref([])
    const loading = ref(false)
    const error = ref(null)
    const selectedPlan = ref(null)
    const showDetail = ref(false)

    // 加载随机推荐的学习计划
    onMounted(async () => {
      try {
        const plans = await getRandomStudyPlans(3)
        recommendedPlans.value = plans
      } catch (err) {
        console.error('加载推荐学习计划失败:', err)
      }
    })

    // 搜索学习计划
    const handleSearch = async () => {
      loading.value = true
      error.value = null
      
      try {
        const response = await getStudyPlans(searchParams.value)
        studyPlans.value = response.items
      } catch (err) {
        error.value = '搜索学习计划失败，请稍后重试'
        console.error('搜索错误:', err)
      } finally {
        loading.value = false
      }
    }

    // 查看学习计划详情
    const handleViewDetail = async (id) => {
      loading.value = true
      try {
        const plan = await getStudyPlanById(id)
        selectedPlan.value = plan
        showDetail.value = true
      } catch (err) {
        error.value = '获取学习计划详情失败'
        console.error('获取详情错误:', err)
      } finally {
        loading.value = false
      }
    }

    // 返回搜索结果列表
    const handleBackToList = () => {
      showDetail.value = false
      selectedPlan.value = null
    }

    return {
      searchParams,
      studyPlans,
      recommendedPlans,
      loading,
      error,
      selectedPlan,
      showDetail,
      handleSearch,
      handleViewDetail,
      handleBackToList
    }
  }
}
</script>

<style scoped>
/* 将之前styles/studyPlan.scss的内容直接移到这里 */
.study-plan-search-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.search-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-controls input,
.search-controls select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.search-controls input {
  flex: 1;
  min-width: 200px;
}

.search-controls select {
  min-width: 150px;
}

.search-controls button {
  padding: 8px 16px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.search-controls button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.error-message {
  color: #ff4444;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #ffeeee;
  border-radius: 4px;
}

.plan-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.plan-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.plan-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.plan-cover {
  width: 100%;
  height: 160px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 10px;
}

.plan-card h3 {
  margin: 0 0 10px;
  font-size: 18px;
  color: #333;
}

.plan-card p {
  margin: 0 0 15px;
  color: #666;
  font-size: 14px;
  line-height: 1.4;
}

.plan-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
}

.difficulty {
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: bold;
}

.difficulty-1 {
  background-color: #d4edda;
  color: #155724;
}

.difficulty-2 {
  background-color: #fff3cd;
  color: #856404;
}

.difficulty-3 {
  background-color: #f8d7da;
  color: #721c24;
}

.category {
  background-color: #e2e3e5;
  color: #383d41;
  padding: 2px 6px;
  border-radius: 4px;
}

.duration {
  color: #0c5460;
  background-color: #d1ecf1;
  padding: 2px 6px;
  border-radius: 4px;
}

.plan-detail {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.back-button {
  background: none;
  border: none;
  color: #007bff;
  cursor: pointer;
  font-size: 16px;
  margin-bottom: 20px;
  padding: 0;
}

.back-button:hover {
  text-decoration: underline;
}

.detail-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.detail-cover {
  width: 300px;
  height: auto;
  border-radius: 8px;
}

.detail-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.plan-content {
  line-height: 1.6;
  margin-bottom: 30px;
}

.plan-objectives,
.plan-resources {
  margin-bottom: 20px;
}

.plan-objectives h3,
.plan-resources h3 {
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
  margin-bottom: 15px;
}

.plan-objectives ul,
.plan-resources ul {
  padding-left: 20px;
}

.plan-resources a {
  color: #007bff;
  text-decoration: none;
}

.plan-resources a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .detail-header {
    flex-direction: column;
  }
  
  .detail-cover {
    width: 100%;
  }
}
</style>