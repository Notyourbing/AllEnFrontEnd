<!-- Timeline.vue -->
<template>
  <div class="timeline-outer-container">
    <div class="timeline-container" ref="container" :style="{ minHeight: containerHeight + 'px' }">
      <div class="timeline-scroll-container" ref="scrollContainer">
        <div class="timeline" ref="timeline" :style="{ height: timelineHeight + 'px' }">
          <div
            v-for="(item, index) in items"
            :key="item.id"
            class="timeline-item"
            :class="{'top-item': index % 2 === 0, 'bottom-item': index % 2 !== 0}"
            @mouseenter="activeIndex = index"
            @mouseleave="activeIndex = null"
          >
            <!-- 新增：时间点连接线 -->
            <div class="timeline-connector" :style="getConnectorStyle(index)"></div>
            
            <!-- 主时间点容器 -->
            <div 
              class="timeline-point-wrapper"
              :style="getPointWrapperStyle(index)"
            >
              <!-- 主时间点 -->
              <div 
                class="timeline-point" 
                :class="{ active: activeIndex === index }"
                @click.stop="toggleEdit(index)"
              >
                <span class="time">{{ formatDate(item.time) }}</span>
                <button 
                  v-if="editable && item.editing" 
                  @click.stop="deleteItem(index)"
                  class="delete-btn"
                >
                  ×
                </button>
              </div>
            </div>
            
            <!-- 主内容区域 -->
            <div
              class="timeline-content"
              :class="{ active: item.editing }"
              :style="getContentStyle(index)"
            >
              <div v-if="!item.editing" class="content-view">
                <p>{{ item.content }}</p>
                <button 
                  v-if="editable && !item.editing" 
                  @click.stop="editItem(index)"
                  class="edit-btn"
                >
                  编辑
                </button>
              </div>
              
              <div v-else class="content-edit">
                <div class="form-group">
                  <label>日期:</label>
                  <input type="date" v-model="item.time">
                </div>
                <div class="form-group">
                  <label>内容:</label>
                  <textarea v-model="item.content" rows="4"></textarea>
                </div>
                <div class="edit-actions">
                  <button @click.stop="saveEdit(index)" class="save-btn">保存</button>
                  <button @click.stop="cancelEdit(index)" class="cancel-btn">取消</button>
                </div>
              </div>
            </div>

            <!-- 任务点区域 -->
            <div 
              class="task-points-container"
              :class="{ active: activeIndex === index }"
              :style="getTaskContainerStyle(index)"
            >
              <div 
                v-for="(task, taskIndex) in item.tasks"
                :key="task.id"
                class="task-point"
                @mouseenter="hoverTaskIndex = taskIndex"
                @mouseleave="hoverTaskIndex = null"
                @click.stop="editTask(index, taskIndex)"
              >
                <div class="task-dot"></div>
                <div class="task-content">
                  <template v-if="!task.editing">
                    {{ task.name }}
                    <button 
                      v-if="editable && hoverTaskIndex === taskIndex"
                      @click.stop="deleteTask(index, taskIndex)"
                      class="task-delete-btn"
                    >
                      ×
                    </button>
                  </template>
                  <input
                    v-else
                    type="text"
                    v-model="task.name"
                    @keyup.enter="saveTask(index, taskIndex)"
                    @keyup.esc="cancelTask(index, taskIndex)"
                    @blur="saveTask(index, taskIndex)"
                    ref="taskInputs"
                  >
                </div>
              </div>

              <!-- 添加任务点按钮 -->
              <div 
                class="add-task-point"
                v-if="editable && activeIndex === index"
                @click.stop="addTask(index)"
              >
                +
              </div>
            </div>
          </div>

          <!-- 添加主时间点按钮 -->
          <div 
            class="add-point"
            v-if="editable"
            @click="addItem"
            :style="{
              left: `${items.length * 220}px`,
              top: items.length % 2 === 0 ? '50px' : 'calc(100% - 50px)'
            }"
          >
            +
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, nextTick, computed, watch } from 'vue';

