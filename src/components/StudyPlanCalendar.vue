<template>
  <div class="study-plan-container">
    <!-- 头部区域 -->
    <!-- <div class="app-header">
      <h1><i class="fas fa-calendar-alt"></i> 英语学习计划日历</h1>
      <p>规划你的英语学习旅程，每天进步一点点</p>
    </div> -->

    <!-- 操作区域 -->
    <div class="action-bar">
      <div class="action-buttons">
        <el-button type="success" @click="showMyPlans">
          <el-icon><Document /></el-icon>
          查看我的计划
        </el-button>
        <el-button type="primary" @click="handleAddPlan">
          <el-icon><Plus /></el-icon>
          添加学习计划
        </el-button>
      </div>
      <div class="date-display">
        <el-icon><Calendar /></el-icon>
        <span>{{ currentYear }}年{{ currentMonth }}</span>
      </div>
    </div>

    <!-- 日历区域 -->
    <el-calendar v-model="currentDate">
      <template #date-cell="{ data }">
        <div 
          class="cell-content" 
          :class="{ 'current-day': isCurrentDay(data.day) }" 
          @click="handleDateClick(data.day)"
        >
          <div class="day-number">{{ data.day.split('-')[2] }}</div>
          
          <!-- 学习计划条显示 -->
          <div v-if="hasPlansForDate(data.day)" class="plan-indicator"></div>
          
          <template v-if="getPlansForDate(data.day).length > 0">
            <div 
              v-for="plan in getPlansForDate(data.day)" 
              :key="`${plan.id}-${data.day}`"
              class="plan-bar"
              :style="{ backgroundColor: plan.color }"
              @click.stop="handlePlanClick(plan)"
            >
              <span class="plan-title">{{ getPlanTitleForDate(plan, data.day) }}</span>
            </div>
          </template>
          <div v-else class="empty-cell">
            <i class="fas fa-book-open"></i>
            <!-- <div>无学习计划</div> -->
          </div>
        </div>
      </template>
    </el-calendar>

    <!-- 统计和图例区域 -->
    <div class="stats-container">
      <div class="stat-card" v-for="stat in stats" :key="stat.title">
        <h3>{{ stat.value }}</h3>
        <p>{{ stat.title }}</p>
      </div>
    </div>

    <div class="legend">
      <div class="legend-item" v-for="(color, type) in planTypeColors" :key="type">
        <div class="legend-color" :style="{ backgroundColor: color }"></div>
        <span>{{ type }}学习</span>
      </div>
    </div>

    <!-- 计划详情对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="selectedPlan?.title || '学习计划详情'"
      width="50%"
    >
      <div v-if="selectedPlan" class="plan-detail">
        <div class="plan-header">
          <div class="plan-icon" :style="{ backgroundColor: selectedPlan.color + '20', color: selectedPlan.color }">
            <i class="fas fa-book"></i>
          </div>
          <div class="plan-meta">
            <p><strong>计划类型:</strong> {{ selectedPlan.type }}</p>
            <p><strong>开始日期:</strong> {{ selectedPlan.startDate }}</p>
            <p><strong>结束日期:</strong> {{ selectedPlan.endDate }}</p>
          </div>
        </div>
        
        <el-divider />
        
        <div class="plan-content">
          <p><strong>内容:</strong></p>
          <div class="content-box">
            {{ selectedPlan.content }}
          </div>
        </div>
        
        <div class="plan-progress">
          <p><strong>进度:</strong></p>
          <el-progress 
            :percentage="selectedPlan.progress" 
            :status="getProgressStatus(selectedPlan.progress)" 
            :stroke-width="16" 
            text-inside
          />
          
          <el-steps :active="Math.floor(selectedPlan.progress / 25)" align-center>
            <el-step title="计划开始" icon="el-icon-edit"></el-step>
            <el-step title="进行中" icon="el-icon-loading"></el-step>
            <el-step title="接近完成" icon="el-icon-medal"></el-step>
            <el-step title="已完成" icon="el-icon-finished"></el-step>
          </el-steps>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleEditPlan">编辑计划</el-button>
        <el-button type="danger" @click="handleDeletePlan">删除计划</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Document, Calendar } from '@element-plus/icons-vue';
import dayjs from 'dayjs';

