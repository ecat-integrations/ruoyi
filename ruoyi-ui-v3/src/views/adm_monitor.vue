<template>
  <div class="adm-monitor-wrapper">
    <!-- 浮动控制钮：仅保留左上角返回。absolute 覆盖在 iframe 之上，不占用布局高度；
         鼠标闲置 10s 后淡出，避免长期遮挡 iframe 内页面自己的工具栏。 -->
    <button
      type="button"
      class="float-btn back-btn"
      :class="{ 'is-visible': controlsVisible }"
      title="返回列表页"
      aria-label="返回列表页"
      @click="handleReturnToList"
    >
      <el-icon><Back /></el-icon>
    </button>
    <div class="monitor-content">
      <!-- 数采监控首页集成不可用提示（v-if / v-else 必须紧邻，中间不能插入其他元素） -->
      <div v-if="unavailableReason" class="monitor-placeholder integration-error">
        <el-icon class="integration-error-icon" :size="48"><WarningFilled /></el-icon>
        <p class="integration-error-title">{{ unavailableTitle }}</p>
        <p class="hint">{{ unavailableHint }}</p>
        <div class="integration-error-actions">
          <el-button type="primary" plain @click="retryLoad">
            重新加载
          </el-button>
          <el-button
            v-if="unavailableReason === 'stale-artifact' || unavailableReason === 'load-failed'"
            type="primary"
            @click="forceReloadPage"
          >
            强制刷新页面
          </el-button>
        </div>
      </div>
      <iframe
        v-else
        ref="iframeRef"
        :key="iframeKey"
        :src="iframeSrc"
        :class="['adm-frame', { 'is-loaded': !frameLoading }]"
        frameborder="0"
        @load="onIframeLoad"
      ></iframe>
      <!-- 加载遮罩：盖住 iframe 加载期白屏，onload 后 iframe 淡入 -->
      <div v-if="!unavailableReason && frameLoading" class="frame-loading">
        <el-icon class="frame-loading-icon" :size="28"><Loading /></el-icon>
        <span>正在加载数采监控首页…</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Back, WarningFilled, Loading } from '@element-plus/icons-vue'
import router from '@/router'
import { isRouteRegistered } from '@/utils/homeRoute'

const emit = defineEmits(['return-to-list'])

/**
 * 数采（env-air-device-manager）监控首页的「嵌入式」路由。
 *
 * 该路由是 env-air-device-manager 的 module-config.json 里新增的顶级路由 monitor_home_full，
 * 与 index 平级且 component 直接指向业务组件（不挂 Layout），因此 iframe 内不会再渲染
 * 宿主的侧边栏 / 标签页，避免套娃 —— 与 env-diagram 的 diagram_view_full 同一范式。
 *
 * 路径拼接规则见 vue-package/build-ruoyi/build.js：
 *   module_path + '/' + sub_module.module + '/' + route.path
 */
const ADM_MONITOR_PATH =
  '/ecat-integrations/integration-env-air-device-manager/air-device-manager/monitor_home_full'

/**
 * 数采监控首页的常规菜单路由（挂在 Layout 下，侧边栏「监控首页」就是它）。
 * 仅用于归因：它与嵌入路由用的是同一个 adm:monitor:list 权限，
 * 只要它能注册，就说明账号权限正常，缺失嵌入路由只能是集成前端产物的问题。
 */
const ADM_MONITOR_HOME_PATH =
  '/ecat-integrations/integration-env-air-device-manager/air-device-manager/index/monitor_home'

/**
 * 路由 name 前缀。build.js 生成的 name 为 `{module_name}_{route.name}`，
 * 且 reparentEcatRoutes 只改 path 不改 name，故用 name 前缀判断「数采集成是否已挂载」最稳。
 */
const ADM_ROUTE_NAME_PREFIX = 'integration-env-air-device-manager'

/** iframe 刷新用 key：自增即强制重建 iframe（即使 src 不变） */
const iframeKey = ref(0)
/** iframe 是否仍在加载：onload 前盖遮罩并隐藏 iframe，避免白屏闪现 */
const frameLoading = ref(true)

/** 浮动控制钮（返回 / 刷新）是否可见：闲置一段时间后淡出 */
const controlsVisible = ref(true)
/** 闲置多久后淡出，与大屏返回按钮保持一致（10s） */
const IDLE_HIDE_MS = 10000
/** 视为「用户有操作」的事件，与大屏活动检测保持一致 */
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'click', 'scroll', 'touchstart', 'touchmove', 'keydown']
let activityTimer = null
let activityHandler = null

