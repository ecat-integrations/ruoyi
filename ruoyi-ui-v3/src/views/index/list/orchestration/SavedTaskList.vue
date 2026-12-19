<template>
  <div v-if="savedTasks.length > 0 || recentTasks.length > 0" class="task-strip">
    <span class="task-strip__label">任务</span>
    <div class="task-strip__scroll">
      <!-- 已保存任务（持久保存） -->
      <div
        v-for="task in savedTasks"
        :key="task.id"
        class="task-chip"
        :class="{ 'task-chip--active': currentEditingTaskId === task.id }"
      >
        <span
          class="task-chip__name"
          :title="task.name"
          @click="$emit('load-task', task.id)"
        >
          {{ task.name }}
        </span>
        <el-button
          size="small"
          text
          type="danger"
          icon="Delete"
          class="task-chip__icon-btn"
          title="删除已保存任务"
          @click.stop="$emit('delete-task', task.id)"
        />
      </div>

      <span
        v-if="savedTasks.length > 0 && recentTasks.length > 0"
        class="task-strip__divider"
        aria-hidden="true"
      ></span>

      <!-- 最近编排（自动滚动保存） -->
      <div
        v-for="task in recentTasks"
        :key="task.id"
        class="task-chip task-chip--recent"
        :class="{ 'task-chip--active': currentRecentId === task.id }"
      >
        <span
          class="task-chip__name"
          :title="`最近编排（自动保留最近 ${recentLimit} 个），点击恢复：${task.name}`"
          @click="$emit('load-recent', task.id)"
        >
          {{ task.name }}
        </span>
        <el-button
          size="small"
          text
          type="primary"
          class="task-chip__save-btn"
          title="自定义名称保存"
          @click.stop="$emit('save-recent', task.id)"
        >
          保存
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { RECENT_TASK_LIMIT } from '../composables/useTaskOrchestration'

defineProps({
  savedTasks: {
    type: Array,
    default: () => []
  },
  recentTasks: {
    type: Array,
    default: () => []
  },
  currentEditingTaskId: {
    type: String,
    default: null
  },
  currentRecentId: {
    type: String,
    default: null
  }
})

defineEmits(['load-task', 'delete-task', 'load-recent', 'save-recent'])

const recentLimit = RECENT_TASK_LIMIT
</script>

<style scoped>
.task-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 4px 8px;
  min-height: 32px;
  background-color: var(--el-fill-color-lighter, #fafafa);
  border: 1px solid var(--el-border-color-lighter, #ebeef5);
  border-radius: 6px;
}

.task-strip__label {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--el-text-color-secondary, #909399);
  user-select: none;
}

.task-strip__scroll {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 1px 0;
}

.task-strip__scroll::-webkit-scrollbar {
  height: 5px;
}

.task-strip__scroll::-webkit-scrollbar-thumb {
  background-color: var(--el-border-color-darker, #dcdfe6);
  border-radius: 3px;
}

.task-strip__scroll::-webkit-scrollbar-track {
  background: transparent;
}

.task-strip__divider {
  flex-shrink: 0;
  width: 1px;
  height: 16px;
  background-color: var(--el-border-color, #dcdfe6);
}

.task-chip {
  flex-shrink: 0;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 24px;
  padding: 0 2px 0 8px;
  border-radius: 4px;
  border: 1px solid var(--el-border-color-lighter, #ebeef5);
  background-color: var(--el-bg-color, #fff);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease;
}

.task-chip:hover {
  border-color: var(--el-color-primary-light-5, #a0cfff);
}

.task-chip--recent {
  border-style: dashed;
  border-color: var(--el-color-primary-light-5, #a0cfff);
  background-color: var(--el-color-primary-light-9, #ecf5ff);
}

.task-chip--active {
  border-style: solid;
  border-color: var(--el-color-primary, #409eff);
  background-color: var(--el-color-primary-light-8, #d9ecff);
}

.task-chip__name {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--el-text-color-regular, #606266);
  cursor: pointer;
}

.task-chip__name:hover {
  color: var(--el-color-primary, #409eff);
}

.task-chip :deep(.el-button) {
  height: 20px;
  min-height: 20px;
  padding: 0 4px;
  font-size: 12px;
}

.task-chip :deep(.task-chip__icon-btn) {
  width: 20px;
  padding: 0;
  margin-left: 0;
}

.task-chip :deep(.task-chip__save-btn) {
  margin-left: 0;
}
</style>
