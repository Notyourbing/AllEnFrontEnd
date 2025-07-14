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

        <!-- 单词卡片列表 -->
        <WordList
          :words="filteredWords"
          :loading="loading"
          :active-tab="activeTab"
          @toggle-bookmark="toggleBookmark"
        />
      </div>

      <!-- 学习模式 -->
      <div v-else class="learning-mode">
        <LearningMode
          :words-to-learn="wordsToLearn"
          :current-word-index="currentWordIndex"
          :current-mode="currentMode"
          :meaning-options="meaningOptions"
          :word-options="wordOptions"
          :user-spelling="userSpelling"
          :show-result="showResult"
          :is-answer-correct="isAnswerCorrect"
          @stop-learning="stopLearning"
          @prev-word="prevWord"
          @next-word="nextWord"
          @check-answer="checkAnswer"
          @update:userSpelling="val => userSpelling = val"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Reading } from '@element-plus/icons-vue';
import WordList from './WordList.vue';
import LearningMode from './LearningMode.vue';
import { Word, Option } from './types';

export default defineComponent({
  name: 'WordLearning',
  components: {
    Reading,
    WordList,
    LearningMode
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
    });
    
    // 模拟数据
    const words = ref<Word[]>([
      {
        id: 1,
        text: 'persistent',
        pronunciation: 'pərˈsɪstənt',
        translation: '持续的，坚持不懈的',
        examType: 'CET-6',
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
        examType: 'CET-4',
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
        examType: '考研英语',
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
        examType: 'CET-6',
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
        examType: 'CET-6',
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
        examType: 'CET-6',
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
        examType: 'CET-4',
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
        examType: '考研英语',
        example: 'This algorithm can process large amounts of data efficiently.',
        learned: true,
        bookmarked: false,
        errorCount: 1
      }
    ]);
    
    // 计算属性
    const filteredWords = computed(() => {
      let result = words.value;
      
      if (activeTab.value === 'new') {
        result = result.filter(word => !word.learned);
      } else if (activeTab.value === 'review') {
        result = result.filter(word => word.learned);
      } else if (activeTab.value === 'bookmark') {
        result = result.filter(word => word.bookmarked);
      }
      
      if (filters.examType) {
        result = result.filter(word => word.examType === filters.examType);
      }
      
      return result;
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
        loading.value = false;
      }, 300);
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
      filters,
      
      // 数据
      words,
      filteredWords,
      wordsToLearn,
      currentWord,
      meaningOptions,
      wordOptions,
      
      // 进度相关
      learnedToday,
      learnedWordsCount,
      learningProgress,
      progressColor,
      
      // 方法
      searchWords,
      toggleBookmark,
      startLearning,
      stopLearning,
      checkAnswer,
      nextWord,
      prevWord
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

  .learning-mode {
    margin-bottom: 30px;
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
  }
</style>