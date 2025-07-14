<template>
  <div class="word-learning">
    <div class="learning-container">
      <!-- 顶部标题 -->
      <div class="page-header">
        <h1>单词学习</h1>
        <p>按考试大纲、难度或分类筛选单词，系统记录您的学习进度</p>
      </div>
      
      <div v-if="!isLearning">
        <!-- 筛选区域 -->
        <el-card class="filter-card" shadow="hover">
          <div class="filter-section" style="display: flex; justify-content: space-between; align-items: center;">
            <el-select v-model="filters.examType" placeholder="考试大纲" clearable>
              <el-option label="CET-4" value="CET-4"></el-option>
              <el-option label="CET-6" value="CET-6"></el-option>
              <el-option label="考研英语" value="考研英语"></el-option>
              <el-option label="雅思" value="雅思"></el-option>
              <el-option label="托福" value="托福"></el-option>
            </el-select>
            
            <el-button-group>
              <el-button 
                type="primary" 
                @click="searchWords('new')" 
                :loading="loading"
                :plain="activeTab !== 'new'">
                新词学习
              </el-button>
              <el-button 
                type="primary" 
                @click="searchWords('review')" 
                :loading="loading"
                :plain="activeTab !== 'review'">
                复习单词
              </el-button>
              <el-button 
                type="primary" 
                @click="searchWords('bookmark')" 
                :loading="loading"
                :plain="activeTab !== 'bookmark'">
                生词本
              </el-button>
            </el-button-group>
          </div>
        </el-card>

        <!-- 学习进度 -->
        <el-card class="progress-card" shadow="hover">
          <div class="progress-content">
            <div class="progress-stats">
              <div class="stat-item">
                <span class="stat-label">已学单词</span>
                <span class="stat-value">{{ learnedWordsCount }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">今日学习</span>
                <span class="stat-value">{{ learnedToday }}</span>
              </div>
            </div>
            <el-button 
              type="primary" 
              @click="startLearning" 
              :disabled="wordsToLearn.length === 0"
              round>
              <el-icon class="el-icon--left"><Reading /></el-icon>
              开始学习
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- 单词卡片列表 -->
      <div v-if="!isLearning" class="word-list-container">
        <el-empty v-if="filteredWords.length === 0 && !loading" :description="activeTab === 'bookmark' ? '生词本为空' : '暂无单词数据'" />
        
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="3" animated />
          <el-skeleton :rows="3" animated />
        </div>
        
        <el-row :gutter="20" class="word-list-grid">
          <el-col 
            :xs="24" 
            :sm="12" 
            :md="8" 
            :lg="6" 
            v-for="word in paginatedWords" 
            :key="word.id"
            class="word-card-col">
            <el-card class="word-item" shadow="hover">
              <div class="word-header">
                <h3 class="word-title">{{ word.text }}</h3>
                <el-tag size="small" :type="getDifficultyType(word.difficulty)">
                  {{ word.difficulty }}
                </el-tag>
              </div>
              
              <div class="word-content">
                <p class="pronunciation">/{{ word.pronunciation }}/</p>
                <p class="translation">{{ word.translation }}</p>
                <p class="example">{{ word.example }}</p>
              </div>
              
              <div class="word-footer">
                <el-button 
                  size="small" 
                  :type="word.bookmarked ? 'warning' : 'text'" 
                  @click="toggleBookmark(word)"
                  class="bookmark-btn">
                  <el-icon class="bookmark-icon">
                    <StarFilled v-if="word.bookmarked" />
                    <Star v-else />
                  </el-icon>
                </el-button>
                
                <div class="word-meta">
                  <el-tag v-if="word.learned" type="success" size="small">已学</el-tag>
                  <el-tag v-else type="info" size="small">未学</el-tag>
                  <el-tag size="small" :type="getExamType(word.examType)">{{ word.examType }}</el-tag>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 分页 -->
        <div class="pagination-container" v-if="filteredWords.length > 0">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[8, 16, 24, 32]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalWords"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 学习模式 -->
      <div v-else class="learning-mode">
        <el-card class="learning-card" shadow="hover">
          <!-- 顶部操作栏 -->
          <div class="detail-header">
            <div class="left-actions">
              <el-button @click="stopLearning" plain>
                <el-icon class="el-icon--left"><ArrowLeft /></el-icon>返回列表
              </el-button>
            </div>
            
            <div class="center-title">
              <!-- {{ currentWord.text }} ({{ currentWordIndex + 1 }}/{{ wordsToLearn.length }}) -->
              ({{ currentWordIndex + 1 }}/{{ wordsToLearn.length }})
            </div>
            
            <div class="right-actions">
              <el-button-group>
                <el-button plain title="上一个" :disabled="currentWordIndex <= 0" @click="prevWord">
                  <el-icon><ArrowLeft /></el-icon>
                </el-button>
                <!-- <el-button plain>{{ currentModeText }}</el-button> -->
                <el-button plain title="下一个" :disabled="currentWordIndex >= wordsToLearn.length - 1" @click="nextWord">
                  <el-icon><ArrowRight /></el-icon>
                </el-button>
              </el-button-group>
            </div>
          </div>
          
          <!-- 学习内容 -->
          <div class="learning-content">
            <div v-if="!showResult" class="question-area">
              <!-- 模式1: 英选中 -->
              <div v-if="currentMode === 'meaning'" class="mode-meaning">
                <h2 class="word-text">{{ currentWord.text }}</h2>
                <p class="pronunciation">/{{ currentWord.pronunciation }}/</p>
                <p class="question">请选择正确的中文释义:</p>
                
                <div class="options">
                  <el-button 
                    v-for="(option, index) in meaningOptions" 
                    :key="index"
                    class="option-button"
                    @click="checkAnswer(option.isCorrect)"
                    size="large">
                    {{ option.text }}
                  </el-button>
                </div>
              </div>
              
              <!-- 模式2: 中选英 -->
              <div v-else-if="currentMode === 'word'" class="mode-word">
                <h2 class="translation">{{ currentWord.translation }}</h2>
                <p class="question">请选择对应的英文单词:</p>
                
                <div class="options">
                  <el-button 
                    v-for="(option, index) in wordOptions" 
                    :key="index"
                    class="option-button"
                    @click="checkAnswer(option.isCorrect)"
                    size="large">
                    {{ option.text }}
                  </el-button>
                </div>
              </div>
              
              <!-- 模式3: 拼写 -->
              <div v-else class="mode-spelling">
                <h2 class="translation">{{ currentWord.translation }}</h2>
                <p class="question">请拼写对应的英文单词:</p>
                
                <el-input 
                  v-model="userSpelling" 
                  placeholder="输入单词拼写"
                  @keyup.enter="checkAnswer(userSpelling.toLowerCase() === currentWord.text.toLowerCase())"
                  size="large">
                </el-input>
                
                <el-button 
                  type="primary" 
                  @click="checkAnswer(userSpelling.toLowerCase() === currentWord.text.toLowerCase())"
                  :disabled="!userSpelling"
                  size="large"
                  class="check-button">
                  检查
                </el-button>
              </div>
            </div>
            <!-- 结果反馈 -->
            <div v-else class="result-feedback" :class="isAnswerCorrect ? 'correct' : 'wrong'">
              <div class="feedback-content">
                <el-icon class="feedback-icon">
                  <CircleCheck v-if="isAnswerCorrect" />
                  <CircleClose v-else />
                </el-icon>
                <h3 v-if="isAnswerCorrect" class="feedback-title">回答正确!</h3>
                <h3 v-else class="feedback-title">回答错误</h3>
                
                <div class="word-info">
                  <p><span class="label">单词:</span> {{ currentWord.text }}</p>
                  <p><span class="label">发音:</span> /{{ currentWord.pronunciation }}/</p>
                  <p><span class="label">释义:</span> {{ currentWord.translation }}</p>
                  <p><span class="label">例句:</span> {{ currentWord.example }}</p>
                </div>
              </div>
              
              <el-button 
                type="primary" 
                @click="nextWord"
                class="next-button"
                size="large">
                继续学习
              </el-button>
            </div>
          </div>
          
          <!-- 底部进度条 -->
          <div class="progress-bar">
            <el-progress 
              :percentage="learningProgress" 
              :stroke-width="8" 
              :color="progressColor"
              :show-text="false">
            </el-progress>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { 
  Search, 
  ArrowLeft, 
  ArrowRight, 
  Star, 
  StarFilled, 
  CircleCheck, 
  CircleClose,
  Reading
} from '@element-plus/icons-vue';

interface Word {
  id: number;
  text: string;
  pronunciation: string;
  translation: string;
  difficulty: string;
  examType: string;
  category: string;
  example: string;
  learned: boolean;
  bookmarked: boolean;
  errorCount: number;
  lastReviewed?: string;
}

interface Option {
  text: string;
  isCorrect: boolean;
}

export default defineComponent({
  name: 'WordLearning',
  components: {
    Search,
    ArrowLeft,
    ArrowRight,
    Star,
    StarFilled,
    CircleCheck,
    CircleClose,
    Reading
  },
  setup() {
    // 状态管理
    const activeTab = ref<'new' | 'review' | 'bookmark'>('new');
    const isLearning = ref(false);
    const showResult = ref(false);
    const isAnswerCorrect = ref(false);
    const userSpelling = ref('');
    const currentWordIndex = ref(0);
    const loading = ref(false);
    const currentMode = ref<'meaning' | 'word' | 'spelling'>('meaning');
    
    // 筛选条件
    const filters = reactive({
      examType: '',
      difficulty: '',
      category: ''
    });
    
    // 分页相关
    const currentPage = ref(1);
    const pageSize = ref(8);
    const totalWords = ref(0);
    
    // 模拟数据
    const words = ref<Word[]>([
      {
        id: 1,
        text: 'persistent',
        pronunciation: 'pərˈsɪstənt',
        translation: '持续的，坚持不懈的',
        difficulty: '中级',
        examType: 'CET-6',
        category: '核心词汇',
        example: 'She was persistent in her efforts to improve her English.',
        learned: false,
        bookmarked: false,
        errorCount: 0
      },
      {
        id: 2,
        text: 'diligent',
        pronunciation: 'ˈdɪlɪdʒənt',
        translation: '勤奋的',
        difficulty: '初级',
        examType: 'CET-4',
        category: '高频词汇',
        example: 'He is a diligent student who always completes his homework on time.',
        learned: true,
        bookmarked: true,
        errorCount: 2
      },
      {
        id: 3,
        text: 'ambiguous',
        pronunciation: 'æmˈbɪɡjuəs',
        translation: '模棱两可的',
        difficulty: '高级',
        examType: '考研英语',
        category: '阅读词汇',
        example: 'The instructions were ambiguous and confusing.',
        learned: false,
        bookmarked: false,
        errorCount: 0
      },
      {
        id: 4,
        text: 'resilient',
        pronunciation: 'rɪˈzɪliənt',
        translation: '有弹性的，适应力强的',
        difficulty: '中级',
        examType: '雅思',
        category: '写作词汇',
        example: 'Children are often more resilient than adults.',
        learned: false,
        bookmarked: true,
        errorCount: 1
      },
      {
        id: 5,
        text: 'ephemeral',
        pronunciation: 'ɪˈfemərəl',
        translation: '短暂的',
        difficulty: '高级',
        examType: '托福',
        category: '阅读词汇',
        example: 'The beauty of the cherry blossoms is ephemeral.',
        learned: false,
        bookmarked: false,
        errorCount: 0
      },
      {
        id: 6,
        text: 'meticulous',
        pronunciation: 'məˈtɪkjələs',
        translation: '一丝不苟的',
        difficulty: '中级',
        examType: 'CET-6',
        category: '听力词汇',
        example: 'She is meticulous in her work, checking every detail carefully.',
        learned: true,
        bookmarked: false,
        errorCount: 0
      },
      {
        id: 7,
        text: 'innovative',
        pronunciation: 'ˈɪnəveɪtɪv',
        translation: '创新的',
        difficulty: '初级',
        examType: 'CET-4',
        category: '写作词汇',
        example: 'The company is known for its innovative approach to problem solving.',
        learned: false,
        bookmarked: true,
        errorCount: 3
      },
      {
        id: 8,
        text: 'algorithm',
        pronunciation: 'ˈælɡərɪðəm',
        translation: '算法',
        difficulty: '中级',
        examType: '考研英语',
        category: '科技词汇',
        example: 'This algorithm can process large amounts of data efficiently.',
        learned: true,
        bookmarked: false,
        errorCount: 1
      }
    ]);
    
    // 计算属性
    const filteredWords = computed(() => {
      let result = words.value;
      
      // 根据标签筛选
      if (activeTab.value === 'new') {
        result = result.filter(word => !word.learned);
      } else if (activeTab.value === 'review') {
        result = result.filter(word => word.learned);
      } else if (activeTab.value === 'bookmark') {
        result = result.filter(word => word.bookmarked);
      }
      
      // 根据考试类型筛选
      if (filters.examType) {
        result = result.filter(word => word.examType === filters.examType);
      }
      
      // 根据难度筛选
      if (filters.difficulty) {
        result = result.filter(word => word.difficulty === filters.difficulty);
      }
      
      // 根据分类筛选
      if (filters.category) {
        result = result.filter(word => word.category === filters.category);
      }
      
      return result;
    });
    
    const paginatedWords = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value;
      const end = start + pageSize.value;
      return filteredWords.value.slice(start, end);
    });
    
    const wordsToLearn = computed(() => {
      if (activeTab.value === 'review') {
        return [...filteredWords.value].sort((a, b) => b.errorCount - a.errorCount);
      }
      return filteredWords.value;
    });
    
    const currentWord = computed(() => {
      return wordsToLearn.value[currentWordIndex.value];
    });
    
    const meaningOptions = computed<Option[]>(() => {
      if (!currentWord.value) return [];
      
      const wrongOptions = words.value
        .filter(word => word.id !== currentWord.value.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(word => ({
          text: word.translation,
          isCorrect: false
        }));
      
      return [
        ...wrongOptions,
        {
          text: currentWord.value.translation,
          isCorrect: true
        }
      ].sort(() => 0.5 - Math.random());
    });
    
    const wordOptions = computed<Option[]>(() => {
      if (!currentWord.value) return [];
      
      const wrongOptions = words.value
        .filter(word => word.id !== currentWord.value.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(word => ({
          text: word.text,
          isCorrect: false
        }));
      
      return [
        ...wrongOptions,
        {
          text: currentWord.value.text,
          isCorrect: true
        }
      ].sort(() => 0.5 - Math.random());
    });
    
    const currentModeText = computed(() => {
      switch (currentMode.value) {
        case 'meaning': return '英选中';
        case 'word': return '中选英';
        case 'spelling': return '拼写';
        default: return '';
      }
    });
    
    // 新增计算属性
    const learnedWordsCount = computed(() => {
      return words.value.filter(word => word.learned).length;
    });
    
    const learnedToday = ref(7);
    const learningProgress = computed(() => {
      return Math.round((currentWordIndex.value / wordsToLearn.value.length) * 100);
    });
    
    const progressColor = computed(() => {
      const percentage = Math.round((learnedToday.value / learnedWordsCount.value) * 100);
      if (percentage < 30) return '#F56C6C';
      if (percentage < 70) return '#E6A23C';
      return '#67C23A';
    });
    
    // 方法
    const searchWords = (tab: 'new' | 'review' | 'bookmark') => {
      loading.value = true;
      activeTab.value = tab;
      
      setTimeout(() => {
        totalWords.value = filteredWords.value.length;
        currentPage.value = 1;
        loading.value = false;
      }, 500);
    };
    
    const getDifficultyType = (difficulty: string) => {
      switch (difficulty) {
        case '初级': return 'success';
        case '中级': return 'warning';
        case '高级': return 'danger';
        default: return 'info';
      }
    };
    
    const getExamType = (examType: string) => {
      switch (examType) {
        case 'CET-4': return '';
        case 'CET-6': return 'info';
        case '考研英语': return 'warning';
        case '雅思': return 'success';
        case '托福': return 'danger';
        default: return 'info';
      }
    };
    
    const toggleBookmark = (word: Word) => {
      word.bookmarked = !word.bookmarked;
      const message = word.bookmarked ? '已添加到生词本' : '已从生词本移除';
      ElMessage.success(message);
    };
    
    const startLearning = () => {
      if (wordsToLearn.value.length === 0) {
        ElMessage.warning('没有可学习的单词，请调整筛选条件');
        return;
      }
      
      isLearning.value = true;
      currentWordIndex.value = 0;
      selectRandomMode();
      userSpelling.value = '';
      showResult.value = false;
    };
    
    const selectRandomMode = () => {
      const modes: ('meaning' | 'word' | 'spelling')[] = ['meaning', 'word', 'spelling'];
      currentMode.value = modes[Math.floor(Math.random() * modes.length)];
    };
    
    const stopLearning = () => {
      isLearning.value = false;
      ElMessage.info('已退出学习模式');
    };
    
    const checkAnswer = (correct: boolean) => {
      isAnswerCorrect.value = correct;
      showResult.value = true;
      
      const word = currentWord.value;
      if (correct) {
        words.value = words.value.map(w => 
          w.id === word.id ? { ...w, learned: true, errorCount: 0 } : w
        );
        learnedToday.value++;
      } else {
        words.value = words.value.map(w => 
          w.id === word.id ? { ...w, errorCount: w.errorCount + 1 } : w
        );
      }
    };
    
    const nextWord = () => {
      if (currentWordIndex.value < wordsToLearn.value.length - 1) {
        currentWordIndex.value++;
        selectRandomMode();
        userSpelling.value = '';
        showResult.value = false;
      } else {
        isLearning.value = false;
        ElMessage.success('恭喜完成本次学习!');
      }
    };
    
    const prevWord = () => {
      if (currentWordIndex.value > 0) {
        currentWordIndex.value--;
        selectRandomMode();
        userSpelling.value = '';
        showResult.value = false;
      }
    };
    
    const handleSizeChange = (size: number) => {
      pageSize.value = size;
      searchWords(activeTab.value);
    };
    
    const handleCurrentChange = (page: number) => {
      currentPage.value = page;
    };
    
    // 初始化
    onMounted(() => {
      searchWords('new');
    });
    
    return {
      // 状态管理
      activeTab,
      isLearning,
      showResult,
      isAnswerCorrect,
      userSpelling,
      currentWordIndex,
      loading,
      currentMode,
      currentPage,
      pageSize,
      totalWords,
      filters,
      
      // 数据
      words,
      filteredWords,
      paginatedWords,
      wordsToLearn,
      currentWord,
      meaningOptions,
      wordOptions,
      currentModeText,
      
      // 进度相关
      learnedToday,
      learnedWordsCount,
      learningProgress,
      progressColor,
      
      // 方法
      searchWords,
      getDifficultyType,
      getExamType,
      toggleBookmark,
      startLearning,
      stopLearning,
      checkAnswer,
      nextWord,
      prevWord,
      handleSizeChange,
      handleCurrentChange
    };
  }
});
</script>

<style scoped>
.word-learning {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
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

.filter-card {
  margin-bottom: 20px;
}

.filter-section {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
  width: 100%;
}

.filter-section .el-button-group {
  flex-shrink: 0;
}

.filter-section .el-select {
  width: 180px;
}

.progress-card {
  margin-bottom: 20px;
}

.progress-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.progress-stats {
  display: flex;
  gap: 30px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 5px;
}

.stat-value {
  color: #303133;
  font-size: 24px;
  font-weight: bold;
}

/* 单词列表样式调整 */
.word-list-container {
  margin-top: 20px;
}

.word-list-grid {
  margin-bottom: 20px;
}

.word-card-col {
  margin-bottom: 20px;
}

.word-item {
  height: 100%;
  transition: all 0.3s;
}

.word-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.word-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.word-title {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: bold;
}

.word-content {
  padding: 10px 0;
}

.pronunciation {
  color: #909399;
  font-style: italic;
  margin: 5px 0;
  font-size: 14px;
}

.translation {
  color: #303133;
  font-weight: 500;
  margin: 10px 0;
  font-size: 16px;
}

.example {
  color: #606266;
  font-size: 14px;
  margin: 10px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.word-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
}

.bookmark-btn {
  padding: 4px;
  border: none;
  background: transparent !important;
  color: var(--el-color-warning) !important;
}

.bookmark-icon {
  font-size: 18px;
  width: 1em;
  height: 1em;
}

.bookmark-btn:hover {
  transform: scale(1.1);
}

.word-meta {
  display: flex;
  gap: 5px;
}

.loading-container {
  padding: 20px;
}

.pagination-container {
  margin-top: 30px;
  text-align: center;
}

/* 学习模式样式保持不变 */
/* 学习模式样式 */
.learning-mode {
  margin-bottom: 30px;
}

.learning-card {
  border-radius: 12px;
  width: 100%;
  min-width: 0;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.center-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  text-align: center;
  flex: 1;
  margin: 0 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.learning-content {
  padding: 20px;
  min-height: 400px;
  display: flex;
  flex-direction: column;
}

.question-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.word-text {
  font-size: 32px;
  color: #303133;
  margin-bottom: 10px;
}

.translation {
  font-size: 24px;
  color: #303133;
  margin-bottom: 10px;
}

.pronunciation {
  color: #909399;
  font-style: italic;
  margin-bottom: 30px;
  font-size: 18px;
}

.question {
  color: #606266;
  margin-bottom: 30px;
  font-size: 16px;
}

.options {
  display: grid;
  grid-template-columns: 1fr; /* 单列布局 */
  gap: 15px;
  margin-top: 20px;
  width: 100%; /* 确保宽度一致 */
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.option-button {
  width: 100%; /* 按钮宽度填满容器 */
  padding: 15px;
  font-size: 16px;
  text-align: center; /* 文字居中 */
  box-sizing: border-box; /* 包含padding在宽度内 */
}

/* 针对Element UI按钮的特殊调整 */
.option-button.el-button {
  justify-content: center;
  margin: 0;
}

.mode-spelling {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  flex: 1;
  justify-content: center;
}

.mode-spelling .el-input {
  width: 100%;
  max-width: 400px;
  margin-bottom: 20px;
}

.check-button {
  width: 120px;
}

.result-feedback {
  margin-top: 20px;
  padding: 30px;
  border-radius: 8px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.result-feedback.correct {
  background-color: #f0f9eb;
  color: #67c23a;
}

.result-feedback.wrong {
  background-color: #fef0f0;
  color: #f56c6c;
}

.feedback-content {
  margin-bottom: 20px;
}

.feedback-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.feedback-title {
  margin: 0 0 20px 0;
  font-size: 24px;
}

.word-info {
  text-align: left;
  margin-top: 20px;
}

.word-info p {
  margin: 10px 0;
  line-height: 1.6;
}

.word-info .label {
  font-weight: bold;
  margin-right: 10px;
}

.next-button {
  margin-top: 30px;
  width: 200px;
  align-self: center;
}

.progress-bar {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-section .el-select {
    width: 100%;
  }
  
  .progress-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .progress-stats {
    width: 100%;
    justify-content: space-between;
  }
  
  .word-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>