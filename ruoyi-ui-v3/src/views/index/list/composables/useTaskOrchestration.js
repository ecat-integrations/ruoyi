/**
 * 任务编排组合式函数
 * 提供任务步骤管理、执行控制、任务保存/加载功能
 */

import { ref, watch } from 'vue'
import { deviceDebug } from '@/api/login'
import { ElMessage, ElMessageBox } from 'element-plus'
import { validateTaskSteps as validateSteps } from '../utils/validators'

/** 自动保留的最近编排数量 */
export const RECENT_TASK_LIMIT = 3
/** 最近编排本地存储键 */
const RECENT_TASK_STORAGE_KEY = 'deviceRecentTasks'

// ==================== 版本管理 ====================
/**
 * 当前任务数据格式版本
 * 格式：主版本号.次版本号 (如: 1.0, 1.1, 2.0)
 * 主版本号变更：不兼容的格式变更
 * 次版本号变更：向后兼容的格式变更
 */
export const TASK_DATA_VERSION = '1.0'

/**
 * 兼容的最低版本号
 * 低于此版本的数据将无法导入
 */
export const MIN_COMPATIBLE_VERSION = '1.0'

export function useTaskOrchestration(props) {
  // ==================== 状态定义 ====================
  const taskSteps = ref([])           // 当前编辑的任务步骤
  const isTaskRunning = ref(false)    // 任务是否正在执行
  const currentExecStep = ref(-1)     // 当前执行的步骤索引
  const executionLogs = ref([])       // 执行日志列表
  const taskTimer = ref(null)         // 任务定时器

  // 任务管理相关状态
  const savedTasks = ref([])          // 已保存的任务列表
  const currentEditingTaskId = ref(null)  // 当前编辑的已保存任务ID（null=未关联已保存任务）
  const recentTasks = ref([])         // 最近编排草稿（自动滚动保留最近 3 个）
  const currentRecentId = ref(null)   // 当前编辑的最近编排ID
  let lastAutoSnapshot = '[]'         // 上次自动保存的步骤快照，避免加载/恢复时误建草稿
  let recentSaveTimer = null

  // ==================== 辅助函数 ====================
  /**
   * 生成唯一ID
   */
  const generateUniqueId = () => Date.now() + Math.floor(Math.random() * 1000)

  /**
   * 添加执行日志
   */
  const addExecutionLog = (content, type = 'info') => {
    const time = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
    executionLogs.value.push({ time, content, type })

    // 自动滚动到最新日志
    setTimeout(() => {
      const logContainer = document.querySelector('.log-content')
      if (logContainer) logContainer.scrollTop = logContainer.scrollHeight
    }, 0)
  }

  // ==================== 任务步骤操作 ====================
  /**
   * 添加步骤
   * @param {'device'|'delay'} type - 步骤类型
   * @param {number|null} insertIndex - 插入位置（0 起）；null/越界时追加到末尾
   */
  const addStep = (type, insertIndex = null) => {
    const newStep = {
      id: generateUniqueId(),
      type,
      deviceId: '',
      attributeId: '',
      targetValue: '',
      delayTime: 2
    }
    const typeLabel = type === 'device' ? '设备操作' : '延迟等待'
    if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= taskSteps.value.length) {
      taskSteps.value.splice(insertIndex, 0, newStep)
      addExecutionLog(
        insertIndex === 0 ? `在最前面添加${typeLabel}步骤` : `在第${insertIndex}步后添加${typeLabel}步骤`,
        'info'
      )
    } else {
      taskSteps.value.push(newStep)
      addExecutionLog(`添加${typeLabel}步骤`, 'info')
    }
  }

  /**
   * 删除步骤
   */
  const deleteStep = (index) => {
    const step = taskSteps.value[index]
    taskSteps.value.splice(index, 1)
    addExecutionLog(`删除第${index + 1}步：${step.type === 'device' ? '设备操作' : '延迟等待'}`, 'info')

    if (isTaskRunning.value && currentExecStep.value === index) {
      stopTaskExecution()
    }
  }

  /**
   * 移动步骤
   */
  const moveStep = (index, direction) => {
    if (direction === 'up' && index > 0) {
      [taskSteps.value[index], taskSteps.value[index - 1]] =
        [taskSteps.value[index - 1], taskSteps.value[index]]
      addExecutionLog(`步骤${index + 1}上移至位置${index}`, 'info')
    } else if (direction === 'down' && index < taskSteps.value.length - 1) {
      [taskSteps.value[index], taskSteps.value[index + 1]] =
        [taskSteps.value[index + 1], taskSteps.value[index]]
      addExecutionLog(`步骤${index + 1}下移至位置${index + 2}`, 'info')
    }
  }

  /**
   * 处理步骤类型变更
   */
  const handleStepTypeChange = (step) => {
    if (step.type === 'device') {
      step.delayTime = 2
    } else {
      step.deviceId = ''
      step.attributeId = ''
      step.targetValue = ''
    }
  }

  /**
   * 处理设备选择变更
   */
  const handleDeviceChange = (step) => {
    step.attributeId = ''
    step.targetValue = ''
  }

  // ==================== 任务管理功能 ====================
  /**
   * 加载已保存任务列表
   */
  const loadSavedTasks = () => {
    const tasks = JSON.parse(localStorage.getItem('deviceTasks') || '[]')
    savedTasks.value = tasks
  }

  /**
   * 加载最近编排草稿列表
   */
  const loadRecentTasks = () => {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_TASK_STORAGE_KEY) || '[]')
      recentTasks.value = Array.isArray(list)
        ? list.filter(t => t && t.id && Array.isArray(t.steps)).slice(0, RECENT_TASK_LIMIT)
        : []
    } catch {
      recentTasks.value = []
    }
  }

  /**
   * 持久化最近编排草稿到 localStorage
   */
  const persistRecentTasks = () => {
    localStorage.setItem(RECENT_TASK_STORAGE_KEY, JSON.stringify(recentTasks.value))
  }

  /**
   * 生成随机默认任务名称（避免与已有名称重复）
   */
  const generateRandomTaskName = () => {
    const usedNames = new Set([
      ...savedTasks.value.map(t => t.name),
      ...recentTasks.value.map(t => t.name)
    ])
    let name
    do {
      const code = Math.random().toString(36).slice(2, 8).toUpperCase()
      name = `任务-${code}`
    } while (usedNames.has(name))
    return name
  }

  /**
   * 保存对话框的建议名称：当前草稿用其随机名，否则生成新的随机名
   */
  const getSuggestedTaskName = () => {
    const active = recentTasks.value.find(t => t.id === currentRecentId.value)
    return active ? active.name : generateRandomTaskName()
  }

  // 初始化：加载已保存任务与最近编排
  loadSavedTasks()
  loadRecentTasks()

  /**
   * 自动保存当前编辑步骤到最近编排草稿（滚动保留最近 3 个）
   */
  const autoSaveRecentDraft = () => {
    const steps = taskSteps.value
    const snapshot = JSON.stringify(steps)
    if (snapshot === lastAutoSnapshot) return
    lastAutoSnapshot = snapshot

    // 空步骤不写入草稿，保留已有最近编排
    if (!Array.isArray(steps) || steps.length === 0) {
      currentRecentId.value = null
      return
    }

    const now = new Date().toISOString()
    const clonedSteps = JSON.parse(snapshot)
    const active = recentTasks.value.find(t => t.id === currentRecentId.value)

    if (active) {
      active.steps = clonedSteps
      active.updateTime = now
      recentTasks.value = [
        active,
        ...recentTasks.value.filter(t => t.id !== active.id)
      ].slice(0, RECENT_TASK_LIMIT)
    } else {
      const newRecent = {
        id: `recent_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: generateRandomTaskName(),
        createTime: now,
        updateTime: now,
        steps: clonedSteps
      }
      recentTasks.value = [newRecent, ...recentTasks.value].slice(0, RECENT_TASK_LIMIT)
      currentRecentId.value = newRecent.id
    }

    persistRecentTasks()
  }

  // 步骤变化自动写入最近编排（防抖）
  watch(taskSteps, () => {
    if (recentSaveTimer) clearTimeout(recentSaveTimer)
    recentSaveTimer = setTimeout(() => {
      recentSaveTimer = null
      autoSaveRecentDraft()
    }, 250)
  }, { deep: true })

  /**
   * 恢复指定最近编排到编辑器
   * @param {string} recentId
   */
  const loadRecentTask = (recentId) => {
    const task = recentTasks.value.find(t => t.id === recentId)
    if (!task) {
      ElMessage.error('最近编排不存在')
      return
    }

    flushPendingRecentSave()
    const steps = JSON.parse(JSON.stringify(task.steps))
    taskSteps.value = steps
    lastAutoSnapshot = JSON.stringify(steps)
    currentEditingTaskId.value = null
    currentRecentId.value = task.id
    task.updateTime = new Date().toISOString()
    recentTasks.value = [
      task,
      ...recentTasks.value.filter(t => t.id !== task.id)
    ].slice(0, RECENT_TASK_LIMIT)
    persistRecentTasks()

    addExecutionLog(`恢复最近编排：${task.name}`, 'info')
  }

  /**
   * 保存为新任务
   * @param {string} taskName - 任务名称
   * @returns {boolean} 保存是否成功
   */
  const saveAsNewTask = (taskName) => {
    if (!validateTaskSteps()) return false

    // 检查任务名称唯一性
    const nameExists = savedTasks.value.some(t => t.name === taskName)
    if (nameExists) {
      ElMessage.error(`任务名称 "${taskName}" 已存在，请使用其他名称`)
      return false
    }

    const now = new Date().toISOString()
    const taskData = {
      version: TASK_DATA_VERSION,  // 添加数据版本
      id: `${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: taskName,
      createTime: now,
      updateTime: now,
      steps: JSON.parse(JSON.stringify(taskSteps.value))
    }

    savedTasks.value.push(taskData)
    persistTasks()

    // 保存后该草稿转为已保存任务，不再占用最近编排名额
    if (recentSaveTimer) {
      clearTimeout(recentSaveTimer)
      recentSaveTimer = null
    }
    lastAutoSnapshot = JSON.stringify(taskSteps.value)
    if (currentRecentId.value) {
      recentTasks.value = recentTasks.value.filter(t => t.id !== currentRecentId.value)
      currentRecentId.value = null
      persistRecentTasks()
    }
    currentEditingTaskId.value = taskData.id

    addExecutionLog(`新任务保存成功：${taskName}`, 'success')
    ElMessage.success('任务已保存')
    return true
  }

  /**
   * 更新当前任务（调用方负责确认）
   * @returns {boolean} 更新是否成功
   */
  const updateCurrentTask = () => {
    if (!validateTaskSteps()) return false

    const task = savedTasks.value.find(t => t.id === currentEditingTaskId.value)
    if (!task) {
      ElMessage.error('当前任务不存在')
      return false
    }

    task.steps = JSON.parse(JSON.stringify(taskSteps.value))
    task.updateTime = new Date().toISOString()
    persistTasks()

    // 已更新到已保存任务，清理对应的自动草稿
    if (recentSaveTimer) {
      clearTimeout(recentSaveTimer)
      recentSaveTimer = null
    }
    lastAutoSnapshot = JSON.stringify(taskSteps.value)
    if (currentRecentId.value) {
      recentTasks.value = recentTasks.value.filter(t => t.id !== currentRecentId.value)
      currentRecentId.value = null
      persistRecentTasks()
    }

    addExecutionLog(`任务更新成功：${task.name}`, 'success')
    ElMessage.success('任务已更新')
    return true
  }

  /**
   * 立即落盘挂起的自动保存（切换/清空前防止丢失最后编辑）
   */
  const flushPendingRecentSave = () => {
    if (recentSaveTimer) {
      clearTimeout(recentSaveTimer)
      recentSaveTimer = null
    }
    autoSaveRecentDraft()
  }

  /**
   * 加载指定任务
   * @param {string} taskId - 任务ID
   */
  const loadTask = (taskId) => {
    const task = savedTasks.value.find(t => t.id === taskId)
    if (!task) {
      ElMessage.error('任务不存在')
      return
    }

    flushPendingRecentSave()
    taskSteps.value = JSON.parse(JSON.stringify(task.steps))
    lastAutoSnapshot = JSON.stringify(taskSteps.value)
    currentRecentId.value = null
    currentEditingTaskId.value = taskId
    addExecutionLog(`加载任务：${task.name}`, 'info')
  }

  /**
   * 删除任务
   * @param {string} taskId - 任务ID
   */
  const deleteTask = async (taskId) => {
    const task = savedTasks.value.find(t => t.id === taskId)
    if (!task) return

    try {
      await ElMessageBox.confirm(
        `确定要删除任务 "${task.name}" 吗？`,
        '确认删除',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )

      savedTasks.value = savedTasks.value.filter(t => t.id !== taskId)
      persistTasks()

      // 如果删除的是当前编辑的任务，重置状态
      if (currentEditingTaskId.value === taskId) {
        currentEditingTaskId.value = null
        taskSteps.value = []
        lastAutoSnapshot = '[]'
      }

      addExecutionLog(`任务已删除：${task.name}`, 'info')
      ElMessage.success('任务已删除')
    } catch {
      // 用户取消
    }
  }

  /**
   * 持久化任务列表到 localStorage
   */
  const persistTasks = () => {
    localStorage.setItem('deviceTasks', JSON.stringify(savedTasks.value))
  }

  /**
   * 比较版本号
   * @param {string} version1 - 版本1
   * @param {string} version2 - 版本2
   * @returns {number} 1: version1 > version2, -1: version1 < version2, 0: 相等
   */
  const compareVersions = (version1, version2) => {
    const v1Parts = version1.split('.').map(Number)
    const v2Parts = version2.split('.').map(Number)

    for (let i = 0; i < Math.max(v1Parts.length, v2Parts.length); i++) {
      const v1Part = v1Parts[i] || 0
      const v2Part = v2Parts[i] || 0

      if (v1Part > v2Part) return 1
      if (v1Part < v2Part) return -1
    }

    return 0
  }

  /**
   * 校验任务数据版本
   * @param {Object} task - 任务对象
   * @returns {boolean} 版本是否兼容
   */
  const validateTaskVersion = (task) => {
    const taskVersion = task.version || '1.0'  // 默认版本为1.0（兼容无版本字段的老数据）

    // 检查版本是否低于最低兼容版本
    if (compareVersions(taskVersion, MIN_COMPATIBLE_VERSION) < 0) {
      ElMessage.warning(
        `任务 "${task.name}" 的数据版本 (${taskVersion}) 过低，` +
        `当前系统要求最低版本为 ${MIN_COMPATIBLE_VERSION}，已跳过该任务`
      )
      return false
    }

    // 如果版本高于当前版本，给出警告但允许导入（向后兼容假设）
    if (compareVersions(taskVersion, TASK_DATA_VERSION) > 0) {
      addExecutionLog(
        `任务 "${task.name}" 的数据版本 (${taskVersion}) 高于当前版本 (${TASK_DATA_VERSION})，` +
        `可能存在兼容性问题`,
        'warning'
      )
    }

    return true
  }

  /**
   * 导入任务列表
   * @param {Array} importedTasks - 要导入的任务列表
   * @param {string} conflictMode - 冲突处理模式: 'overwrite' | 'skip' | 'cancel'
   * @returns {boolean} 导入是否成功
   */
  const importTasks = (importedTasks, conflictMode = 'skip') => {
    if (!importedTasks || importedTasks.length === 0) {
      ElMessage.warning('没有可导入的任务')
      return false
    }

    // 创建本地任务名称映射，用于快速查找
    const localTaskMap = new Map(savedTasks.value.map(t => [t.name, t]))

    let addedCount = 0
    let updatedCount = 0
    let skippedCount = 0
    let versionIncompatibleCount = 0

    for (const importedTask of importedTasks) {
      // 校验版本
      if (!validateTaskVersion(importedTask)) {
        versionIncompatibleCount++
        continue
      }

      const existingTask = localTaskMap.get(importedTask.name)

      if (existingTask) {
        // 任务名称冲突
        if (conflictMode === 'overwrite') {
          // 覆盖模式：更新现有任务，保留原版本号或使用导入的版本号
          existingTask.steps = importedTask.steps
          existingTask.updateTime = new Date().toISOString()
          // 如果导入的任务有版本号，更新版本
          if (importedTask.version) {
            existingTask.version = importedTask.version
          }
          updatedCount++
        } else if (conflictMode === 'skip') {
          // 跳过模式：不导入重名任务
          skippedCount++
        }
        // cancel 模式在调用前处理，这里不处理
      } else {
        // 没有冲突，添加新任务
        const newTask = {
          version: importedTask.version || TASK_DATA_VERSION,  // 使用导入的版本或当前版本
          id: importedTask.id,
          name: importedTask.name,
          createTime: importedTask.createTime,
          updateTime: importedTask.updateTime,
          steps: importedTask.steps
        }
        savedTasks.value.push(newTask)
        localTaskMap.set(newTask.name, newTask)
        addedCount++
      }
    }

    persistTasks()

    // 生成导入结果日志
    const resultParts = []
    if (addedCount > 0) resultParts.push(`新增 ${addedCount} 个`)
    if (updatedCount > 0) resultParts.push(`更新 ${updatedCount} 个`)
    if (skippedCount > 0) resultParts.push(`跳过 ${skippedCount} 个`)
    if (versionIncompatibleCount > 0) resultParts.push(`${versionIncompatibleCount} 个版本不兼容`)

    if (resultParts.length > 0) {
      addExecutionLog(`导入任务完成：${resultParts.join('、')}`, 'success')
      ElMessage.success(`导入成功：${resultParts.join('、')}任务`)
    }

    return true
  }

  // ==================== 任务验证 ====================
  /**
   * 验证任务步骤合法性
   */
  const validateTaskSteps = () => {
    return validateSteps(taskSteps.value, addExecutionLog)
  }

  // ==================== 任务执行 ====================
  /**
   * 解析设备控制接口返回的实际执行结果
   * confirmed: 设备已确认执行；pending: 已下发但超时未确认（命令仍在执行）；failed: 明确失败
   */
  const resolveDeviceOutcome = (result) => {
    if (result?.outcome === 'confirmed' || result?.outcome === 'pending' || result?.outcome === 'failed') {
      return result.outcome
    }
    // 兼容旧后端（无 outcome 字段）：仅 code=200 且 msg=设备控制成功 视为成功
    if (result?.code === 200 && result?.msg === '设备控制成功') {
      return 'confirmed'
    }
    return 'failed'
  }

  /**
   * 设备控制API：等待设备实际确认结果并写入执行日志
   */
  const controlDeviceApi = async (deviceId, attributeId, targetValue) => {
    const debugData = {
      deviceId: deviceId,
      attrId: attributeId,
      value: targetValue
    }
    const result = await deviceDebug(debugData)
    const outcome = resolveDeviceOutcome(result)
    const detail = result?.detail || result?.msg || ''
    const elapsedMs = Number.isFinite(result?.elapsedMs) ? result.elapsedMs : null
    const currentValue = result?.currentValue
    const elapsedText = elapsedMs != null ? `，耗时 ${elapsedMs}ms` : ''
    const currentText = currentValue != null && currentValue !== '' ? `，当前值：${currentValue}` : ''

    if (outcome === 'confirmed') {
      addExecutionLog(`设备响应：已确认执行（下发值：${targetValue}${currentText}${elapsedText}）`, 'success')
      return { success: true, pending: false, message: detail || '设备已确认执行' }
    }
    if (outcome === 'pending') {
      addExecutionLog(`设备响应：指令已下发，设备未确认（${detail || '等待设备响应超时'}${elapsedText}）`, 'warning')
      return { success: true, pending: true, message: detail || '指令已下发，设备未确认' }
    }
    addExecutionLog(`设备响应：控制失败（${detail || result?.msg || '未知原因'}${elapsedText}）`, 'error')
    return { success: false, pending: false, message: detail || result?.msg || '设备控制失败' }
  }

  /**
   * 执行单个步骤
   */
  const executeSingleStep = async (step, index) => {
    currentExecStep.value = index
    addExecutionLog(`开始执行步骤${index + 1}：${step.type === 'device' ? '设备操作' : '延迟等待'}`, 'info')

    try {
      if (step.type === 'device') {
        const device = props.deviceData.find(d => d.deviceId === step.deviceId)
        const attr = device?.deviceAttrs.find(a => a.attributeID === step.attributeId)
        const deviceName = device?.deviceName || '未知设备'
        const attrName = attr?.displayName || '未知属性'
        const deviceTypeLabel = device?.deviceType === 'logical' ? '逻辑设备' : '物理设备'

        addExecutionLog(`设备操作：${deviceName}（${deviceTypeLabel}） - ${attrName} -> ${step.targetValue}`, 'info')

        const result = await controlDeviceApi(step.deviceId, step.attributeId, step.targetValue)

        if (result.success && result.pending) {
          addExecutionLog(`步骤${index + 1}已下发（设备未确认）：${result.message}`, 'warning')
        } else if (result.success) {
          addExecutionLog(`步骤${index + 1}执行成功：${result.message}`, 'success')
        } else {
          addExecutionLog(`步骤${index + 1}执行失败：${result.message}`, 'error')
          throw new Error(result.message)
        }
      } else {
        addExecutionLog(`开始延迟${step.delayTime}秒`, 'info')
        await new Promise(resolve => {
          taskTimer.value = setTimeout(resolve, step.delayTime * 1000)
        })
        addExecutionLog(`步骤${index + 1}延迟结束`, 'success')
      }

      if (index < taskSteps.value.length - 1) {
        taskTimer.value = setTimeout(() => {
          executeSingleStep(taskSteps.value[index + 1], index + 1)
        }, 100)
      } else {
        addExecutionLog('所有任务步骤执行完成', 'success')
        stopTaskExecution()
      }
    } catch (error) {
      addExecutionLog(`任务中断：${error.message}`, 'error')
      stopTaskExecution()
    }
  }

  /**
   * 开始任务执行
   */
  const startTaskExecution = () => {
    if (!validateTaskSteps()) return

    isTaskRunning.value = true
    currentExecStep.value = -1
    executionLogs.value = []
    addExecutionLog('任务开始执行', 'info')
    executeSingleStep(taskSteps.value[0], 0)
  }

  /**
   * 停止任务执行
   */
  const stopTaskExecution = () => {
    if (taskTimer.value) {
      clearTimeout(taskTimer.value)
      taskTimer.value = null
    }
    isTaskRunning.value = false
    addExecutionLog(`任务已停止，执行至步骤${currentExecStep.value + 1}`, 'info')
    currentExecStep.value = -1
  }

  /**
   * 切换任务执行状态
   */
  const toggleTaskExecution = () => {
    isTaskRunning.value ? stopTaskExecution() : startTaskExecution()
  }

  // ==================== 清空操作 ====================
  /**
   * 清空任务步骤（调用方负责确认）
   */
  const clearTask = () => {
    if (taskSteps.value.length === 0) return

    flushPendingRecentSave()
    taskSteps.value = []
    lastAutoSnapshot = '[]'
    currentEditingTaskId.value = null
    currentRecentId.value = null
    addExecutionLog('所有任务步骤已清空', 'info')
  }

  // ==================== 返回公共接口 ====================
  return {
    // 状态
    taskSteps,
    isTaskRunning,
    currentExecStep,
    executionLogs,
    savedTasks,
    currentEditingTaskId,
    recentTasks,
    currentRecentId,

    // 步骤操作
    addStep,
    deleteStep,
    moveStep,
    handleStepTypeChange,
    handleDeviceChange,

    // 任务管理
    loadSavedTasks,
    saveAsNewTask,
    updateCurrentTask,
    loadTask,
    loadRecentTask,
    deleteTask,
    importTasks,
    generateRandomTaskName,
    getSuggestedTaskName,

    // 任务执行
    validateTaskSteps,
    toggleTaskExecution,

    // 清空操作
    clearTask
  }
}
