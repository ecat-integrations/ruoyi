<template>
  <div class="site-name" :class="{ 'is-editing': editing }">
    <el-input
      v-if="editing"
      ref="inputRef"
      v-model="draft"
      class="site-name-input"
      size="small"
      maxlength="30"
      :placeholder="placeholder"
      @keyup.enter="commit"
      @keyup.esc="cancel"
      @blur="commit"
    />
    <el-tooltip
      v-else
      v-model:visible="hintVisible"
      :content="displayTitle"
      effect="dark"
      placement="bottom"
      :enterable="false"
      :show-after="0"
      :hide-after="0"
    >
      <div
        class="site-name-display"
        @mouseenter="showHint"
        @click="showHint"
        @mouseleave="hideHint"
        @dblclick="startEdit"
      >
        <span class="site-name-mark" aria-hidden="true">
          <svg class="site-name-mark__body" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M10 18s6-5.1 6-10a6 6 0 1 0-12 0c0 4.9 6 10 6 10Z"
              stroke="currentColor"
              stroke-width="1.45"
              stroke-linejoin="round"
              stroke-linecap="round"
            />
            <path d="M6.8 7.6h6.4v4.8H6.8zM8.5 7.6V6.4h3v1.2M9.1 12.4v-2h1.8v2" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round" />
          </svg>
          <span class="site-name-mark__pulse" />
        </span>
        <span class="site-name-text" :class="{ 'is-placeholder': !isSiteNameSet }">{{ siteName }}</span>
      </div>
    </el-tooltip>
  </div>
</template>

<script setup>
import { useSiteName } from '@/utils/siteName'

const { siteName, isSiteNameSet, setSiteName, placeholder } = useSiteName()

const editing = ref(false)
const draft = ref('')
const inputRef = ref(null)
const hintVisible = ref(false)

/** 悬停或单击都提示双击可编辑。 */
const displayTitle = computed(() => (isSiteNameSet.value ? '双击修改站点名称' : '双击设置站点名称'))

function showHint() {
  if (!editing.value) {
    hintVisible.value = true
  }
}

function hideHint() {
  hintVisible.value = false
}

function startEdit() {
  hintVisible.value = false
  // 未设置时不预填占位提示词，否则用户得先删掉它才能输入
  draft.value = isSiteNameSet.value ? siteName.value : ''
  editing.value = true
  nextTick(() => {
    const input = inputRef.value
    if (input) {
      input.focus()
      input.select && input.select()
    }
  })
}

function commit() {
  if (!editing.value) {
    return
  }
  setSiteName(draft.value)
  editing.value = false
}

function cancel() {
  editing.value = false
}
</script>

<style lang='scss' scoped>
/* 独立定位，不复用 .right-menu-item，避免父级 display/padding 规则影响双击编辑 */
.site-name {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 2px;
  color: var(--navbar-text);
}

.site-name-display {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 230px;
  height: 40px;
  padding: 0 9px;
  border-radius: 12px;
  cursor: default;
  transition: background 0.15s;

  &:hover {
    background: var(--nav-hover, rgba(0, 0, 0, 0.06));

    .site-name-text {
      opacity: 1;
    }

    .site-name-mark {
      opacity: 1;
    }

    .site-name-mark__pulse {
      opacity: 0.9;
    }
  }
}

.site-name-mark {
  position: relative;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--nav-fg, #fff);
  opacity: 0.9;

  &__body {
    position: absolute;
    inset: 0;
    width: 21px;
    height: 21px;
    overflow: visible;
    color: currentColor;
  }

  /* 站点在线状态 */
  &__pulse {
    position: absolute;
    right: -1px;
    top: 1px;
    width: 6px;
    height: 6px;
    border: 1.5px solid var(--nav-control-bg, #2879d8);
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 1px rgba(34, 197, 94, 0.16);
    opacity: 0.8;
    animation: none;
  }
}

.site-name-text {
  display: inline-block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.5px;
  line-height: 1.2;
  opacity: 0.82;
  transition: opacity 0.25s ease;
}

/* 未设置态：把占位提示词渲染为"提示"而非"站点名"——降对比、减字重、斜体。
   选择器需带上 .site-name-display:hover 前缀：上面 &:hover 里 .site-name-text{opacity:1}
   特异度为 (0,3,0)，若只写 .site-name-text.is-placeholder (0,2,0) 会被盖过，
   导致一悬停提示态就消失、看起来像真已配置的名字。 */
.site-name-text.is-placeholder {
  font-weight: 500;
  font-style: italic;
  letter-spacing: 0.2px;
  opacity: 0.55;
}

.site-name-display:hover .site-name-text.is-placeholder {
  opacity: 0.8;
}

.site-name-input {
  width: 168px;

  :deep(.el-input__wrapper) {
    padding: 0 8px;
  }

  :deep(.el-input__inner) {
    font-size: 13px;
  }
}

</style>