export default {
  name: 'StudyPlanCalendar',
  components: {
    Plus,
    Document,
    Calendar
  },
  setup() {
    const router = useRouter();
    // 当前日期
    const currentDate = ref(new Date());
    
    // 对话框控制
    const dialogVisible = ref(false);
    const selectedPlan = ref(null);
    const clickedDate = ref('');
    
    // 计划类型和对应颜色
    const planTypeColors = {
      '词汇': '#3498db',
      '语法': '#2ecc71',
      '阅读': '#9b59b6',
      '听力': '#e67e22',
      '口语': '#e74c3c',
      '写作': '#1abc9c'
    };
    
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
      },
      {
        id: 4,
        title: '听力突破计划',
        type: '听力',
        startDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
        endDate: dayjs().add(14, 'day').format('YYYY-MM-DD'),
        content: '每日精听一段新闻或对话，完成听写练习，提高听力理解能力',
        color: '#e67e22',
        progress: 5
      }
    ]);
    
    // 计算当前年月
    const currentYear = computed(() => {
      return currentDate.value.getFullYear();
    });
    
    const currentMonth = computed(() => {
      const months = ['1月', '2月', '3月', '4月', '5月', '6月', 
                      '7月', '8月', '9月', '10月', '11月', '12月'];
      return months[currentDate.value.getMonth()];
    });
    
    // 统计信息
    const stats = computed(() => [
      { value: studyPlans.value.length, title: '总学习计划' },
      { 
        value: studyPlans.value.filter(plan => 
          dayjs().format('YYYY-MM-DD') >= plan.startDate && 
          dayjs().format('YYYY-MM-DD') <= plan.endDate
        ).length, 
        title: '进行中的计划' 
      },
      { 
        value: studyPlans.value.filter(plan => plan.progress === 100).length, 
        title: '已完成计划' 
      },
      { value: '28/30', title: '学习天数/总天数' }
    ]);
    
    // 检查是否是今天
    const isCurrentDay = (date) => {
      return date === dayjs().format('YYYY-MM-DD');
    };
    
    // 获取某一天的所有学习计划
    const getPlansForDate = (date) => {
      return studyPlans.value.filter(plan => 
        date >= plan.startDate && date <= plan.endDate
      );
    };
    
    // 检查某天是否有计划
    const hasPlansForDate = (date) => {
      return getPlansForDate(date).length > 0;
    };
    
    // 获取计划在当前日期应该显示的标题
    const getPlanTitleForDate = (plan, date) => {
      // 如果是计划的开始日期，显示完整标题
      if (date === plan.startDate) {
        return plan.title;
      }
      
      // 如果是周一（新的一周开始），显示标题
      const dayOfWeek = new Date(date).getDay();
      if (dayOfWeek === 1) {
        return plan.title;
      }
      
      // 其他情况显示计划类型
      return plan.type;
    };
    
    // 处理计划点击
    const handlePlanClick = (plan) => {
      selectedPlan.value = plan;
      dialogVisible.value = true;
    };
    
    // 处理日期点击
    const handleDateClick = (date) => {
      clickedDate.value = date;
      ElMessage.info(`已选择日期: ${date}`);
    };
    
    // 处理添加计划
    const handleAddPlan = () => {
      ElMessage.success('打开添加学习计划页面');
      router.push({ name: 'AddNewStudyPlan' });
    };
    
    // 查看我的计划
    const showMyPlans = () => {
      ElMessage.success('打开我的学习计划列表');
      router.push({ name: 'MyStudyPlans' });
    };
    
    // 处理编辑计划
    const handleEditPlan = () => {
      if (!selectedPlan.value) return;
      ElMessage.warning(`编辑计划: ${selectedPlan.value.title}`);
      dialogVisible.value = false;
    };
    
    // 处理删除计划
    const handleDeletePlan = async () => {
      if (!selectedPlan.value) return;
      
      try {
        await ElMessageBox.confirm(
          `确定要删除学习计划"${selectedPlan.value.title}"吗？此操作不可恢复。`,
          '确认删除',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        );
        
        // 执行删除
        const index = studyPlans.value.findIndex(plan => plan.id === selectedPlan.value.id);
        if (index > -1) {
          studyPlans.value.splice(index, 1);
          ElMessage.success('学习计划删除成功');
          dialogVisible.value = false;
          selectedPlan.value = null;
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
      // 初始设置当前日期为今天
      clickedDate.value = dayjs().format('YYYY-MM-DD');
    });
    
    return {
      currentDate,
      dialogVisible,
      selectedPlan,
      clickedDate,
      planTypeColors,
      studyPlans,
      currentYear,
      currentMonth,
      stats,
      getPlansForDate,
      hasPlansForDate,
      getPlanTitleForDate,
      handlePlanClick,
      handleDateClick,
      handleAddPlan,
      showMyPlans,
      handleEditPlan,
      handleDeletePlan,
      getProgressStatus,
      isCurrentDay
    };
  }
};
</script>

