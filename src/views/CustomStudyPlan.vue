<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="$emit('update:visible', $event)"
    :title="editingPlan ? '编辑学习计划' : '创建新学习计划'"
    width="600px"
    top="5vh"
    :close-on-click-modal="false"
  >
    <el-form 
      ref="formRef" 
      :model="form" 
      label-width="100px"
      label-position="top"
      :rules="rules"
    >
      <el-form-item label="计划标题" prop="title">
        <el-input v-model="form.title" placeholder="请输入计划标题" />
      </el-form-item>
      
      <el-form-item label="计划类型" prop="type">
        <el-select v-model="form.type" placeholder="请选择计划类型">
          <el-option 
            v-for="(color, type) in planTypeColors" 
            :key="type"
            :label="type"
            :value="type"
          >
            <div style="display: flex; align-items: center">
              <div 
                class="type-color-indicator" 
                :style="{ backgroundColor: color }"
              ></div>
              <span>{{ type }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>
      
  <div class="custom-study-plan">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <el-button type="text" @click="handleBack">← 返回查询页面</el-button>
      </div>
      <div class="header-right">
        <el-button 
          type="primary" 
          @click="handleSaveAll"
          :loading="saving"
          :disabled="studyPlans.length === 0"
        >
          保存所有计划
        </el-button>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开始日期" prop="startDate">
            <el-date-picker
              v-model="form.startDate"
              type="date"
              placeholder="选择开始日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束日期" prop="endDate">
            <el-date-picker
              v-model="form.endDate"
              type="date"
              placeholder="选择结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item label="计划内容" prop="content">
        <el-input 
          v-model="form.content" 
          type="textarea" 
          :rows="4" 
          placeholder="请输入计划详细内容" 
    </div>

    <!-- 日历组件区域 -->
    <div class="calendar-section">
      <el-card>
        <template #header>
          <span>学习计划日历</span>
        </template>
        
        <div v-if="useSimpleCalendar" class="simple-calendar">
          <p>日历组件加载区域</p>
          <el-button @click="toggleCalendar">切换到完整日历</el-button>
        </div>
        
        <StudyPlanCalendar
          v-else
          :initial-plans="studyPlans"
          :colors="predefinedColors"
          @plan-added="handlePlanAdded"
          @plan-updated="handlePlanUpdated"
          @plan-deleted="handlePlanDeleted"
          @plan-clicked="handlePlanClicked"
        />
      </el-form-item>
      
      <el-form-item label="计划进度">
        <el-slider v-model="form.progress" :step="5" show-stops />
      </el-form-item>
      
      <el-form-item label="单词数量">
        <el-input-number v-model="form.wordCount" :min="0" :step="10" />
      </el-form-item>
      
      <el-form-item label="文章数量">
        <el-input-number v-model="form.articleCount" :min="0" :step="1" />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" @click="handleSubmit">保存计划</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, watch } from 'vue';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'
import StudyPlanCalendar from '../components/StudyPlanCalendar.vue'

export default {
  name: 'CustomStudyPlan',
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    plan: {
      type: Object,
      default: null
    }
  },
  emits: ['update:visible', 'save'],
  setup(props, { emit }) {
    const formRef = ref(null);
    
    // 计划类型和对应颜色
    const planTypeColors = {
      '词汇': '#3498db',
      '语法': '#2ecc71',
      '阅读': '#9b59b6',
      '听力': '#e67e22',
      '口语': '#e74c3c',
      '写作': '#1abc9c'
    };
    
    // 表单数据
    const form = reactive({
      title: '',
      type: '词汇',
      startDate: dayjs().format('YYYY-MM-DD'),
      endDate: dayjs().add(7, 'day').format('YYYY-MM-DD'),
      content: '',
      progress: 0,
      wordCount: 0,
      articleCount: 0
    });
    
    // 表单验证规则
    const rules = {
      title: [
        { required: true, message: '请输入计划标题', trigger: 'blur' }
      ],
      type: [
        { required: true, message: '请选择计划类型', trigger: 'change' }
      ],
      startDate: [
        { required: true, message: '请选择开始日期', trigger: 'change' }
      ],
      endDate: [
        { required: true, message: '请选择结束日期', trigger: 'change' },
        {
          validator: (rule, value, callback) => {
            if (value < form.startDate) {
              callback(new Error('结束日期不能早于开始日期'));
            } else {
              callback();
            }
          },
          trigger: 'change'
        }
      ],
      content: [
        { required: true, message: '请输入计划内容', trigger: 'blur' },
        { min: 10, message: '计划内容至少10个字符', trigger: 'blur' }
      ]
    };
    
    // 编辑计划时初始化表单
    watch(() => props.plan, (newPlan) => {
      if (newPlan) {
        Object.assign(form, newPlan);
      } else {
        // 重置表单
        form.title = '';
        form.type = '词汇';
        form.startDate = dayjs().format('YYYY-MM-DD');
        form.endDate = dayjs().add(7, 'day').format('YYYY-MM-DD');
        form.content = '';
        form.progress = 0;
        form.wordCount = 0;
        form.articleCount = 0;
      }
    }, { immediate: true });
    
    // 处理表单提交
    const handleSubmit = async () => {
      try {
        await formRef.value.validate();
        emit('save', { ...form });
        emit('update:visible', false);
  components: {
    StudyPlanCalendar
  },
  setup() {
    const router = useRouter()
    const saving = ref(false)
    const useSimpleCalendar = ref(false)
    const currentTime = ref(new Date().toLocaleString())
    const userId = ref('')
    
    const studyPlans = ref([])

    // 计算统计信息
    const stats = computed(() => {
      const proceeding = studyPlans.value.filter(
        plan => plan.status === 'PROCEEDING'
      ).length
      
      const completed = studyPlans.value.filter(
        plan => plan.status === 'COMPLETED'
      ).length
      
      const totalProgress = studyPlans.value.reduce(
        (sum, plan) => sum + (plan.progress || 0), 0
      )
      
      const averageProgress = studyPlans.value.length > 0 
        ? Math.round(totalProgress / studyPlans.value.length)
        : 0
      
      return {
        proceeding,
        completed,
        averageProgress
      }
    })

    // 预定义颜色
    const predefinedColors = [
      '#409EFF',
      '#67C23A',
      '#E6A23C',
      '#F56C6C',
      '#909399',
      '#36CFC9',
      '#722ED1',
      '#EB2F96'
    ]

    // 获取用户ID
    const getUserId = () => {
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const parsedData = JSON.parse(userData)
          userId.value = parsedData.Id || '114514'
          return userId.value
        }
        throw new Error('未找到用户数据')
      } catch (error) {
        console.error('获取用户ID失败:', error)
        userId.value = '114514'
        return userId.value
      }
    }

    // 保存所有计划到后端 - 重点修改部分
    const handleSaveAll = async () => {
      saving.value = true
      ElMessage.closeAll() // 关闭所有之前的消息
      
      try {
        // 确保有用户ID
        if (!userId.value) {
          getUserId()
          if (!userId.value) {
            throw new Error('无法获取有效的用户ID，请先登录')
          }
        }

        // 验证计划数据
        if (studyPlans.value.length === 0) {
          throw new Error('没有可保存的学习计划')
        }

        // 准备请求数据
        const requests = studyPlans.value.map(plan => {
          if (!plan.title || !plan.startDate || !plan.endDate) {
            throw new Error(`计划"${plan.title || '未命名'}"缺少必填字段`)
          }
          
          const duration = calculateDuration(plan.startDate, plan.endDate)
          if (duration <= 0) {
            throw new Error(`计划"${plan.title}"的结束日期不能早于开始日期`)
          }
          
          return {
            title: plan.title,
            userId: userId.value,
            planDate: `${plan.startDate}T00:00:00.000Z`,
            duration: duration,
            isPublic: 0,
            planType: plan.planType || 'MANUAL',
            wordCount: plan.wordCount || 0,
            articleCount: plan.articleCount || 0,
            oralTime: plan.oralTime || 0
          }
        })

        // 添加请求拦截器
        const requestInterceptor = axios.interceptors.request.use(config => {
          console.log('发送请求:', {
            url: config.url,
            method: config.method,
            data: config.data
          })
          return config
        })

        // 添加响应拦截器
        const responseInterceptor = axios.interceptors.response.use(
          response => {
            console.log('收到响应:', {
              status: response.status,
              data: response.data
            })
            return response
          },
          error => {
            console.error('请求错误:', {
              message: error.message,
              config: error.config,
              response: error.response?.data
            })
            return Promise.reject(error)
          }
        )

        // 发送请求
        const responses = await Promise.all(
          requests.map(data => 
            axios.post('https://localhost:7071/api/StudyPlan/create-new', data, {
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              timeout: 8000,
              withCredentials: true
            }).catch(error => {
              console.error('单个计划保存失败:', {
                planTitle: data.title,
                error: error.message,
                response: error.response?.data
              })
              return { error: true, message: error.message, data: error.response?.data }
            })
          )
        )

        // 移除拦截器
        axios.interceptors.request.eject(requestInterceptor)
        axios.interceptors.response.eject(responseInterceptor)

        // 检查响应
        const failedRequests = responses.filter(res => res.error || !res.data?.success)
        if (failedRequests.length > 0) {
          const errorDetails = failedRequests.map((res, index) => ({
            index: index + 1,
            title: requests[index].title,
            message: res.message || res.data?.message || '未知错误',
            serverMessage: res.data?.message
          }))
          
          console.error('部分计划保存失败:', errorDetails)
          
          const errorMessage = `以下计划保存失败:\n${errorDetails.map(d => 
            `${d.index}. ${d.title}: ${d.message}${d.serverMessage ? ` (服务器: ${d.serverMessage})` : ''}`
          ).join('\n')}`
          
          throw new Error(errorMessage)
        }

        ElMessage.success({
          message: `成功保存 ${responses.length} 个学习计划`,
          duration: 5000
        })
        
        // 保存成功后刷新计划列表
        fetchStudyPlans()
      } catch (error) {
        ElMessage.warning('请填写完整的计划信息');
      }
    };
    
    return {
      formRef,
      form,
      rules,
      planTypeColors,
      handleSubmit
    };
      saving,
      useSimpleCalendar,
      currentTime,
      studyPlans,
      stats,
      predefinedColors,
      handleBack,
      toggleCalendar,
      handleSaveAll,
      handlePlanAdded,
      handlePlanUpdated,
      handlePlanDeleted,
      handlePlanClicked,
      handleEditPlan,
      handleDeletePlan,
      handleExportPlans
    }
  }
};
</script>

<style scoped>
.type-color-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 8px;
.custom-study-plan {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  padding: 20px 0;
  border-bottom: 1px solid #ebeef5;
}

.header-left {
  flex: 1;
}

.header-right {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.stats-section {
  margin-bottom: 30px;
}

.stats-card {
  text-align: center;
}

.stats-item {
  padding: 15px 0;
}

.stats-number {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  line-height: 1;
  margin-bottom: 8px;
}

.stats-label {
  font-size: 14px;
  color: #909399;
}

.calendar-section {
  margin-bottom: 30px;
}

.simple-calendar {
  text-align: center;
  padding: 40px;
}

.plans-list-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>