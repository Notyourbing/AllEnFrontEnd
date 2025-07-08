<template>
  <div class="read-learning">
    <div class="reading-container">
      <!-- 顶部标题 -->
      <div class="page-header">
        <h1>阅读训练</h1>
        <p>按课程类别、文章类型或难度筛选阅读材料，提升您的阅读理解能力</p>
      </div>
      
      <!-- 筛选区域 -->
      <el-card class="filter-card" shadow="hover">
        <div class="filter-section">
          <el-select v-model="filters.courseLevel" placeholder="课程类别" clearable>
            <el-option label="基础" value="基础"></el-option>
            <el-option label="进阶" value="进阶"></el-option>
            <el-option label="高级" value="高级"></el-option>
          </el-select>
          
          <el-select v-model="filters.articleType" placeholder="文章类型" clearable>
            <el-option label="新闻" value="新闻"></el-option>
            <el-option label="故事" value="故事"></el-option>
            <el-option label="说明文" value="说明文"></el-option>
            <el-option label="科技" value="科技"></el-option>
          </el-select>
          
          <el-select v-model="filters.difficulty" placeholder="难度等级" clearable>
            <el-option label="初级" value="初级"></el-option>
            <el-option label="中级" value="中级"></el-option>
            <el-option label="高级" value="高级"></el-option>
          </el-select>
          
          <el-button type="primary" @click="searchReadings" :loading="loading">
            <el-icon class="el-icon--left"><Search /></el-icon>搜索
          </el-button>
        </div>
      </el-card>

      <!-- 阅读材料列表 -->
      <div v-if="!selectedReading" class="reading-list">
        <el-empty v-if="readings.length === 0 && !loading" description="暂无阅读材料" />
        
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="3" animated />
          <el-skeleton :rows="3" animated />
        </div>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="reading in readings" :key="reading.id">
            <el-card class="reading-item" shadow="hover" @click="selectReading(reading)">
              <div class="reading-cover">
                <img :src="reading.coverImage || 'https://via.placeholder.com/300x150?text=Reading'" alt="封面">
                <div class="reading-difficulty">{{ reading.difficultyLevel }}</div>
              </div>
              
              <div class="reading-info">
                <h3 class="reading-title">{{ reading.title }}</h3>
                
                <div class="reading-tags">
                  <el-tag size="small" type="success">{{ reading.articleType }}</el-tag>
                  <el-tag size="small" type="info">{{ reading.courseLevel }}</el-tag>
                </div>
                
                <p class="reading-preview">{{ reading.content.substring(0, 80) }}...</p>
                
                <div class="reading-meta">
                  <span><el-icon><Clock /></el-icon> {{ reading.estimatedTime || 15 }}分钟</span>
                  <span><el-icon><Document /></el-icon> {{ reading.wordCount || 500 }}字</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 分页 -->
        <div class="pagination-container" v-if="readings.length > 0">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[8, 16, 24, 32]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalReadings"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 阅读详情页 - 电子书式滑动浏览 -->
      <div v-else class="reading-detail">
        <el-card class="detail-card" shadow="hover">
          <!-- 顶部操作栏 -->
          <div class="detail-header">
            <div class="left-actions">
              <el-button @click="backToList" plain>
                <el-icon class="el-icon--left"><ArrowLeft /></el-icon>返回列表
              </el-button>
            </div>
            
            <div class="center-title">
              {{ selectedReading.title }}
            </div>
            
            <div class="right-actions">
              <el-button-group>
                <el-button plain title="上一页" :disabled="currentPage <= 1" @click="prevPage">
                  <el-icon><ArrowLeft /></el-icon>
                </el-button>
                <el-button plain>{{ currentPage }}/{{ totalPages }}</el-button>
                <el-button plain title="下一页" :disabled="currentPage >= totalPages" @click="nextPage">
                  <el-icon><ArrowRight /></el-icon>
                </el-button>
              </el-button-group>
            </div>
          </div>
          
          <!-- 阅读内容 - 电子书式 -->
          <div class="e-book-container" ref="ebookContainer">
            <div class="e-book-content" :style="{ transform: `translateX(-${(currentPage - 1) * 100}%)` }">
              <div v-for="(page, index) in contentPages" :key="index" class="e-book-page">
                <div class="page-content" v-html="page"></div>
              </div>
            </div>
          </div>
          
          <!-- 底部操作栏 -->
          <div class="detail-footer">
            <el-button type="primary" @click="startPractice" v-if="!practiceStarted">
              开始练习
            </el-button>
            <div v-else class="practice-timer">
              <el-icon><Timer /></el-icon>
              <span>{{ formatTime(practiceTime) }}</span>
              <el-button type="success" @click="finishPractice">
                完成练习
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Search, ArrowLeft, ArrowRight, Clock, Document, Timer } from '@element-plus/icons-vue';

