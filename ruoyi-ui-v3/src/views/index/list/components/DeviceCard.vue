<template>
  <div
    class="device-card"
    :class="deviceStatusClass"
    @contextmenu="$emit('contextmenu', $event)"
  >
    <div class="device-header" @dblclick.stop="$emit('dblclick', $event)">
      <div class="device-name-wrapper">
        <div class="device-name">{{ device.deviceName }}</div>
        <el-button
          v-if="showManualTagButton"
          type="primary"
          plain
          size="small"
          class="manual-tag-btn"
          @click.stop="handleManualTagClick"
        >
          <svg class="manual-tag-btn__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7.5 11V6.5a1.5 1.5 0 0 1 3 0V11 5a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v5l1.3-1.3a1.8 1.8 0 0 1 2.8 2.2l-3.2 5.2a5.5 5.5 0 0 1-4.7 2.6h-1.1a5.5 5.5 0 0 1-4.8-2.8l-3-5a1.7 1.7 0 0 1 2.5-2.2z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          手动标识
        </el-button>
      </div>
      <div class="device-status-wrapper">
        <div class="device-status">
          <span :class="statusTextClass">{{ statusText }}</span>
        </div>
        <el-button
          type="default"
          size="small"
          circle
          icon="FullScreen"
          class="more-btn"
          @click.stop="handleMoreClick"
          title="查看所有属性"
        />
      </div>
    </div>

    <div class="device-content">
      <AttributeItem
        v-for="(attr, index) in orderedAttrs"
        :key="attr.attributeID"
        :attr="attr"
        :device="device"
        draggable="true"
        @dragstart="handleDragStart($event, index)"
        @dragover="handleDragOver($event)"
        @dragenter="handleDragEnter($event, index)"
        @dragleave="handleDragLeave($event)"
        @drop="handleDrop($event, index)"
        @dragend="handleDragEnd($event)"
        @click="handleClick($event, index)"
        @dblclick.stop
        @contextmenu="handleContextMenu($event, index)"
      />
    </div>

    <div class="device-footer">
      <div class="device-type-indicator" :class="deviceTypeClass">
        <el-icon v-if="device.deviceType === 'physical'" size="16"><Monitor /></el-icon>
        <el-icon v-else-if="device.deviceType === 'logical'" size="16"><Connection /></el-icon>
        <span>{{ deviceTypeText }}</span>
      </div>
    </div>

    <!-- 属性详情弹窗 -->
    <DeviceAttributeModal
      v-model="isAttributeModalShow"
      :device="device"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Monitor, Connection } from '@element-plus/icons-vue'
import AttributeItem from './AttributeItem.vue'
import DeviceAttributeModal from './DeviceAttributeModal.vue'
import { useDeviceStatus } from '../composables/useDeviceStatus'
import { useAttributeDragSort } from '../composables/useAttributeDragSort'
import { isDeviceSupported } from '../utils/manualTagConfig'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['dblclick', 'contextmenu', 'open-manual-tag'])

const props = defineProps({
  device: {
    type: Object,
    required: true
  }
})

const { getDeviceStatusClass, getDeviceStatusTextClass, getDeviceStatusText } = useDeviceStatus()
const { applyCachedOrder, handleDragEnd: saveDragEnd, moveAttributeToFirst } = useAttributeDragSort(ref(props.device))

// 应用缓存的排序顺序
const orderedAttrs = ref(applyCachedOrder(props.device.deviceAttrs || []))

// 监听设备属性变化，重新应用缓存顺序
watch(
  () => props.device.deviceAttrs,
  (newAttrs) => {
    if (newAttrs && newAttrs.length > 0) {
      orderedAttrs.value = applyCachedOrder(newAttrs)
    }
  },
  { deep: true }
)

// 拖拽相关状态
const draggedIndex = ref(null)
const dragOverIndex = ref(null)

// 双击计数器
let clickCount = 0
let lastClickTime = 0
let lastClickedAttrIndex = -1

// 处理拖拽开始
const handleDragStart = (event, index) => {
  draggedIndex.value = index
  event.target.classList.add('dragging')
  event.dataTransfer.effectAllowed = 'move'
  // 设置拖拽数据（用于兼容）
  event.dataTransfer.setData('text/plain', index)
}

// 处理拖拽经过
const handleDragOver = (event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}

// 处理拖拽进入
const handleDragEnter = (event, index) => {
  event.preventDefault()
  if (index !== draggedIndex.value) {
    dragOverIndex.value = index
    event.currentTarget.classList.add('drag-over')
  }
}

// 处理拖拽离开
const handleDragLeave = (event) => {
  event.currentTarget.classList.remove('drag-over')
  dragOverIndex.value = null
}

// 处理放下
const handleDrop = (event, toIndex) => {
  event.preventDefault()
  event.stopPropagation()
  
  const fromIndex = draggedIndex.value
  
  if (fromIndex !== null && fromIndex !== toIndex) {
    // 更新顺序并保存到缓存
    orderedAttrs.value = saveDragEnd(orderedAttrs.value, fromIndex, toIndex)
  }
  
  // 清理样式
  event.currentTarget.classList.remove('drag-over')
  dragOverIndex.value = null
  draggedIndex.value = null
}

// 处理拖拽结束
const handleDragEnd = (event) => {
  event.target.classList.remove('dragging')
  draggedIndex.value = null
  dragOverIndex.value = null
  
  // 清理所有 drag-over 样式
  document.querySelectorAll('.drag-over').forEach(el => {
    el.classList.remove('drag-over')
  })
}

