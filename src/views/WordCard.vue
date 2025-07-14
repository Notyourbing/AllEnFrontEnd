<template>
  <el-card class="word-item" shadow="hover">
    <!-- 单词卡片标题部分 -->
    <div class="word-header">
      <h3 class="word-title">{{ word.text }}</h3>
      <el-tag size="small" :type="getExamType(word.examType)">{{ word.examType }}</el-tag>
    </div>
    <!-- 单词卡片内容部分 -->
    <div class="word-content">
      <p class="pronunciation">/{{ word.pronunciation }}/</p>
      <p class="translation">{{ word.translation }}</p>
      <p class="example">{{ word.example }}</p>
    </div>
    <!-- 单词卡片脚注部分 -->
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
      </div>
    </div>
  </el-card>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Star, StarFilled } from '@element-plus/icons-vue';
import { Word } from './types';

export default defineComponent({
  name: 'WordCard',
  components: {
    Star,
    StarFilled
  },
  props: {
    word: {
      type: Object as PropType<Word>,
      required: true
    }
  },
  methods: {
    getExamType(examType: string) {
      switch (examType) {
        case 'CET-4': return 'success';
        case 'CET-6': return '';
        case '考研英语': return 'danger';
        default: return 'info';
      }
    },
    toggleBookmark(word: Word) {
      this.$emit('toggle-bookmark', word);
    }
  }
});
</script>

<style scoped>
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
  margin-bottom: 30px;
  margin: 5px 0;
  font-size: 18px;
}

.translation {
  color: #303133;
  font-weight: 500; 
  margin-bottom: 10px;
  margin: 10px 0;
  font-size: 24px;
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

@media (max-width: 768px) {
  .word-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>