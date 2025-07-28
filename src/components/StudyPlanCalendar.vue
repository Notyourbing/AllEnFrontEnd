<template>
  <div class="study-plan-calendar">
    <div class="calendar-header">
      <el-button type="primary" @click="handleAddPlan">
        <el-icon><Plus /></el-icon>
        添加学习计划
      </el-button>
    </div>

    <el-calendar v-model="currentDate">
      <template #date-cell="{ data }">
        <div class="cell-content" @click="handleDateClick(data.day)">
          <div class="day-number">{{ data.day.split('-')[2] }}</div>
          
          <!-- 学习计划条显示 - 修改了这部分结构 -->
          <div class="plan-bars-container">
            <div 
              v-for="(plan, index) in getPlansForDate(data.day)" 
              :key="`${plan.id}-${data.day}`"
              class="plan-bar"
              :style="getPlanBarStyle(plan, data.day, index)"
              @click.stop="handlePlanClick(plan)"
            >
              <span class="plan-title">{{ getPlanTitleForDate(plan, data.day) }}</span>
            </div>
          </div>
        </div>
      </template>
    </el-calendar>
    
    <!-- 学习计划详情对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="selectedPlan?.title || '学习计划详情'"
      width="50%"
    >
      <div v-if="selectedPlan">
        <p><strong>开始日期:</strong> {{ selectedPlan.startDate }}</p>
        <p><strong>结束日期:</strong> {{ selectedPlan.endDate }}</p>
        <p><strong>内容:</strong> {{ selectedPlan.content }}</p>
        <p><strong>进度:</strong> 
          <el-progress :percentage="selectedPlan.progress" :status="getProgressStatus(selectedPlan.progress)" />
        </p>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleEditPlan">编辑</el-button>
        <el-button type="danger" @click="handleDeletePlan">删除</el-button>
      </template>
    </el-dialog>

    <!-- 添加/编辑学习计划对话框 -->
    <el-dialog 
      v-model="formDialogVisible" 
      :title="isEditing ? '编辑学习计划' : '添加学习计划'"
      width="60%"
    >
      <el-form 
        ref="planFormRef"
        :model="planForm" 
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="计划标题" prop="title">
          <el-input 
            v-model="planForm.title" 
            placeholder="请输入学习计划标题"
          />
        </el-form-item>
        
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker
            v-model="planForm.startDate"
            type="date"
            placeholder="选择开始日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker
            v-model="planForm.endDate"
            type="date"
            placeholder="选择结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledEndDate"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="计划内容" prop="content">
          <el-input 
            v-model="planForm.content" 
            type="textarea"
            :rows="4"
            placeholder="请详细描述学习计划的内容和目标"
          />
        </el-form-item>
        
        <el-form-item label="计划颜色" prop="color">
          <el-color-picker 
            v-model="planForm.color"
            show-alpha
            :predefine="predefineColors"
          />
        </el-form-item>
        
        <el-form-item label="当前进度" prop="progress" v-if="isEditing">
          <el-slider 
            v-model="planForm.progress"
            :max="100"
            :step="5"
            show-stops
            show-input
            :format-tooltip="formatTooltip"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleCancelForm">取消</el-button>
        <el-button type="primary" @click="handleSavePlan" :loading="saving">
          {{ isEditing ? '保存修改' : '创建计划' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';

export default {
  name: 'StudyPlanCalendar',
  
  props: {
    // 初始计划数据
    initialPlans: {
      type: Array,
      default: () => []
    },
    // 预定义颜色
    colors: {
      type: Array,
      default: () => [
        '#409EFF',
        '#67C23A',
        '#E6A23C',
        '#F56C6C',
        '#909399',
        '#36CFC9',
        '#722ED1',
        '#EB2F96'
      ]
    }
  },
  
  emits: [
    'plan-added',
    'plan-updated',
    'plan-deleted',
    'plan-clicked'
  ],
  
  setup(props, { emit }) {
    const currentDate = ref(new Date());
    const dialogVisible = ref(false);
    const formDialogVisible = ref(false);
    const selectedPlan = ref(null);
    const isEditing = ref(false);
    const saving = ref(false);
    const clickedDate = ref('');

    // 表单引用
    const planFormRef = ref();

    // 表单数据
    const planForm = ref({
      title: '',
      startDate: '',
      endDate: '',
      content: '',
      color: props.colors[0] || '#409EFF',
      progress: 0
    });

    // 表单验证规则
    const formRules = {
      title: [
        { required: true, message: '请输入计划标题', trigger: 'blur' },
        { min: 2, max: 50, message: '标题长度在2到50个字符', trigger: 'blur' }
      ],
      startDate: [
        { required: true, message: '请选择开始日期', trigger: 'change' }
      ],
      endDate: [
        { required: true, message: '请选择结束日期', trigger: 'change' }
      ],
      content: [
        { required: true, message: '请输入计划内容', trigger: 'blur' },
        { min: 5, max: 500, message: '内容长度在5到500个字符', trigger: 'blur' }
      ],
      color: [
        { required: true, message: '请选择计划颜色', trigger: 'change' }
      ]
    };

    // 学习计划数据
    const studyPlans = ref([...props.initialPlans]);

    // 获取某一天的所有学习计划
    const getPlansForDate = (date) => {
      return studyPlans.value.filter(plan => 
        date >= plan.startDate && date <= plan.endDate
      );
    };

    // 获取计划在当前日期应该显示的标题
    const getPlanTitleForDate = (plan, date) => {
      const currentDate = new Date(date);
      const startDate = new Date(plan.startDate);
      
      // 获取当前日期是周几 (0=周日, 1=周一, ..., 6=周六)
      const dayOfWeek = currentDate.getDay();
      
      // 如果是计划的开始日期，显示完整标题
      if (date === plan.startDate) {
        return plan.title;
      }
      
      // 如果是周一（新的一周开始），显示标题
      if (dayOfWeek === 1) {
        return plan.title;
      }
      
      // 其他情况不显示标题
      return '';
    };

    // 计算当前日期到本周结束还有多少天
    const getDaysToWeekEnd = (date) => {
      const currentDate = new Date(date);
      const dayOfWeek = currentDate.getDay();
      return dayOfWeek === 0 ? 6 : 6 - dayOfWeek;
    };

    // 获取计划条的样式
    const getPlanBarStyle = (plan, currentDate, index) => {
      const start = new Date(plan.startDate);
      const end = new Date(plan.endDate);
      const current = new Date(currentDate);
      
      // 计算当前日期在计划中的位置
      const daysFromStart = Math.floor((current - start) / (1000 * 60 * 60 * 24));
      
      // 计算当前日期是周几 (0=周日, 1=周一, ..., 6=周六)
      const dayOfWeek = current.getDay();
      
      // 计算本周剩余天数
      const daysRemainingInWeek = 6 - dayOfWeek;
      
      // 计算计划剩余天数
      const daysRemainingInPlan = Math.floor((end - current) / (1000 * 60 * 60 * 24));
      
      // 计算条带应该跨越的天数
      const daysToShow = Math.min(daysRemainingInPlan + 1, daysRemainingInWeek + 1);
      
      // 计算条带宽度 (100% / 7天 * 跨越天数)
      const widthPercentage = (100 / 7) * daysToShow;
      
      // 如果是计划的开始日期，可能需要向左偏移
      const isStartDay = daysFromStart === 0;
      const offsetPercentage = isStartDay ? (dayOfWeek * (100 / 7)) : 0;
      
      return {
        backgroundColor: plan.color,
        width: `${widthPercentage}%`,
        left: isStartDay ? `${offsetPercentage}%` : '0',
        top: `${index * 24}px`,
        zIndex: 10,
        position: 'absolute'
      };
    };

    // 处理计划点击
    const handlePlanClick = (plan) => {
      selectedPlan.value = plan;
      dialogVisible.value = true;
      emit('plan-clicked', plan);
    };

    // 处理日期点击
    const handleDateClick = (date) => {
      clickedDate.value = date;
    };

    // 处理添加计划
    const handleAddPlan = () => {
      isEditing.value = false;
      resetForm();
      // 如果有点击的日期，设置为开始日期
      if (clickedDate.value) {
        planForm.value.startDate = clickedDate.value;
      }
      formDialogVisible.value = true;
    };

    // 处理编辑计划
    const handleEditPlan = () => {
      if (!selectedPlan.value) return;
      
      isEditing.value = true;
      planForm.value = { ...selectedPlan.value };
      dialogVisible.value = false;
      formDialogVisible.value = true;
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
          const deletedPlan = studyPlans.value.splice(index, 1)[0];
          ElMessage.success('学习计划删除成功');
          dialogVisible.value = false;
          selectedPlan.value = null;
          emit('plan-deleted', deletedPlan);
        }
      } catch {
        ElMessage.info('已取消删除');
      }
    };

    // 处理保存计划
    const handleSavePlan = async () => {
      if (!planFormRef.value) return;
      
      try {
        await planFormRef.value.validate();
        saving.value = true;
        
        // 模拟保存延迟
        await new Promise(resolve => setTimeout(resolve, 800));
        
        if (isEditing.value) {
          // 编辑现有计划
          const index = studyPlans.value.findIndex(plan => plan.id === selectedPlan.value.id);
          if (index > -1) {
            const updatedPlan = { ...planForm.value, id: selectedPlan.value.id };
            studyPlans.value[index] = updatedPlan;
            ElMessage.success('学习计划修改成功');
            emit('plan-updated', updatedPlan);
          }
        } else {
          // 添加新计划
          const newPlan = {
            ...planForm.value,
            id: Date.now(), // 简单的ID生成
            progress: 0
          };
          studyPlans.value.push(newPlan);
          ElMessage.success('学习计划创建成功');
          emit('plan-added', newPlan);
        }
        
        formDialogVisible.value = false;
        resetForm();
      } catch (error) {
        console.error('表单验证失败:', error);
      } finally {
        saving.value = false;
      }
    };

    // 处理取消表单
    const handleCancelForm = () => {
      formDialogVisible.value = false;
      resetForm();
    };

    // 重置表单
    const resetForm = () => {
      planForm.value = {
        title: '',
        startDate: '',
        endDate: '',
        content: '',
        color: props.colors[0] || '#409EFF',
        progress: 0
      };
      if (planFormRef.value) {
        planFormRef.value.resetFields();
      }
    };

    // 禁用结束日期（不能早于开始日期）
    const disabledEndDate = (time) => {
      if (!planForm.value.startDate) return false;
      return time.getTime() < new Date(planForm.value.startDate).getTime();
    };

    // 格式化进度提示
    const formatTooltip = (value) => {
      return `${value}%`;
    };

    // 获取进度状态
    const getProgressStatus = (progress) => {
      if (progress >= 80) return 'success';
      if (progress >= 50) return '';
      if (progress >= 20) return 'warning';
      return 'exception';
    };

    return {
      currentDate,
      dialogVisible,
      formDialogVisible,
      selectedPlan,
      isEditing,
      saving,
      clickedDate,
      planFormRef,
      planForm,
      predefineColors: props.colors,
      formRules,
      studyPlans,
      getPlansForDate,
      getPlanTitleForDate,
      getPlanBarStyle,
      handlePlanClick,
      handleDateClick,
      handleAddPlan,
      handleEditPlan,
      handleDeletePlan,
      handleSavePlan,
      handleCancelForm,
      disabledEndDate,
      formatTooltip,
      getProgressStatus
    };
  }
};
</script>

