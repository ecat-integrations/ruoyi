<template>
  <span class="menu-icon" aria-hidden="true" v-html="markup"></span>
</template>

<script>
</script>

<script setup>
/**
 * 菜单立体图标。
 * 后端 meta.icon 仍是若依的 svg 名（如 airdevice），这里按名字映射到图标库；
 * 名字重名时（如 monitor 同时用于「数据查询」和「系统监控」）按标题兜底区分。
 * 图标库见 icons.js（纯数据，可给集成模块复用）。
 */
import { MENU_ICONS, ICON_ALIASES, ICON_TONES, TITLE_ALIASES } from './icons'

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

const def = computed(() => {
  const key = TITLE_ALIASES[props.title] || ICON_ALIASES[props.icon] || 'fallback'
  return { ...(MENU_ICONS[key] || MENU_ICONS.fallback), key, tone: ICON_TONES[key] || 'teal' }
})

// SVG 片段使用统一的空气站房图标画布和结构色，不再为每个图标生成渐变底板。
const markup = computed(() => {
  return `<svg viewBox="0 0 48 48" focusable="false"><g class="menu-icon__glyph menu-icon__glyph--${def.value.tone}">${def.value.g}</g></svg>`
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
    overflow: visible;
  }

  :deep(.menu-icon__glyph) {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  :deep(.menu-icon__glyph .mi-shadow) {
    fill: var(--air-icon-shadow, #c5d9d4);
    stroke: none;
  }

  :deep(.menu-icon__glyph .mi-body) {
    fill: var(--air-icon-body, #dcefe9);
    stroke: var(--air-icon-line, #287c72);
    stroke-width: 1.5;
  }

  :deep(.menu-icon__glyph .mi-cut) {
    fill: var(--air-icon-cut, #f8fffc);
    stroke: var(--air-icon-line, #287c72);
    stroke-width: 1.4;
  }

  :deep(.menu-icon__glyph .mi-highlight) {
    fill: var(--air-icon-highlight, #f8fffd);
    stroke: none;
  }

  :deep(.menu-icon__glyph .mi-accent) {
    fill: var(--air-icon-accent, #2eb7a0);
    stroke: none;
  }

  :deep(.menu-icon__glyph .mi-line) {
    fill: none;
    stroke: var(--air-icon-line, #287c72);
    stroke-width: 2.4;
  }

  :deep(.menu-icon__glyph--teal) { --air-icon-body: #ccefe4; --air-icon-cut: #f4fff9; --air-icon-line: #087f75; --air-icon-accent: #21b58f; --air-icon-shadow: #a9d8cb; }
  :deep(.menu-icon__glyph--blue) { --air-icon-body: #cde7ff; --air-icon-cut: #f4faff; --air-icon-line: #1768a8; --air-icon-accent: #f3a93b; --air-icon-shadow: #a9cdec; }
  :deep(.menu-icon__glyph--cyan) { --air-icon-body: #c5f1f0; --air-icon-cut: #f3ffff; --air-icon-line: #087d89; --air-icon-accent: #23a9c0; --air-icon-shadow: #a1d8dc; }
  :deep(.menu-icon__glyph--violet) { --air-icon-body: #e4d8ff; --air-icon-cut: #fbf8ff; --air-icon-line: #6846a6; --air-icon-accent: #a878e5; --air-icon-shadow: #c7b6e8; }
  :deep(.menu-icon__glyph--orange) { --air-icon-body: #ffe0bd; --air-icon-cut: #fff9ef; --air-icon-line: #ad5b1b; --air-icon-accent: #ef9635; --air-icon-shadow: #edc394; }
  :deep(.menu-icon__glyph--amber) { --air-icon-body: #ffefb2; --air-icon-cut: #fffdf0; --air-icon-line: #967019; --air-icon-accent: #e7a621; --air-icon-shadow: #e8d38d; }
  :deep(.menu-icon__glyph--green) { --air-icon-body: #d5f2c8; --air-icon-cut: #f8fff3; --air-icon-line: #4c852b; --air-icon-accent: #77bd43; --air-icon-shadow: #b3d7a2; }
  :deep(.menu-icon__glyph--red) { --air-icon-body: #ffd6d2; --air-icon-cut: #fff7f5; --air-icon-line: #a7423f; --air-icon-accent: #ed6559; --air-icon-shadow: #e8b4ae; }
  :deep(.menu-icon__glyph--coral) { --air-icon-body: #ffddd0; --air-icon-cut: #fff8f4; --air-icon-line: #a95048; --air-icon-accent: #f08468; --air-icon-shadow: #ecc0b0; }
  :deep(.menu-icon__glyph--slate) { --air-icon-body: #dce5e9; --air-icon-cut: #f8fbfc; --air-icon-line: #526b77; --air-icon-accent: #6e9aa3; --air-icon-shadow: #bdcbd0; }

}
</style>