export default {
  props: {
    items: {
      type: Array,
      required: true,
      default: () => []
    },
    editable: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const activeIndex = ref(null);
    const hoverTaskIndex = ref(null);
    const container = ref(null);
    const scrollContainer = ref(null);
    const timeline = ref(null);
    const taskInputs = ref(null);

    // 固定时间点到时间轴的距离
    const pointToLineDistance = 50; // 固定50px距离

    // 新增：连接线样式计算
    const getConnectorStyle = (index) => {
      const isTop = index % 2 === 0;
      return {
        position: 'absolute',
        width: '1px',
        backgroundColor: '#ddd',
        left: '50%',
        [isTop ? 'top' : 'bottom']: '0',
        height: `${pointToLineDistance}px`,
        transform: 'translateX(-50%)',
        zIndex: 1
      };
    };

    // 时间点容器样式
    const getPointWrapperStyle = (index) => {
      return {
        marginTop: index % 2 === 0 ? `${pointToLineDistance}px` : '0',
        marginBottom: index % 2 !== 0 ? `${pointToLineDistance}px` : '0'
      };
    };

    // 内容区域样式
    const getContentStyle = (index) => {
      return {
        top: index % 2 === 0 ? `${pointToLineDistance + 30}px` : 'auto',
        bottom: index % 2 !== 0 ? `${pointToLineDistance + 30}px` : 'auto'
      };
    };

    // 任务容器样式
    const getTaskContainerStyle = (index) => {
      const taskCount = props.items[index].tasks?.length || 0;
      const calculatedHeight = 20 + (taskCount * 30) + 30 + 5;
      const minHeight = Math.max(100, calculatedHeight);
      const maxHeight = Math.min(400, calculatedHeight);
      
      return {
        height: `${minHeight}px`,
        maxHeight: `${maxHeight}px`,
        top: `${pointToLineDistance + 80}px`,
        bottom: 'auto',
        left: '50%',
        transform: 'translateX(-50%)'
      };
    };

    // 容器高度计算
    const containerHeight = computed(() => {
      if (!props.items.length) return 600;
      
      // 基础高度 = 固定距离 × 2 + 内容区域高度
      const baseHeight = pointToLineDistance * 2 + 200;
      
      // 计算最大任务框高度
      let maxTaskHeight = 0;
      props.items.forEach(item => {
        const taskCount = item.tasks?.length || 0;
        const taskHeight = 20 + (taskCount * 30) + 30 + 5;
        maxTaskHeight = Math.max(maxTaskHeight, Math.min(400, taskHeight));
      });
      
      return baseHeight + maxTaskHeight;
    });

    const timelineHeight = computed(() => {
      return containerHeight.value - 100;
    });

    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    };

    const toggleEdit = (index) => {
      if (!props.editable) return;
      
      if (props.items[index].editing) {
        cancelEdit(index);
      } else {
        editItem(index);
      }
    };

    const editItem = (index) => {
      if (!props.editable) return;
      props.items[index].editing = true;
      props.items[index].originalContent = props.items[index].content;
      props.items[index].originalTime = props.items[index].time;
    };

    const saveEdit = (index) => {
      props.items[index].editing = false;
      emit('update', [...props.items]);
      scrollToRight();
    };

    const cancelEdit = (index) => {
      props.items[index].content = props.items[index].originalContent;
      props.items[index].time = props.items[index].originalTime;
      props.items[index].editing = false;
    };

    const addItem = () => {
      if (!props.editable) return;
      
      const newItem = {
        id: Date.now(),
        time: new Date().toISOString().split('T')[0],
        content: '新事件内容',
        editing: true,
        originalContent: '新事件内容',
        originalTime: new Date().toISOString().split('T')[0],
        tasks: [
          { id: Date.now() + 1, name: '初始任务', editing: false }
        ]
      };
      
      emit('update', [...props.items, newItem]);
    };

    const deleteItem = (index) => {
      if (!props.editable) return;
      
      if (confirm('确定要删除这个事件吗？')) {
        const newItems = [...props.items];
        newItems.splice(index, 1);
        emit('update', newItems);
      }
    };

    const editTask = async (itemIndex, taskIndex) => {
      if (!props.editable) return;
      props.items[itemIndex].tasks[taskIndex].editing = true;
      props.items[itemIndex].tasks[taskIndex].originalName = 
        props.items[itemIndex].tasks[taskIndex].name;
      
      await nextTick();
      if (taskInputs.value && taskInputs.value[taskIndex]) {
        taskInputs.value[taskIndex].focus();
      }
    };

    const saveTask = (itemIndex, taskIndex) => {
      props.items[itemIndex].tasks[taskIndex].editing = false;
      emit('update', [...props.items]);
    };

    const cancelTask = (itemIndex, taskIndex) => {
      props.items[itemIndex].tasks[taskIndex].name = 
        props.items[itemIndex].tasks[taskIndex].originalName;
      props.items[itemIndex].tasks[taskIndex].editing = false;
    };

    const addTask = (itemIndex) => {
      const newTask = {
        id: Date.now(),
        name: '新任务',
        editing: true,
        originalName: '新任务'
      };
      
      if (!props.items[itemIndex].tasks) {
        props.items[itemIndex].tasks = [];
      }
      
      props.items[itemIndex].tasks.push(newTask);
      emit('update', [...props.items]);
      
      nextTick(() => {
        editTask(itemIndex, props.items[itemIndex].tasks.length - 1);
      });
    };

    const deleteTask = (itemIndex, taskIndex) => {
      if (!props.editable) return;
      
      if (confirm('确定要删除这个任务吗？')) {
        props.items[itemIndex].tasks.splice(taskIndex, 1);
        emit('update', [...props.items]);
      }
    };

    const scrollToRight = () => {
      if (scrollContainer.value && timeline.value) {
        scrollContainer.value.scrollLeft = timeline.value.scrollWidth;
      }
    };

    watch(() => props.items, () => {
      nextTick(() => {
        scrollToRight();
      });
    }, { deep: true });

    onMounted(() => {
      scrollToRight();
    });

    return {
      activeIndex,
      hoverTaskIndex,
      container,
      scrollContainer,
      timeline,
      taskInputs,
      containerHeight,
      timelineHeight,
      getConnectorStyle,
      getPointWrapperStyle,
      getContentStyle,
      getTaskContainerStyle,
      formatDate,
      toggleEdit,
      editItem,
      saveEdit,
      cancelEdit,
      addItem,
      deleteItem,
      editTask,
      saveTask,
      cancelTask,
      addTask,
      deleteTask,
      scrollToRight
    };
  }
};
</script>