// 处理点击置顶（连点两下）
const handleClick = (event, index) => {
  event.preventDefault()
  event.stopPropagation()
  
  const now = Date.now()
  
  // 判断是否是同一个属性的连续点击
  if (now - lastClickTime < 400 && index === lastClickedAttrIndex) {
    clickCount++
    
    if (clickCount >= 2) {
      // 连点两下，置顶属性
      if (index > 0) {
        orderedAttrs.value = moveAttributeToFirst(orderedAttrs.value, index)
        ElMessage.success(`已将 "${orderedAttrs.value[0].displayName}" 置顶`)
      }
      clickCount = 0
      lastClickedAttrIndex = -1
    }
  } else {
    clickCount = 1
    lastClickedAttrIndex = index
  }
  
  lastClickTime = now
  
  // 重置计数器
  setTimeout(() => {
    if (Date.now() - lastClickTime >= 400) {
      clickCount = 0
      lastClickedAttrIndex = -1
    }
  }, 400)
}

// 处理右击置顶
const handleContextMenu = (event, index) => {
  event.preventDefault()
  event.stopPropagation()
  
  if (index > 0) {
    const attrName = orderedAttrs.value[index].displayName
    orderedAttrs.value = moveAttributeToFirst(orderedAttrs.value, index)
    ElMessage.success(`已将 "${attrName}" 置顶`)
  }
}

// 属性详情弹窗
const isAttributeModalShow = ref(false)

// 处理更多按钮点击
const handleMoreClick = () => {
  isAttributeModalShow.value = true
}

// 是否显示手动标识按钮（物理白名单 / airdevice 逻辑能力探测）
const showManualTagButton = computed(() => {
  return isDeviceSupported(props.device)
})

// 处理手动标识按钮点击 - 触发事件到父组件
const handleManualTagClick = () => {
  emit('open-manual-tag', props.device)
}

const deviceStatusClass = computed(() => getDeviceStatusClass(props.device))
const statusText = computed(() => {
  const status = getDeviceStatusClass(props.device).replace('device-', '')
  const textMap = { online: '在线', offline: '离线', warning: '注意' }
  return textMap[status] || '离线'
})
const statusTextClass = computed(() => getDeviceStatusTextClass(props.device))

// 设备类型相关计算属性
const deviceTypeClass = computed(() => {
  return props.device.deviceType === 'logical' ? 'type-logical' : 'type-physical'
})

const deviceTypeText = computed(() => {
  return props.device.deviceType === 'logical' ? '逻辑设备' : '物理设备'
})
</script>

<style scoped>
.device-card {
  background: var(--el-bg-color, #fff);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid var(--el-border-color-light, #ebeef5);
  display: flex;
  flex-direction: column;
  min-height: 280px;
}

.device-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

/* 设备状态样式（颜色表示在线/离线/报警） */
.device-card.device-online {
  border-color: #67c23a;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.2);
}

.device-card.device-offline {
  border-color: #e4e7ed;
  background-color: #f5f7fa;
}

.device-card.device-warning {
  border-color: #e6a23c;
  box-shadow: 0 2px 8px rgba(230, 162, 60, 0.2);
}


.device-header {
  padding: 16px;
  border-bottom: 1px solid var(--el-border-color-light, #ebeef5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: border-color 0.3s ease;
  gap: 12px;
  cursor: pointer;
}

.device-name-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.manual-tag-btn {
  flex-shrink: 0;
  font-size: 12px;
  padding: 4px 10px;
  height: 24px;
  line-height: 1;
  border-radius: 4px;
  white-space: nowrap;
}

.manual-tag-btn__icon {
  width: 14px;
  height: 14px;
  margin-right: 4px;
  vertical-align: -2px;
}

.device-status-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.device-status {
  display: flex;
  align-items: center;
}

.more-btn {
  flex-shrink: 0;
  padding: 6px 10px;
  font-size: 14px;
  border-color: var(--el-border-color-light, #e4e7ed);
  background-color: var(--el-bg-color-page, #f5f7fa);
}

.more-btn:hover {
  transform: scale(1.1);
  background-color: var(--el-fill-color-light, #ecf5ff);
  border-color: var(--el-color-primary-light-7, #b3d8ff);
}

.device-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary, #303133);
  transition: color 0.3s ease;
}

.status-online {
  color: #67c23a;
  font-weight: 500;
}

.status-offline {
  color: #606266;
  font-weight: 500;
}

.status-warning {
  color: #e6a23c;
  font-weight: 500;
}

.device-content {
  padding: 16px;
  flex: 1;
  overflow-y: auto;
  max-height: 350px;
  min-height: 120px;
}

/* 拖拽相关样式 */
.device-content :deep(.attribute-item) {
  cursor: grab;
  user-select: none;
  position: relative;
}

.device-content :deep(.attribute-item:active) {
  cursor: grabbing;
}

.device-content :deep(.attribute-item.dragging) {
  opacity: 0.5;
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.device-content :deep(.attribute-item.drag-over) {
  border-top: 2px solid #409eff;
  transition: all 0.2s ease;
}

.device-content :deep(.attribute-item.drag-over::before) {
  content: '';
  position: absolute;
  top: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: #409eff;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.device-footer {
  padding: 12px 16px;
  background-color: var(--el-bg-color-page, #f5f7fa);
  font-size: 13px;
  color: var(--el-text-color-regular, #606266);
  transition: background-color 0.3s ease, color 0.3s ease;
  margin-top: auto;
  border-radius: 0 0 8px 8px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* 设备类型指示器（footer 右侧） */
.device-type-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.device-type-indicator.type-physical {
  background-color: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.device-type-indicator.type-logical {
  background-color: rgba(144, 89, 255, 0.1);
  color: #9059ff;
}
</style>
