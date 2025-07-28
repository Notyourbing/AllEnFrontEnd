<template>
  <div class="add-new-study-plan">
    <div class="page-header">
      <el-button type="text" @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回日历
      </el-button>
      <h1>添加学习计划</h1>
    </div>

    <!-- 搜索区域 -->
    <div class="search-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>搜索学习计划</span>
            <el-button 
              type="primary" 
              @click="openCustomPlanDialog"
            >
              <el-icon><Plus /></el-icon>
              自定义学习计划
            </el-button>
          </div>
        </template>
        
        <el-form :inline="true">
          <el-form-item label="计划ID">
            <el-input
              v-model.number="searchId"
              placeholder="请输入计划ID"
              clearable
              @clear="resetSearch"
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              :disabled="!searchId"
              @click="handleSearch"
              :loading="loading"
            >
              查询
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <el-icon class="loading-icon"><Loading /></el-icon>
      正在查询中...
    </div>

    <!-- 错误提示 -->
    <div v-if="errorMessage" class="error-message">
      <el-alert :title="errorMessage" type="error" show-icon />
    </div>

    <!-- 计划详情展示 -->
    <div v-if="currentPlan" class="plan-detail">
      <h3 class="plan-title">{{ currentPlan.title }}</h3>
      
      <div class="plan-meta">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="计划ID">{{ currentPlan.id }}</el-descriptions-item>
          <el-descriptions-item label="用户ID">{{ currentPlan.userId }}</el-descriptions-item>
          <el-descriptions-item label="计划日期">{{ formatDate(currentPlan.planDate) }}</el-descriptions-item>
          <el-descriptions-item label="持续时间">{{ currentPlan.duration }}天</el-descriptions-item>
          <el-descriptions-item label="计划类型">
            <el-tag :type="getPlanTypeTag(currentPlan.planType)">
              {{ currentPlan.planType }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(currentPlan.status)">
              {{ currentPlan.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="单词数量">{{ currentPlan.wordCount }}</el-descriptions-item>
          <el-descriptions-item label="文章数量">{{ currentPlan.articleCount }}</el-descriptions-item>
        </el-descriptions>
      </div>
      
      <div class="action-buttons">
        <el-button type="primary" @click="addToMyPlans">添加到我的计划</el-button>
      </div>
    </div>

    <!-- 推荐学习计划 -->
    <div class="recommend-plan-section">
      <h3 class="recommend-title">推荐学习计划</h3>
      <el-button
        type="primary"
        @click="fetchRandomPlans"
        :loading="recommendLoading"
        :icon="Refresh"
      >
        换一批
      </el-button>
      
      <div v-if="recommendLoading" class="loading-state">
        <el-icon class="loading-icon"><Loading /></el-icon>
        正在加载推荐计划...
      </div>
      
      <div v-if="recommendError" class="error-message">
        <el-alert :title="recommendError" type="error" show-icon />
      </div>
      
      <div v-if="recommendPlans.length > 0" class="recommend-plans">
        <el-row :gutter="20">
          <el-col
            v-for="plan in recommendPlans"
            :key="plan.id"
            :xs="24"
            :sm="12"
            :md="8"
          >
            <el-card class="plan-card" shadow="hover" @click="selectRecommendPlan(plan)">
              <div class="card-header">
                <h4>{{ plan.title }}</h4>
                <el-tag :type="getPlanTypeTag(plan.planType)" size="small">
                  {{ plan.planType }}
                </el-tag>
              </div>
              <div class="card-content">
                <p><span class="label">持续时间:</span> {{ plan.duration }}天</p>
                <p><span class="label">单词数量:</span> {{ plan.wordCount }}</p>
                <p><span class="label">文章数量:</span> {{ plan.articleCount }}</p>
                <p><span class="label">口语练习:</span> {{ plan.oralTime }}分钟</p>
              </div>
              <div class="card-footer">
                <el-tag :type="getStatusTag(plan.status)" size="small">
                  {{ plan.status }}
                </el-tag>
                <span class="plan-date">{{ formatDate(plan.planDate) }}</span>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      
      <div v-if="!recommendLoading && recommendPlans.length === 0 && !recommendError" class="empty-state">
        <el-empty description="暂无推荐学习计划" />
      </div>
    </div>

    <!-- 自定义学习计划弹窗 -->
    <CustomStudyPlan 
      v-model:visible="customPlanDialogVisible" 
      :plan="editingPlan"
      @save="handleSaveCustomPlan"
    />
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft, Plus, Loading, Refresh } from '@element-plus/icons-vue';
import CustomStudyPlan from './CustomStudyPlan.vue';

export default {
  name: 'AddNewStudyPlan',
  components: {
    ArrowLeft,
    Loading,
    Refresh,
    CustomStudyPlan
  },
  setup() {
    const router = useRouter();
    const searchId = ref('');
    const loading = ref(false);
    const errorMessage = ref('');
    const currentPlan = ref(null);
    const customPlanDialogVisible = ref(false);
    const editingPlan = ref(null);
    
    // 推荐计划相关状态
    const recommendPlans = ref([]);
    const recommendLoading = ref(false);
    const recommendError = ref('');
    const recommendLimit = ref(3); // 默认获取3条推荐计划

    // 返回日历
    const handleBack = () => {
      router.push({ name: 'StudyPlansView' });
    };

    // 打开自定义计划弹窗
    const openCustomPlanDialog = () => {
      editingPlan.value = null;
      customPlanDialogVisible.value = true;
    };

    // 处理搜索
    const handleSearch = async () => {
      if (!searchId.value) return;
      
      loading.value = true;
      errorMessage.value = '';
      currentPlan.value = null;

      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // 模拟数据
        const mockPlans = [
          {
            id: 101,
            userId: 'user123',
            title: '词汇扩展计划',
            planDate: new Date(),
            duration: 7,
            planType: '词汇',
            status: '进行中',
            wordCount: 140,
            articleCount: 5,
            oralTime: 30,
            wordIds: '101,102,103,104,105'
          },
          {
            id: 102,
            userId: 'user123',
            title: '语法强化训练',
            planDate: new Date(),
            duration: 14,
            planType: '语法',
            status: '未开始',
            wordCount: 80,
            articleCount: 10,
            oralTime: 20,
            wordIds: '201,202,203,204,205'
          }
        ];
        
        const foundPlan = mockPlans.find(plan => plan.id === searchId.value);
        if (foundPlan) {
          currentPlan.value = foundPlan;
        } else {
          errorMessage.value = `未找到ID为 ${searchId.value} 的学习计划`;
        }
      } catch (error) {
        errorMessage.value = `查询失败: ${error.message}`;
      } finally {
        loading.value = false;
      }
    };

    // 重置搜索
    const resetSearch = () => {
      searchId.value = '';
      currentPlan.value = null;
      errorMessage.value = '';
    };

    // 格式化日期
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleString();
    };

    // 获取计划类型标签样式
    const getPlanTypeTag = (type) => {
      switch (type) {
        case '词汇': return 'success';
        case '语法': return 'info';
        case '阅读': return 'warning';
        case '听力': return '';
        default: return '';
      }
    };

    // 获取状态标签样式
    const getStatusTag = (status) => {
      switch (status) {
        case '进行中': return 'warning';
        case '已完成': return 'success';
        case '已取消': return 'danger';
        default: return '';
      }
    };

    // 获取随机学习计划
    const fetchRandomPlans = async () => {
      recommendLoading.value = true;
      recommendError.value = '';
      
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // 模拟数据
        recommendPlans.value = [
          {
            id: 201,
            userId: 'user123',
            title: '基础词汇训练',
            planDate: new Date(),
            duration: 7,
            planType: '词汇',
            status: '未开始',
            wordCount: 100,
            articleCount: 3,
            oralTime: 15,
            wordIds: '301,302,303,304,305'
          },
          {
            id: 202,
            userId: 'user123',
            title: '中级阅读挑战',
            planDate: new Date(),
            duration: 14,
            planType: '阅读',
            status: '未开始',
            wordCount: 200,
            articleCount: 8,
            oralTime: 25,
            wordIds: '401,402,403,404,405'
          },
          {
            id: 203,
            userId: 'user123',
            title: '口语强化训练',
            planDate: new Date(),
            duration: 21,
            planType: '口语',
            status: '未开始',
            wordCount: 150,
            articleCount: 5,
            oralTime: 45,
            wordIds: '501,502,503,504,505'
          }
        ];
      } catch (error) {
        recommendError.value = `获取推荐计划失败: ${error.message}`;
      } finally {
        recommendLoading.value = false;
      }
    };

    // 选择推荐计划
    const selectRecommendPlan = (plan) => {
      searchId.value = plan.id;
      handleSearch();
    };

    // 添加到我的计划
    const addToMyPlans = () => {
      if (!currentPlan.value) return;
      ElMessage.success(`已添加计划: ${currentPlan.value.title}`);
    };

    // 处理保存自定义计划
    const handleSaveCustomPlan = (plan) => {
      ElMessage.success(`自定义计划保存成功: ${plan.title}`);
      customPlanDialogVisible.value = false;
    };

    // 组件挂载时获取推荐计划
    onMounted(() => {
      fetchRandomPlans();
    });

    return {
      searchId,
      loading,
      errorMessage,
      currentPlan,
      recommendPlans,
      recommendLoading,
      recommendError,
      customPlanDialogVisible,
      editingPlan,
      ArrowLeft,
      Plus,
      Loading,
      Refresh,
      handleBack,
      openCustomPlanDialog,
      handleSearch,
      resetSearch,
      formatDate,
      getPlanTypeTag,
      getStatusTag,
      fetchRandomPlans,
      selectRecommendPlan,
      addToMyPlans,
      handleSaveCustomPlan
    };
  }
};
</script>

