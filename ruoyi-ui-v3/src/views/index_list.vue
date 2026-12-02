<template>
  <div class="device-list-wrapper">
    <DevicePanel
      :device-data="deviceData"
      @return-to-dashboard="handleReturnToDashboard"
      @switch-to-station-preview="handleSwitchToStationPreview"
      @switch-to-adm-monitor="handleSwitchToAdmMonitor"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, getCurrentInstance } from 'vue'
import { getNowData } from '@/api/login'
import { recordPageVisit } from '@/utils/pageState'
import useSettingsStore from '@/store/modules/settings'
import DevicePanel from './index/list/components/DevicePanel.vue'
import { useDeviceData } from './index/list/composables/useDeviceData'
import { initStatusMapper } from '@/views/index/list/utils/statusMapper'

// 定义props
const props = defineProps({
  deviceData: {
    type: Array,
    default: () => []
  },
  displayMode: {
    type: String,
    default: 'device-list'
  }
})

// 定义emits
const emit = defineEmits(['return-to-dashboard', 'switch-to-station-preview', 'switch-to-adm-monitor', 'update-device-data'])

const { proxy } = getCurrentInstance()

// 主题设置
const settingsStore = useSettingsStore()

// 字典加载状态
const isDictLoaded = ref(false)

// 使用设备数据管理
const { requestData, startPolling, stopPolling } = useDeviceData({ emit })

// 处理返回大屏页面的三次点击
const handleReturnToDashboard = () => {
  // 记录页面访问状态
  recordPageVisit('/index', {
    timestamp: Date.now(),
    action: 'return_to_dashboard_mode',
    userAgent: navigator.userAgent
  })
  // 通过emit通知父组件切换回大屏模式
  emit('return-to-dashboard')
}

// 处理切换到全域控制视图模式
const handleSwitchToStationPreview = () => {
  // 记录页面访问状态
  recordPageVisit('/index', {
    timestamp: Date.now(),
    action: 'switch_to_station_preview',
    userAgent: navigator.userAgent
  })
  // 通过emit通知父组件切换到全域控制视图模式
  emit('switch-to-station-preview')
}

// 处理切换到数采监控首页（env-air-device-manager 的 monitor_home_full 嵌入式路由）
const handleSwitchToAdmMonitor = () => {
  // 记录页面访问状态
  recordPageVisit('/index', {
    timestamp: Date.now(),
    action: 'switch_to_adm_monitor',
    userAgent: navigator.userAgent
  })
  // 通过emit通知父组件切换到数采监控首页模式
  emit('switch-to-adm-monitor')
}

// 生命周期
onMounted(async () => {
  // 先加载状态字典
  try {
    await initStatusMapper()
    isDictLoaded.value = true
  } catch (err) {
    console.warn('状态字典加载失败:', err)
    // 即使字典加载失败，也继续显示数据
    isDictLoaded.value = true
  }

  recordPageVisit('/index', {
    timestamp: Date.now(),
    action: 'device_list_mode_loaded',
    userAgent: navigator.userAgent
  })

  requestData()
  // 定时刷新设备数据（10秒一次）
  startPolling(10000)
})

onBeforeUnmount(() => {
  stopPolling()
})
</script>

<style scoped>
.device-list-wrapper {
  width: 100%;
  min-height: calc(100vh + 200px);
  background-color: var(--el-bg-color-page, #f5f7fa);
  transition: background-color 0.3s ease;
  position: relative;
  padding-bottom: 100px;
}

@media (max-width: 768px) {
  .device-list-wrapper {
    padding: 10px;
  }
}
</style>
