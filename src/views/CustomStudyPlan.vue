<template>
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
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-number">{{ studyPlans.length }}</div>
              <div class="stats-label">总计划数</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-number">{{ stats.proceeding }}</div>
              <div class="stats-label">进行中</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-number">{{ stats.completed }}</div>
              <div class="stats-label">已完成</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-number">{{ stats.averageProgress }}%</div>
              <div class="stats-label">平均进度</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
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
      </el-card>
    </div>

    <!-- 计划列表 -->
    <div class="plans-list-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>学习计划列表</span>
            <el-button type="text" @click="handleExportPlans">
              导出计划
            </el-button>
          </div>
        </template>
        
        <el-table :data="studyPlans" style="width: 100%">
          <el-table-column prop="title" label="计划标题" width="200" />
          <el-table-column prop="startDate" label="开始日期" width="120" />
          <el-table-column prop="endDate" label="结束日期" width="120" />
          <el-table-column prop="content" label="内容" show-overflow-tooltip />
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button type="text" @click="handleEditPlan(row)">
                编辑
              </el-button>
              <el-button type="text" @click="handleDeletePlan(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'
import StudyPlanCalendar from '../components/StudyPlanCalendar.vue'

export default {
  name: 'CustomStudyPlan',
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
        console.error('保存计划完整错误信息:', {
          message: error.message,
          stack: error.stack,
          userId: userId.value,
          plansCount: studyPlans.value.length,
          time: new Date().toISOString()
        })
        
        let errorMessage = error.message
        if (error.response) {
          errorMessage = error.response.data?.message || error.message
          console.error('服务器响应详情:', error.response.data)
        }
        
        ElMessage.error({
          message: `保存失败: ${errorMessage}`,
          duration: 8000,
          showClose: true
        })
      } finally {
        saving.value = false
      }
    }

    // 计算持续时间（天数）
    const calculateDuration = (startDate, endDate) => {
      const start = new Date(startDate)
      const end = new Date(endDate)
      const diffTime = end - start
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    }

    // 获取学习计划
    const fetchStudyPlans = async () => {
      try {
        const user = getUserId()
        const response = await axios.get(
          `https://localhost:7071/api/StudyPlan/get-by-user/${user}`,
          {
            timeout: 5000,
            headers: {
              'Accept': 'application/json'
            }
          }
        )
        
        if (response.data.success) {
          const planIds = response.data.data.studyPlanIds
          const planDetails = await Promise.all(
            planIds.map(id => 
              axios.get(`https://localhost:7071/api/StudyPlan/${id}`)
                .then(res => res.data)
                .catch(err => {
                  console.error(`获取计划${id}详情失败:`, err)
                  return null
                })
            )
          )
          
          studyPlans.value = planDetails
            .filter(plan => plan !== null)
            .map(plan => ({
              id: plan.id,
              title: plan.title,
              startDate: plan.planDate.split('T')[0],
              endDate: new Date(new Date(plan.planDate).getTime() + 
                     plan.duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              content: `单词: ${plan.wordCount}个, 文章: ${plan.articleCount}篇`,
              color: plan.planType === 'MANUAL' ? '#409EFF' : '#67C23A',
              progress: plan.status === 'FINISHED' ? 100 : 
                       plan.status === 'PROCEEDING' ? 50 : 0,
              planType: plan.planType,
              status: plan.status,
              wordCount: plan.wordCount,
              articleCount: plan.articleCount,
              oralTime: plan.oralTime
            }))
        }
      } catch (error) {
        console.error('获取学习计划失败:', error)
        studyPlans.value = getFallbackPlans()
      }
    }

    // 示例数据作为fallback
    const getFallbackPlans = () => [
      {
        id: 1,
        title: '英语词汇强化',
        startDate: '2025-07-28',
        endDate: '2025-08-03',
        content: '每天背诵50个新单词，复习100个旧单词',
        color: '#409EFF',
        progress: 65,
        planType: 'MANUAL',
        status: 'PROCEEDING',
        wordCount: 50,
        articleCount: 5,
        oralTime: 30
      },
      {
        id: 2,
        title: '数学基础巩固',
        startDate: '2025-07-30',
        endDate: '2025-08-10',
        content: '复习高中数学基础知识，完成练习题',
        color: '#67C23A',
        progress: 30,
        planType: 'AUTO',
        status: 'PROCEEDING',
        wordCount: 20,
        articleCount: 10,
        oralTime: 15
      }
    ]

    // 其他方法保持不变
    const handleBack = () => router.back()
    const toggleCalendar = () => useSimpleCalendar.value = !useSimpleCalendar.value
    const handlePlanAdded = (plan) => studyPlans.value.push(plan)
    const handlePlanUpdated = (plan) => {
      const index = studyPlans.value.findIndex(p => p.id === plan.id)
      if (index > -1) studyPlans.value[index] = plan
    }
    const handlePlanDeleted = (plan) => {
      studyPlans.value = studyPlans.value.filter(p => p.id !== plan.id)
    }
    const handlePlanClicked = (plan) => console.log('点击计划:', plan)
    const handleEditPlan = (plan) => {
      ElMessageBox.prompt('编辑计划标题', '编辑', {
        inputValue: plan.title
      }).then(({ value }) => plan.title = value)
    }
    const handleDeletePlan = (plan) => {
      ElMessageBox.confirm(`删除计划"${plan.title}"?`, '确认删除')
        .then(() => studyPlans.value = studyPlans.value.filter(p => p.id !== plan.id))
    }
    const handleExportPlans = () => {
      const data = JSON.stringify(studyPlans.value, null, 2)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `学习计划_${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    }

    // 初始化
    onMounted(() => {
      getUserId()
      fetchStudyPlans()
      setInterval(() => currentTime.value = new Date().toLocaleString(), 1000)
    })

    return {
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
}
</script>

<style scoped>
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