interface Reading {
  id: number;
  title: string;
  content: string;
  difficultyLevel: string;
  articleType: string;
  courseLevel: string;
  coverImage?: string;
  estimatedTime?: number;
  wordCount?: number;
}

export default defineComponent({
  name: 'ReadLearning',
  components: {
    Search,
    ArrowLeft,
    ArrowRight,
    Clock,
    Document,
    Timer
  },
  setup() {
    // 列表相关
    const readings = ref<Reading[]>([]);
    const loading = ref(false);
    const currentPage = ref(1);
    const pageSize = ref(8);
    const totalReadings = ref(0);
    
    // 筛选条件
    const filters = reactive({
      courseLevel: '',
      articleType: '',
      difficulty: ''
    });
    
    // 详情相关
    const selectedReading = ref<Reading | null>(null);
    const contentPages = ref<string[]>([]);
    const currentPageInBook = ref(1);
    const totalPages = ref(1);
    const practiceStarted = ref(false);
    const practiceTime = ref(0);
    let timer: number | null = null;

    // 模拟获取阅读材料列表
    const searchReadings = async () => {
      loading.value = true;
      try {
        // 模拟API调用
        setTimeout(() => {
          readings.value = [
            {
              id: 1,
              title: 'The Importance of Reading',
              content: 'Reading is an essential skill that helps expand knowledge and improve vocabulary. Regular reading has been shown to reduce stress, improve memory, and enhance concentration. Many successful people attribute their achievements to reading habits developed early in life.',
              difficultyLevel: '中级',
              articleType: '说明文',
              courseLevel: '基础',
              estimatedTime: 15,
              wordCount: 520
            },
            {
              id: 2,
              title: 'Climate Change: A Global Challenge',
              content: 'Climate change is one of the most pressing issues facing our planet today. Rising global temperatures have led to melting ice caps, extreme weather events, and threats to biodiversity. Scientists around the world are working to develop solutions to mitigate these effects.',
              difficultyLevel: '高级',
              articleType: '新闻',
              courseLevel: '进阶',
              estimatedTime: 20,
              wordCount: 650
            },
            {
              id: 3,
              title: 'The Digital Revolution',
              content: 'The digital revolution has transformed how we live, work, and communicate. From smartphones to artificial intelligence, technology continues to evolve at a rapid pace. Understanding these changes is crucial for success in the modern world.',
              difficultyLevel: '中级',
              articleType: '科技',
              courseLevel: '进阶',
              estimatedTime: 18,
              wordCount: 580
            },
            {
              id: 4,
              title: 'A Journey Through Time',
              content: 'The ancient city stood silent under the moonlight, its stone walls telling stories of a civilization long gone. Archaeologists have spent decades uncovering its secrets, piecing together the daily lives of people who lived thousands of years ago.',
              difficultyLevel: '初级',
              articleType: '故事',
              courseLevel: '基础',
              estimatedTime: 12,
              wordCount: 480
            }
          ];
          
          totalReadings.value = 16; // 模拟总数
          loading.value = false;
        }, 800);
      } catch (error) {
        console.error('获取阅读材料失败:', error);
        ElMessage.error('获取阅读材料失败');
        loading.value = false;
      }
    };

    // 分页处理
    const handleSizeChange = (size: number) => {
      pageSize.value = size;
      searchReadings();
    };
    
    const handleCurrentChange = (page: number) => {
      currentPage.value = page;
      searchReadings();
    };

    // 选择阅读材料
    const selectReading = (reading: Reading) => {
      selectedReading.value = reading;
      
      // 将内容分页 (模拟，实际项目中可能需要更复杂的分页逻辑)
      const contentLength = reading.content.length;
      const charsPerPage = 300; // 每页字符数
      
      contentPages.value = [];
      for (let i = 0; i < contentLength; i += charsPerPage) {
        const pageContent = reading.content.substring(i, i + charsPerPage);
        contentPages.value.push(`<p>${pageContent}</p>`);
      }
      
      totalPages.value = contentPages.value.length;
      currentPageInBook.value = 1;
    };

    // 返回列表
    const backToList = () => {
      if (practiceStarted.value) {
        stopTimer();
        practiceStarted.value = false;
      }
      selectedReading.value = null;
    };

    // 电子书翻页
    const prevPage = () => {
      if (currentPageInBook.value > 1) {
        currentPageInBook.value--;
      }
    };
    
    const nextPage = () => {
      if (currentPageInBook.value < totalPages.value) {
        currentPageInBook.value++;
      }
    };

    // 练习相关
    const startPractice = () => {
      practiceStarted.value = true;
      startTimer();
      ElMessage.success('练习已开始，计时开始');
    };
    
    const finishPractice = () => {
      stopTimer();
      ElMessage.success(`练习完成！用时: ${formatTime(practiceTime.value)}`);
      
      // 这里可以添加跳转到答题页面的逻辑
      // 或者弹出答题对话框
      practiceStarted.value = false;
      
      // 模拟提交练习记录
      setTimeout(() => {
        ElMessage.success('练习记录已保存');
        backToList();
      }, 1000);
    };
    
    const startTimer = () => {
      practiceTime.value = 0;
      timer = window.setInterval(() => {
        practiceTime.value++;
      }, 1000);
    };
    
    const stopTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    
    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    onMounted(() => {
      searchReadings();
    });
    
    onUnmounted(() => {
      stopTimer();
    });

    return {
      // 列表相关
      readings,
      loading,
      filters,
      currentPage,
      pageSize,
      totalReadings,
      searchReadings,
      handleSizeChange,
      handleCurrentChange,
      
      // 详情相关
      selectedReading,
      contentPages,
      currentPage: currentPageInBook,
      totalPages,
      selectReading,
      backToList,
      prevPage,
      nextPage,
      
      // 练习相关
      practiceStarted,
      practiceTime,
      startPractice,
      finishPractice,
      formatTime
    };
  }
});
</script>