/** 有操作时立即显示控制钮，并重新计时闲置淡出 */
function resetActivityTimer() {
  // 避免 mousemove 高频重复写入同一响应式值
  if (!controlsVisible.value) {
    controlsVisible.value = true
  }
  if (activityTimer) {
    clearTimeout(activityTimer)
  }
  activityTimer = setTimeout(() => {
    controlsVisible.value = false
  }, IDLE_HIDE_MS)
}

/** 绑定闲置检测（进入页面时调用） */
function setupActivityDetection() {
  if (activityHandler) {
    resetActivityTimer()
    return
  }
  activityHandler = resetActivityTimer
  ACTIVITY_EVENTS.forEach((event) => {
    document.addEventListener(event, activityHandler, { passive: true })
  })
  resetActivityTimer()
}

/** 清理闲置检测（离开页面时调用） */
function cleanupActivityDetection() {
  if (activityTimer) {
    clearTimeout(activityTimer)
    activityTimer = null
  }
  if (activityHandler) {
    ACTIVITY_EVENTS.forEach((event) => {
      document.removeEventListener(event, activityHandler)
    })
    activityHandler = null
  }
}

/** iframe 元素引用：加载完成后用于检查内部是否落到 404 页 */
const iframeRef = ref(null)
/**
 * 不可用原因，空串表示可用：
 *   'not-deployed' 未加载数采集成模块
 *   'no-permission' 集成已加载但当前账号无 adm:monitor:list 权限
 *   'load-failed'   路由已注册但页面仍未正常渲染
 */
const unavailableReason = ref('')

/** iframe 目标地址（hash 路由，与宿主同源，登录态经 localStorage 共享） */
const iframeSrc = computed(() => {
  const base = window.location.origin + window.location.pathname
  return `${base}#${ADM_MONITOR_PATH}`
})

/** 提示标题：产物过期时「已加载但缺嵌入路由」，不能说成未加载 */
const unavailableTitle = computed(() => {
  if (unavailableReason.value === 'stale-artifact') {
    return '数采监控首页未能加载'
  }
  return '未加载数采模块'
})

/** 按原因给出可执行的排查建议，避免把「产物过期」误判成「没权限」 */
const unavailableHint = computed(() => {
  if (unavailableReason.value === 'stale-artifact') {
    return '数采「监控首页」本身可以访问，说明账号权限正常；缺的只是供首页内嵌的独立路由 '
      + 'monitor_home_full。通常是当前页面还在使用旧版数采前端产物：先点「强制刷新页面」重载；'
      + '若仍不行，说明部署的数采集成 jar 是旧版本（需包含 monitor_home_full 路由）。'
  }
  if (unavailableReason.value === 'no-permission') {
    return '已检测到数采集成模块，但当前账号连「监控首页」都无法访问（adm:monitor:list），请联系管理员分配权限后重试'
  }
  if (unavailableReason.value === 'load-failed') {
    return '数采监控首页路由已注册，但页面未能正常渲染，请确认数采集成模块运行正常后重试'
  }
  return '未检测到数采集成模块（integration-env-air-device-manager），请确认后端已加载该集成模块后重试'
})

/** iframe 内部 404 轮询检测：iframe 内 ruoyi 应用初始化需要时间，404 页出现较晚，故轮询 */
const IFRAME_CHECK_INTERVAL = 500
const IFRAME_CHECK_MAX = 20
let iframeCheckTimer = null
let iframeCheckCount = 0

/** 数采集成是否已挂载：存在该集成的任意路由即视为已加载 */
function isAdmModuleLoaded() {
  return router.getRoutes().some(
    (route) => typeof route.name === 'string' && route.name.startsWith(ADM_ROUTE_NAME_PREFIX)
  )
}

/**
 * 主动校验监控首页路由是否可用，并在不可用时归因。
 *
 * 归因顺序（从确定性高到低）：
 *   1. 嵌入路由已注册                       → 可用
 *   2. 整个数采集成的任何路由都不在          → 未加载模块
 *   3. 常规「监控首页」路由在（同权限已通过）→ 权限没问题，是集成前端产物旧（浏览器缓存/旧 jar）
 *   4. 集成在、但监控首页也不在              → 无 adm:monitor:list 权限
 *
 * @returns {boolean} 是否可用
 */
function refreshAvailability() {
  if (isRouteRegistered(router, ADM_MONITOR_PATH)) {
    unavailableReason.value = ''
    return true
  }
  if (!isAdmModuleLoaded()) {
    unavailableReason.value = 'not-deployed'
    return false
  }
  unavailableReason.value = isRouteRegistered(router, ADM_MONITOR_HOME_PATH)
    ? 'stale-artifact'
    : 'no-permission'
  return false
}

