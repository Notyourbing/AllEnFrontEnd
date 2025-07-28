<template>
  <div class="my-study-plans">
    <div class="page-header">
      <el-button type="text" @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回日历
      </el-button>
      <h1>我的学习计划</h1>
    </div>

    <div v-if="studyPlans.length > 0" class="plans-container">
      <el-row :gutter="20">
        <el-col 
          v-for="plan in studyPlans" 
          :key="plan.id"
          :xs="24" 
          :sm="12" 
          :md="8"
          :lg="6"
        >
          <el-card class="plan-card" shadow="hover">
            <div class="card-header">
              <div class="plan-type" :style="{ backgroundColor: plan.color }">
                {{ plan.type }}
              </div>
              <h3 class="plan-title">{{ plan.title }}</h3>
            </div>
            
            <div class="card-content">
              <p class="plan-dates">
                <el-icon><Calendar /></el-icon>
                {{ plan.startDate }} 至 {{ plan.endDate }}
              </p>
              <p class="plan-content">{{ plan.content }}</p>
            </div>
            
            <div class="card-footer">
              <el-progress 
                :percentage="plan.progress" 
                :status="getProgressStatus(plan.progress)" 
                text-inside
              />
              
              <div class="actions">
                <el-button type="primary" size="small" @click="handleEditPlan(plan)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="handleDeletePlan(plan)">
                  删除
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div v-else class="empty-state">
      <el-empty description="暂无学习计划">
        <el-button type="primary" @click="navigateToAdd">创建学习计划</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Calendar } from '@element-plus/icons-vue';
import dayjs from 'dayjs';

export default {
  name: 'MyStudyPlans',
  components: {
    ArrowLeft,
    Calendar
  },
  setup() {
    const router = useRouter();
    
    // 学习计划数据
    const studyPlans = ref([
      {
        id: 1,
        title: '词汇扩展计划',
        type: '词汇',
        startDate: dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
        endDate: dayjs().add(5, 'day').format('YYYY-MM-DD'),
        content: '每天学习20个新单词，复习前一天的单词，每周进行一次词汇测试',
        color: '#3498db',
        progress: 40
      },
      {
        id: 2,
        title: '语法强化训练',
        type: '语法',
        startDate: dayjs().format('YYYY-MM-DD'),
        endDate: dayjs().add(7, 'day').format('YYYY-MM-DD'),
        content: '完成所有时态练习和复合句结构分析，掌握复杂语法结构',
        color: '#2ecc71',
        progress: 15
      },
      {
        id: 3,
        title: '每日阅读训练',
        type: '阅读',
        startDate: dayjs().subtract(5, 'day').format('YYYY-MM-DD'),
        endDate: dayjs().add(10, 'day').format('YYYY-MM-DD'),
        content: '每天阅读一篇英文文章并完成理解题，提高阅读速度和理解能力',
        color: '#9b59b6',
        progress: 60
      }
    ]);

    // 返回日历
    const handleBack = () => {
      router.push({ name: 'StudyPlansView' });
    };

    // 导航到添加计划
    const navigateToAdd = () => {
      router.push({ name: 'AddNewStudyPlan' });
    };

    // 编辑计划
    const handleEditPlan = (plan) => {
      router.push({ 
        name: 'CustomStudyPlan', 
        params: { planId: plan.id } 
      });
    };

    // 删除计划
    const handleDeletePlan = async (plan) => {
      try {
        await ElMessageBox.confirm(
          `确定要删除学习计划"${plan.title}"吗？此操作不可恢复。`,
          '确认删除',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        );
        
        const index = studyPlans.value.findIndex(p => p.id === plan.id);
        if (index > -1) {
          studyPlans.value.splice(index, 1);
          ElMessage.success('学习计划删除成功');
        }
      } catch {
        ElMessage.info('已取消删除');
      }
    };

    // 获取进度状态
    const getProgressStatus = (progress) => {
      if (progress >= 80) return 'success';
      if (progress >= 50) return '';
      if (progress >= 20) return 'warning';
      return 'exception';
    };

    onMounted(() => {
      console.log('我的学习计划页面加载完成');
    });

    return {
      studyPlans,
      handleBack,
      navigateToAdd,
      handleEditPlan,
      handleDeletePlan,
      getProgressStatus
    };
  }
};
</script>

<style scoped>
.my-study-plans {
  max-width: 1200px;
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

.plans-container {
  margin-top: 20px;
}

.plan-card {
  margin-bottom: 20px;
  transition: transform 0.3s ease;
  height: 220px;
  display: flex;
  flex-direction: column;
}

.plan-card:hover {
  transform: translateY(-5px);
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.plan-type {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  margin-right: 10px;
  flex-shrink: 0;
}

.plan-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-dates {
  font-size: 12px;
  color: #606266;
  margin: 0 0 10px 0;
  display: flex;
  align-items: center;
}

.plan-dates .el-icon {
  margin-right: 5px;
}

.plan-content {
  font-size: 13px;
  color: #606266;
  margin: 0;
  height: 60px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.card-footer {
  margin-top: auto;
  padding-top: 15px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.empty-state {
  margin-top: 50px;
  text-align: center;
}
</style>