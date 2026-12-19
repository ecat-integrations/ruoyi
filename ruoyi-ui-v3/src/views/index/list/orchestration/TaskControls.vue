<template>
  <div class="task-controls">
    <div class="controls-row">
      <el-button
        size="small"
        :type="isTaskRunning ? 'danger' : 'success'"
        :icon="isTaskRunning ? 'VideoPause' : 'VideoPlay'"
        @click="$emit('toggle-execution')"
      >
        {{ isTaskRunning ? '停止执行' : '开始执行' }}
      </el-button>

      <el-button
        size="small"
        icon="DocumentAdd"
        @click="$emit('add-new-task')"
      >
        保存任务
      </el-button>

      <el-button
        size="small"
        :disabled="!currentEditingTaskId"
        icon="Edit"
        type="warning"
        @click="$emit('update-task')"
      >
        更新任务
      </el-button>

      <el-button
        size="small"
        :disabled="taskSteps.length === 0"
        icon="Delete"
        @click="$emit('clear')"
      >
        清空步骤
      </el-button>

      <el-dropdown split-button size="small" type="primary" @click="$emit('export')">
        导出
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="$emit('import')">
              <i class="Upload"></i>
              导入任务
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
/**
 * TaskControls - 任务操作栏（固定于编排面板底部）
 * 提供任务执行控制、新增/更新任务、清空、导入导出操作
 */

defineProps({
  taskSteps: {
    type: Array,
    default: () => []
  },
  isTaskRunning: {
    type: Boolean,
    default: false
  },
  currentEditingTaskId: {
    type: String,
    default: null
  }
})

defineEmits([
  'toggle-execution',
  'add-new-task',
  'update-task',
  'clear',
  'export',
  'import'
])
</script>

<style scoped>
.task-controls {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.controls-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}

.controls-row > * {
  flex-shrink: 0;
}

.controls-row :deep(.el-button) {
  margin-left: 0;
}
</style>