/**
 * 强制整页重载：路由清单在页面初始化时一次性生成，重建 iframe 拿不到新路由，
 * 必须整页重载；追加 _t 参数绕过浏览器对入口页/旧集成 bundle 的缓存。
 */
function forceReloadPage() {
  const { origin, pathname, hash } = window.location
  window.location.replace(`${origin}${pathname}?_t=${Date.now()}${hash}`)
}

/** iframe 加载完成：轮询检测内部是否落到 ruoyi 404 页（地址不存在 / 集成未加载） */
function onIframeLoad() {
  frameLoading.value = false
  stopIframe404Check()
  iframeCheckCount = 0
  iframeCheckTimer = setInterval(() => {
    iframeCheckCount++
    let is404 = false
    try {
      const doc = iframeRef.value && iframeRef.value.contentDocument
      const body = doc && doc.body
      is404 = !!(body && (
        body.querySelector('.wscn-http404') ||
        (body.innerText && body.innerText.indexOf('404错误') !== -1)
      ))
    } catch (e) {
      // 访问 iframe 内部异常时跳过本次检查
    }
    if (is404) {
      // 路由已注册却仍 404：归为加载失败，保留已判定的未加载/无权限原因（若有）
      if (refreshAvailability()) {
        unavailableReason.value = 'load-failed'
      }
      stopIframe404Check()
      return
    }
    if (iframeCheckCount >= IFRAME_CHECK_MAX) {
      stopIframe404Check()
    }
  }, IFRAME_CHECK_INTERVAL)
}

/** 停止 iframe 内部 404 轮询检测 */
function stopIframe404Check() {
  if (iframeCheckTimer) {
    clearInterval(iframeCheckTimer)
    iframeCheckTimer = null
  }
}

/** 重新加载：清除提示并重建 iframe 重新尝试 */
function retryLoad() {
  unavailableReason.value = ''
  if (!refreshAvailability()) {
    return
  }
  frameLoading.value = true
  iframeKey.value++
}

/** 处理返回列表页 */
function handleReturnToList() {
  emit('return-to-list')
}

onMounted(() => {
  refreshAvailability()
  setupActivityDetection()
})

onBeforeUnmount(() => {
  stopIframe404Check()
  cleanupActivityDetection()
})
</script>

<style scoped>
.adm-monitor-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--el-bg-color-page, #f5f7fa);
  transition: background-color 0.3s ease;
  overflow: hidden;
}

/* 浮动控制钮：样式对齐大屏返回按钮（34px 圆形、半透明、闲置淡出），
   absolute 锚定在 wrapper 内，覆盖在 iframe 之上而不占用布局高度。 */
.float-btn {
  position: absolute;
  top: 12px;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(0, 229, 255, 0.28);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.82);
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  opacity: 0; /* 默认透明 */
  pointer-events: none; /* 隐藏时不拦截点击 */
  transition: opacity 0.3s ease, background-color 0.2s ease, border-color 0.2s ease;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.float-btn.is-visible {
  opacity: 1;
  pointer-events: auto;
}

/* 浅色 iframe 底上也要看得清：hover 加深底色而非变浅 */
.float-btn:hover,
.float-btn:focus-visible {
  background: rgba(0, 0, 0, 0.55);
  border-color: rgba(0, 229, 255, 0.65);
  color: #fff;
}

.float-btn:focus-visible {
  outline: 1px solid rgba(0, 229, 255, 0.65);
  outline-offset: 2px;
}

.back-btn {
  left: 12px;
}

.monitor-content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  flex: 1;
  width: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.adm-frame {
  flex: 1;
  width: 100%;
  min-height: 0;
  border: none;
  background: #fff;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.adm-frame.is-loaded {
  opacity: 1;
}

/* 加载遮罩：盖住 iframe 加载期白屏 */
.frame-loading {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 14px;
  color: var(--el-text-color-regular, #606266);
  background-color: var(--el-bg-color-page, #f5f7fa);
}

.frame-loading-icon {
  animation: adm-frame-spin 1s linear infinite;
}

@keyframes adm-frame-spin {
  to {
    transform: rotate(360deg);
  }
}

.monitor-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--el-text-color-regular, #606266);
  overflow: hidden;
}

.monitor-placeholder .hint {
  font-size: 14px;
  color: var(--el-text-color-secondary, #909399);
  max-width: 620px;
  text-align: center;
  line-height: 1.8;
  margin: 8px 16px;
}

.integration-error-icon {
  color: var(--el-color-warning, #e6a23c);
  margin-bottom: 8px;
}

.integration-error-title {
  margin: 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary, #303133);
}

.integration-error-btn {
  margin-top: 16px;
}

.integration-error-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
}
</style>
