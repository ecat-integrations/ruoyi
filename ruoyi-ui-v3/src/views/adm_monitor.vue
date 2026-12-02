<template>
  <div class="adm-monitor-wrapper">
    <div class="monitor-header">
      <el-button
        type="primary"
        @click="handleReturnToList"
        class="back-btn"
      >
        <el-icon><Back /></el-icon>
        返回列表页
      </el-button>
      <h2 class="page-title">数采监控首页</h2>
      <el-button
        v-if="!unavailableReason"
        type="primary"
        plain
        class="reload-btn"
        @click="reloadFrame"
      >
        <el-icon style="margin-right: 4px;"><Refresh /></el-icon>
        刷新
      </el-button>
    </div>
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
        class="adm-frame"
        frameborder="0"
        @load="onIframeLoad"
      ></iframe>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Back, Refresh, WarningFilled } from '@element-plus/icons-vue'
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
  iframeKey.value++
}

/** 顶部「刷新」：仅重建 iframe，不影响不可用判定 */
function reloadFrame() {
  iframeKey.value++
}

/** 处理返回列表页 */
function handleReturnToList() {
  emit('return-to-list')
}

onMounted(() => {
  refreshAvailability()
})

onBeforeUnmount(() => {
  stopIframe404Check()
})
</script>

<style scoped>
.adm-monitor-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--el-bg-color-page, #f5f7fa);
  transition: background-color 0.3s ease;
  overflow: hidden;
}

.monitor-header {
  padding: 16px 20px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 16px;
  background-color: var(--el-bg-color, #fff);
  border-bottom: 1px solid var(--el-border-color-light, #ebeef5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.back-btn {
  flex-shrink: 0;
}

.reload-btn {
  flex-shrink: 0;
}

.page-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary, #303133);
  transition: color 0.3s ease;
}

.monitor-content {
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

@media (max-width: 768px) {
  .monitor-header {
    padding: 12px 16px;
  }

  .page-title {
    font-size: 16px;
  }
}
</style>
