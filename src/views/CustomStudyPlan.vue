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
  }
};
</script>

<style scoped>
.type-color-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 8px;
}
</style>