<style scoped>
.timeline-outer-container {
  position: relative;
  width: 100%;
  overflow: visible;
}

.timeline-container {
  width: 100%;
  padding: 80px 0;
  transition: min-height 0.3s ease;
}

.timeline-scroll-container {
  width: 100%;
  overflow-x: auto;
  overflow-y: visible;
  padding-bottom: 40px;
}

.timeline {
  display: flex;
  position: relative;
  min-width: max-content;
  padding: 0 60px;
  transition: height 0.3s ease;
}

.timeline::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 2px;
  background: #ddd;
  z-index: 1;
  transform: translateY(-50%);
}

/* 新增：连接线样式 */
.timeline-connector {
  position: absolute;
  width: 1px;
  background-color: #ddd;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
}

.timeline-item {
  position: relative;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 2;
  padding: 0 40px;
}

.timeline-item.top-item {
  align-self: flex-start;
}

.timeline-item.bottom-item {
  align-self: flex-end;
}

.timeline-point-wrapper {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  z-index: 10;
}

.timeline-point {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #42b983;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  transition: all 0.3s ease;
  z-index: 20;
  cursor: pointer;
}

.timeline-point:hover {
  transform: scale(1.1);
}

.timeline-point.active {
  transform: scale(1.2);
  box-shadow: 0 0 0 3px rgba(66, 185, 131, 0.3);
}

.time {
  position: absolute;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
}

.top-item .time {
  top: -25px;
}

.bottom-item .time {
  bottom: -25px;
}

.delete-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ff4d4f;
  color: white;
  border: none;
  font-size: 12px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.3s;
}

.timeline-point:hover .delete-btn {
  opacity: 1;
}

.timeline-content {
  position: absolute;
  width: 220px;
  background: white;
  border: 1px solid #eee;
  border-radius: 6px;
  padding: 15px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  z-index: 20;
  max-height: 250px;
  overflow-y: auto;
}

.timeline-content.active {
  opacity: 1;
  visibility: visible;
}

.content-view p {
  margin: 0 0 12px 0;
  font-size: 14px;
  line-height: 1.5;
}

.edit-btn {
  background: #1890ff;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 8px;
  font-size: 13px;
  transition: all 0.2s;
}

.edit-btn:hover {
  background: #40a9ff;
  transform: translateY(-1px);
}

.form-group {
  margin-bottom: 12px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}

.save-btn {
  background: #52c41a;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.cancel-btn {
  background: #f5222d;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.task-points-container {
  position: absolute;
  width: 220px;
  padding: 15px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  z-index: 25;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  left: 50%;
  transform: translateX(-50%);
}

.task-points-container.active {
  opacity: 1;
  visibility: visible;
}

.task-point {
  display: flex;
  align-items: center;
  padding: 8px;
  margin-bottom: 4px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  z-index: 30;
  min-height: 28px;
}

.task-point:hover {
  background: #f5f5f5;
}

.task-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #1890ff;
  margin-right: 8px;
  flex-shrink: 0;
  position: relative;
  z-index: 10;
}

.task-content {
  font-size: 13px;
  flex-grow: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.task-content input {
  width: 100%;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 3px;
  font-size: 13px;
}

.task-delete-btn {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff4d4f;
  color: white;
  border: none;
  font-size: 12px;
  cursor: pointer;
  margin-left: 6px;
  opacity: 0;
  transition: opacity 0.2s;
  flex-shrink: 0;
}

.task-point:hover .task-delete-btn {
  opacity: 1;
}

.add-task-point {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #1890ff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 35;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  align-self: center;
  margin-top: 6px;
  flex-shrink: 0;
}

.add-task-point:hover {
  background: #40a9ff;
  transform: scale(1.1);
}

.add-point {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #1890ff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  position: absolute;
  transition: all 0.3s;
  z-index: 5;
}

.add-point:hover {
  background: #40a9ff;
  transform: scale(1.1);
}

.timeline-scroll-container::-webkit-scrollbar {
  height: 6px;
}

.timeline-scroll-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.timeline-scroll-container::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.timeline-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.task-points-container::-webkit-scrollbar {
  width: 4px;
}

.task-points-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.task-points-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.task-points-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>