<template>
  <div class="task-step-list">
    <div v-if="steps.length === 0" class="steps-empty">
      <i class="EditPen steps-empty__icon"></i>
      <p>暂无任务步骤，点击下方按钮添加</p>
      <div class="step-insert-group empty-add-actions">
        <button
          type="button"
          class="step-insert-btn"
          :disabled="isRunning"
          @click="handleAddStep('device', 0)"
        >
          <el-icon><Plus /></el-icon>
          <span>添加设备操作</span>
        </button>
        <span class="step-insert-divider" aria-hidden="true"></span>
        <button
          type="button"
          class="step-insert-btn"
          :disabled="isRunning"
          @click="handleAddStep('delay', 0)"
        >
          <el-icon><Clock /></el-icon>
          <span>添加延迟等待</span>
        </button>
      </div>
    </div>

    <div v-else class="steps-container">
      <template v-for="(step, index) in steps" :key="step.id">
        <TaskStepItem
          :step="step"
          :index="index"
          :device-data="deviceData"
          :current-exec-step="currentExecStep"
          :is-running="isRunning"
          @update:step="handleStepUpdate(index, $event)"
          @delete="handleStepDelete(index)"
          @move-up="handleStepMoveUp(index)"
          @move-down="handleStepMoveDown(index)"
          @device-change="handleDeviceChange($event)"
          @type-change="handleTypeChange($event)"
        />
        <div class="step-insert-bar">
          <span class="step-insert-line" aria-hidden="true"></span>
          <div class="step-insert-group">
            <button
              type="button"
              class="step-insert-btn"
              :disabled="isRunning"
              @click="handleAddStep('device', index + 1)"
            >
              <el-icon><Plus /></el-icon>
              <span>添加设备操作</span>
            </button>
            <span class="step-insert-divider" aria-hidden="true"></span>
            <button
              type="button"
              class="step-insert-btn"
              :disabled="isRunning"
              @click="handleAddStep('delay', index + 1)"
            >
              <el-icon><Clock /></el-icon>
              <span>添加延迟等待</span>
            </button>
          </div>
          <span class="step-insert-line step-insert-line--right" aria-hidden="true"></span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { Plus, Clock } from '@element-plus/icons-vue'
import TaskStepItem from './TaskStepItem.vue'

const props = defineProps({
  steps: {
    type: Array,
    default: () => []
  },
  deviceData: {
    type: Array,
    default: () => []
  },
  currentExecStep: {
    type: Number,
    default: -1
  },
  isRunning: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:steps',
  'step-delete',
  'step-move-up',
  'step-move-down',
  'device-change',
  'type-change',
  'add-step'
])

function handleStepUpdate(index, newStep) {
  const updatedSteps = [...props.steps]
  updatedSteps[index] = newStep
  emit('update:steps', updatedSteps)
}

function handleStepDelete(index) {
  emit('step-delete', index)
}

function handleStepMoveUp(index) {
  emit('step-move-up', index)
}

function handleStepMoveDown(index) {
  emit('step-move-down', index)
}

function handleDeviceChange(step) {
  emit('device-change', step)
}

function handleTypeChange(step) {
  emit('type-change', step)
}

function handleAddStep(type, insertIndex) {
  emit('add-step', type, insertIndex)
}
</script>

<style scoped>
.task-step-list {
  margin-bottom: 16px;
}

.steps-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background-color: var(--el-bg-color-page, #f5f7fa);
  border: 1px dashed var(--el-border-color, #dcdfe6);
  border-radius: 6px;
  color: var(--el-text-color-placeholder, #c0c4cc);
}

.steps-empty__icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.steps-empty p {
  font-size: 14px;
  margin: 0;
}

.step-insert-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: -2px 0 10px;
  padding: 0 4px;
}

.step-insert-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--el-border-color-lighter, #ebeef5)
  );
}

.step-insert-line--right {
  background: linear-gradient(
    90deg,
    var(--el-border-color-lighter, #ebeef5),
    transparent
  );
}

.step-insert-group {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 999px;
  background-color: var(--el-fill-color-lighter, #fafafa);
  border: 1px solid var(--el-border-color-lighter, #ebeef5);
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

.step-insert-group:hover {
  border-color: var(--el-color-primary-light-5, #a0cfff);
  background-color: var(--el-color-primary-light-9, #ecf5ff);
  box-shadow: 0 1px 4px rgba(64, 158, 255, 0.14);
}

.step-insert-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 10px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--el-text-color-secondary, #909399);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.step-insert-btn .el-icon {
  font-size: 12px;
}

.step-insert-btn:hover:not(:disabled) {
  color: var(--el-color-primary, #409eff);
  background-color: var(--el-bg-color, #fff);
}

.step-insert-btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.step-insert-divider {
  width: 1px;
  height: 12px;
  background-color: var(--el-border-color, #dcdfe6);
  opacity: 0.7;
}

.empty-add-actions {
  margin-top: 16px;
}

.steps-container {
  max-height: 500px;
  overflow-y: auto;
  padding-right: 8px;
}

/* 滚动条样式 */
.steps-container::-webkit-scrollbar {
  width: 6px;
}

.steps-container::-webkit-scrollbar-thumb {
  background-color: var(--el-border-color-darker, #dcdfe6);
  border-radius: 3px;
}

.steps-container::-webkit-scrollbar-track {
  background-color: transparent;
}
</style>