<style scoped>
.add-new-study-plan {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.page-header h1 {
  margin: 0 auto;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.search-section {
  margin-bottom: 30px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.loading-state {
  text-align: center;
  padding: 40px 0;
  color: #666;
}

.loading-icon {
  animation: rotating 2s linear infinite;
  margin-right: 10px;
}

@keyframes rotating {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.error-message {
  margin: 20px 0;
}

.plan-detail {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
  margin-bottom: 30px;
}

.plan-title {
  text-align: center;
  margin-bottom: 20px;
  color: #409eff;
}

.action-buttons {
  margin-top: 20px;
  text-align: center;
}

/* 推荐计划样式 */
.recommend-plan-section {
  margin-top: 40px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.recommend-title {
  display: inline-block;
  margin-right: 20px;
  color: #333;
}

.recommend-plans {
  margin-top: 20px;
}

.plan-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.plan-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px 0 rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.card-header h4 {
  margin: 0;
  color: #409eff;
}

.card-content {
  margin: 10px 0;
}

.card-content p {
  margin: 5px 0;
  color: #666;
}

.card-content .label {
  display: inline-block;
  width: 80px;
  color: #999;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.plan-date {
  font-size: 12px;
  color: #999;
}

.empty-state {
  margin-top: 50px;
}
</style>