<style scoped>
.study-plan-calendar {
  max-width: 100%;
  padding: 20px;
}

.calendar-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-end;
}

.cell-content {
  position: relative;
  height: 100%;
  padding: 5px;
  box-sizing: border-box;
  cursor: pointer;
  min-height: 100px;
}

.day-number {
  font-weight: bold;
  margin-bottom: 5px;
  position: relative;
  z-index: 5;
}

.plan-bar {
  height: 18px;
  border-radius: 4px;
  color: white;
  font-size: 11px;
  padding: 0 5px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  transition: opacity 0.2s;
}

.plan-bar:hover {
  opacity: 0.8;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.plan-title {
  font-size: 11px;
  line-height: 18px;
  font-weight: 500;
}

/* 调整日历单元格高度 */
:deep(.el-calendar-table .el-calendar-day) {
  height: 120px;
}

/* 确保日历表格的布局 */
:deep(.el-calendar-table td) {
  vertical-align: top;
  border: 1px solid #ebeef5;
}

/* 表单样式优化 */
:deep(.el-form-item__label) {
  font-weight: 600;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

/* 颜色选择器样式 */
:deep(.el-color-picker) {
  width: 100%;
}

/* 进度条样式 */
:deep(.el-slider) {
  margin: 20px 0;
}
</style>