<style scoped>
.study-plan-container {
  max-width: 1200px;
  margin: 0 auto;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.app-header {
  background: linear-gradient(135deg, #3498db 0%, #2c3e50 100%);
  color: white;
  padding: 30px 40px;
  text-align: center;
}

.app-header h1 {
  font-size: 32px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.app-header p {
  font-size: 16px;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  flex-wrap: wrap;
  gap: 15px;
}

.date-display {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  padding: 8px 16px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 15px;
}

.action-buttons .el-button {
  border-radius: 10px;
  font-weight: 600;
  padding: 10px 20px;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.2);
  transition: all 0.3s ease;
}

.action-buttons .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(52, 152, 219, 0.3);
}

.el-calendar {
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  background: #fff;
  border: 1px solid #ebeef5;
  margin: 0 30px;
}

:deep(.el-calendar__header) {
  padding: 15px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-calendar__title) {
  color: #2c3e50;
  font-size: 18px;
  font-weight: 600;
}

.cell-content {
  position: relative;
  height: 100%;
  padding: 8px 5px;
  min-height: 110px;
  cursor: pointer;
  transition: background-color 0.2s;
  border-radius: 8px;
}

.cell-content:hover {
  background-color: rgba(236, 245, 255, 0.6);
}

.day-number {
  font-weight: bold;
  margin-bottom: 8px;
  position: relative;
  z-index: 5;
  text-align: center;
  width: 26px;
  height: 26px;
  line-height: 26px;
  border-radius: 50%;
  font-size: 13px;
}

.current-day .day-number {
  background: #3498db;
  color: white;
}

.plan-bar {
  height: 22px;
  border-radius: 6px;
  color: white;
  font-size: 11px;
  padding: 0 8px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 4px;
  position: relative;
  z-index: 2;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  width: 100%;
}

.plan-bar:hover {
  transform: translateX(3px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.12);
  z-index: 20;
}

.plan-title {
  font-size: 11px;
  line-height: 22px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

:deep(.el-calendar-table .el-calendar-day) {
  height: 125px;
  padding: 0;
  vertical-align: top;
}

:deep(.el-calendar-table td.is-today) {
  background-color: rgba(236, 245, 255, 0.4) !important;
}

:deep(.el-calendar-table td) {
  border: 1px solid #ebeef5;
  vertical-align: top;
}

.plan-indicator {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #3498db;
  z-index: 10;
}

.stats-container {
  display: flex;
  justify-content: space-around;
  margin: 30px;
  padding: 20px;
  background: #f8fafc;
  border-radius: 12px;
  flex-wrap: wrap;
  gap: 15px;
}

.stat-card {
  text-align: center;
  padding: 20px 15px;
  border-radius: 10px;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  flex: 1;
  min-width: 180px;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-card h3 {
  font-size: 28px;
  color: #3498db;
  margin-bottom: 5px;
}

.stat-card p {
  color: #7f8c8d;
  font-size: 14px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 0 30px 30px;
  padding: 0 15px;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  font-size: 13px;
  background: #f8fafc;
  padding: 6px 12px;
  border-radius: 20px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  margin-right: 8px;
}

.footer {
  text-align: center;
  padding: 20px;
  color: #7f8c8d;
  font-size: 14px;
  border-top: 1px solid #ebeef5;
}

.empty-cell {
  color: #95a5a6;
  font-size: 12px;
  text-align: center;
  padding-top: 30px;
}

/* 计划详情样式 */
.plan-detail {
  padding: 10px;
}

.plan-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.plan-icon {
  width: 80px;
  height: 80px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
}

.plan-meta p {
  margin: 8px 0;
  font-size: 15px;
}

.plan-content {
  margin: 20px 0;
}

.content-box {
  background: #f8fafc;
  padding: 15px;
  border-radius: 8px;
  margin-top: 10px;
  line-height: 1.6;
}

.plan-progress {
  margin-top: 25px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  :deep(.el-calendar-table .el-calendar-day) {
    height: 100px;
  }
  
  .app-header {
    padding: 20px;
  }
  
  .app-header h1 {
    font-size: 24px;
  }
  
  .el-calendar {
    margin: 0 15px;
  }
  
  .stats-container,
  .legend {
    margin: 15px;
  }
}
</style>