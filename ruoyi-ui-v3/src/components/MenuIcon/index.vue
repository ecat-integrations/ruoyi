<template>
  <span class="menu-icon" aria-hidden="true" v-html="markup"></span>
</template>

<script>
// 模块级计数：每个实例要有独立的渐变 id，否则同页多个图标会共用第一份渐变
let seed = 0
</script>

<script setup>
/**
 * 菜单立体图标。
 * 后端 meta.icon 仍是若依的 svg 名（如 airdevice），这里按名字映射到图标库；
 * 名字重名时（如 monitor 同时用于「数据查询」和「系统监控」）按标题兜底区分。
 * 图标库见 icons.js（纯数据，可给集成模块复用）。
 */
import { MENU_ICONS, ICON_ALIASES, TITLE_ALIASES } from './icons'

const props = defineProps({
  icon: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
  }
})

const uid = `mi${++seed}`

const def = computed(() => {
  const key = TITLE_ALIASES[props.title] || ICON_ALIASES[props.icon] || 'fallback'
  return MENU_ICONS[key] || MENU_ICONS.fallback
})

// SVG 整段走 HTML 解析（v-html 在 SVG 元素上不会生效），内部图形同样落在 SVG 命名空间
const markup = computed(() => {
  const { c1, c2, g } = def.value
  return `<svg viewBox="0 0 48 48">
    <defs>
      <linearGradient id="menu-icon-bg-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
      </linearGradient>
      <linearGradient id="menu-icon-gloss-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect class="menu-icon__plate" x="1" y="1" width="46" height="46" rx="14" fill="url(#menu-icon-bg-${uid})"/>
    <path class="menu-icon__gloss" d="M1 15C1 7.8 6.8 2 14 2H34C41.2 2 47 7.8 47 15V18C38 24 10 24 1 18Z" fill="url(#menu-icon-gloss-${uid})"/>
    <rect class="menu-icon__rim" x="1.75" y="1.75" width="44.5" height="44.5" rx="13" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>
    <g class="menu-icon__glyph">${g}</g>
  </svg>`
})
</script>

<style lang="scss" scoped>
.menu-icon {
  display: block;
  width: 100%;
  height: 100%;

  :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 3px 4px rgba(8, 20, 40, 0.28));
  }

  :deep(.menu-icon__glyph) {
    fill: none;
    stroke: #fff;
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}
</style>
