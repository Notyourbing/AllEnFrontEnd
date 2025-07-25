<!-- components/TaskPoints.vue -->
<template>
  <div 
    class="task-points-container"
    :class="positionClass"
  >
    <div 
      v-for="(task, index) in tasks"
      :key="task.id"
      class="task-point"
      @mouseenter="hoverIndex = index"
      @mouseleave="hoverIndex = null"
      @click.stop="editTask(index)"
    >
      <div class="task-dot"></div>
      <div class="task-content">
        <template v-if="!task.editing">
          {{ task.name }}
          <button 
            v-if="editable && hoverIndex === index"
            @click.stop="deleteTask(index)"
            class="task-delete-btn"
          >
            ×
          </button>
        </template>
        <input
          v-else
          type="text"
          v-model="task.name"
          @keyup.enter="saveTask(index)"
          @keyup.esc="cancelTask(index)"
          @blur="saveTask(index)"
          ref="taskInputs"
        >
      </div>
    </div>

    <!-- 添加任务点按钮 -->
    <div 
      class="add-task-point"
      v-if="editable && showAddButton"
      @click.stop="addTask"
      :class="addButtonPosition"
    >
      +
    </div>
  </div>
</template>

<script>
import { ref, nextTick } from 'vue';

export default {
  props: {
    tasks: {
      type: Array,
      required: true
    },
    editable: {
      type: Boolean,
      default: false
    },
    position: {
      type: String,
      default: 'bottom' // 'top' 或 'bottom'
    },
    showAddButton: {
      type: Boolean,
      default: true
    }
  },
  emits: ['update', 'add', 'edit', 'delete'],
  setup(props, { emit }) {
    const hoverIndex = ref(null);
    const taskInputs = ref(null);

    const positionClass = ref({
      'top-tasks': props.position === 'top',
      'bottom-tasks': props.position === 'bottom'
    });

    const addButtonPosition = ref({
      'top-add': props.position === 'bottom',
      'bottom-add': props.position === 'top'
    });

    const editTask = async (index) => {
      if (!props.editable) return;
      emit('edit', index);
      
      await nextTick();
      if (taskInputs.value && taskInputs.value[index]) {
        taskInputs.value[index].focus();
      }
    };

    const saveTask = (index) => {
      emit('update', [...props.tasks]);
    };

    const cancelTask = (index) => {
      emit('edit', index, true); // 传递取消标志
    };

    const addTask = () => {
      emit('add');
    };

    const deleteTask = (index) => {
      emit('delete', index);
    };

    return {
      hoverIndex,
      taskInputs,
      positionClass,
      addButtonPosition,
      editTask,
      saveTask,
      cancelTask,
      addTask,
      deleteTask
    };
  }
};
</script>

<style scoped>
.task-points-container {
  position: absolute;
  width: 200px;
  padding: 15px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  z-index: 20;
}

.top-tasks {
  top: 140px;
  left: 50%;
  transform: translateX(-50%);
}

.bottom-tasks {
  bottom: 140px;
  left: 50%;
  transform: translateX(-50%);
}

.task-point {
  display: flex;
  align-items: center;
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.task-point:hover {
  background: #f5f5f5;
}

.task-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #1890ff;
  margin-right: 12px;
  flex-shrink: 0;
}

.task-content {
  font-size: 15px;
  flex-grow: 1;
  position: relative;
}

.task-content input {
  width: 100%;
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.task-delete-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ff4d4f;
  color: white;
  border: none;
  font-size: 12px;
  cursor: pointer;
  margin-left: 10px;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-point:hover .task-delete-btn {
  opacity: 1;
}

.add-task-point {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #1890ff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: all 0.3s;
  z-index: 30;
}

.top-add {
  bottom: -15px;
}

.bottom-add {
  top: -15px;
}

.task-points-container:hover .add-task-point {
  opacity: 1;
}

.add-task-point:hover {
  background: #40a9ff;
  transform: translateX(-50%) scale(1.2);
}
</style>