<style scoped>
.read-learning {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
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
}

.filter-section .el-select {
  width: 180px;
}

.reading-list {
  margin-bottom: 30px;
}

.reading-item {
  height: 100%;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 20px;
}

.reading-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.reading-cover {
  position: relative;
  height: 150px;
  overflow: hidden;
  border-radius: 4px;
  margin-bottom: 10px;
}

.reading-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.reading-difficulty {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(255, 102, 179, 0.8);
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.reading-info {
  padding: 10px 0;
}

.reading-title {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #333;
  height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.reading-tags {
  margin-bottom: 10px;
  display: flex;
  gap: 5px;
}

.reading-preview {
  color: #666;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 10px;
  height: 60px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.reading-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

.reading-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.loading-container {
  padding: 20px;
}

.pagination-container {
  margin-top: 30px;
  text-align: center;
}

/* 阅读详情样式 */
.detail-card {
  margin-bottom: 20px;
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

/* 电子书样式 */
.e-book-container {
  width: 100%;
  height: 500px;
  overflow: hidden;
  position: relative;
  margin-bottom: 20px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #f9f9f9;
}

.e-book-content {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.e-book-page {
  min-width: 100%;
  height: 100%;
  padding: 30px;
  box-sizing: border-box;
}

.page-content {
  line-height: 1.8;
  font-size: 16px;
  color: #333;
  height: 100%;
  overflow-y: auto;
}

.detail-footer {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.practice-timer {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ff66b3;
  font-weight: bold;
  font-size: 16px;
}
</style>