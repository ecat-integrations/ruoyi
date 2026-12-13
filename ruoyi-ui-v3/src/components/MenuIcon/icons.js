/**
 * 菜单图标库（纯数据、无依赖，可直接复制给集成模块复用，保证各集成图标风格一致）。
 *
 * 统一规范：
 * - 画布 48×48，底板 x/y=1、宽高 46、圆角 14；符号画在 12~36 的中心区域
 * - 符号统一用白色线性描边（stroke-width 2.6、圆头圆角），由 MenuIcon 统一着色
 * - 每个图标一组渐变色（亮→暗），同色系尽量不重复，便于快速区分模块
 *
 * 新增图标：在 MENU_ICONS 里补一条 { c1, c2, g }，再到 ICON_ALIASES 里登记若依 svg 名。
 * g 是 SVG 片段，坐标基于 48×48 画布。
 */

export const MENU_ICONS = {
  fallback: { c1: '#cbd5e1', c2: '#64748b', g: '<rect x="13" y="13" width="9" height="9" rx="2.5"/><rect x="26" y="13" width="9" height="9" rx="2.5"/><rect x="13" y="26" width="9" height="9" rx="2.5"/><rect x="26" y="26" width="9" height="9" rx="2.5"/>' },

  // ---------- 一级：业务模块 ----------
  dashboard: { c1: '#93c5fd', c2: '#2563eb', g: '<path d="M12 31a12 12 0 0 1 24 0"/><path d="M24 31l6.5-8.5"/><path d="M10 35.5h28"/>' },
  airdevice: { c1: '#58a0ff', c2: '#1557c0', g: '<rect x="13" y="20" width="22" height="15" rx="3.5"/><circle cx="24" cy="27.5" r="4"/><path d="M18 15.5c1.8-1.6 3.8-2.4 6-2.4s4.2.8 6 2.4"/><path d="M20.5 18.4c1-.8 2.2-1.2 3.5-1.2s2.5.4 3.5 1.2"/>' },
  airstation: { c1: '#2fd3bd', c2: '#0a7f76', g: '<path d="M11 26l13-11.5L37 26"/><path d="M14.5 24.5v11h19v-11"/><rect x="21" y="27" width="6" height="8.5" rx="1"/>' },
  alarm: { c1: '#ff7a6b', c2: '#d92b2b', g: '<path d="M24 12.5c-5.5 0-9 4-9 9.5v5.2L11.8 31h24.4L33 27.2V22c0-5.5-3.5-9.5-9-9.5z"/><path d="M21 35.5a3.2 3.2 0 0 0 6 0"/><path d="M24 9.5v3"/>' },
  compare: { c1: '#b57bff', c2: '#6d28d9', g: '<path d="M12 35.5h24"/><rect x="14" y="25" width="5.5" height="8" rx="1.5"/><rect x="21.2" y="17" width="5.5" height="16" rx="1.5"/><rect x="28.5" y="21.5" width="5.5" height="11.5" rx="1.5"/>' },
  query: { c1: '#38bdf8', c2: '#0369a1', g: '<circle cx="22" cy="22" r="9.5"/><path d="M29 29l8 8"/><path d="M17.5 25.5v-4M22 25.5v-8M26.5 25.5v-6"/>' },
  device: { c1: '#fbbf24', c2: '#c26a00', g: '<rect x="15" y="15" width="18" height="18" rx="4"/><rect x="20.5" y="20.5" width="7" height="7" rx="1.5"/><path d="M20 11v4M28 11v4M20 33v4M28 33v4M11 20h4M11 28h4M33 20h4M33 28h4"/>' },
  diagram: { c1: '#f472b6', c2: '#be185d', g: '<circle cx="24" cy="14" r="3.6"/><circle cx="13.5" cy="32" r="3.6"/><circle cx="34.5" cy="32" r="3.6"/><path d="M22.2 17.2l-7 11.6M25.8 17.2l7 11.6M17.2 32h13.6"/>' },
  maintain: { c1: '#4ade80', c2: '#15803d', g: '<rect x="12" y="15" width="24" height="20" rx="3.5"/><path d="M12 21.5h24M18 11.5v5M30 11.5v5"/><path d="M18.5 29l3.6 3.6 6.8-7.4"/>' },
  material: { c1: '#94a3b8', c2: '#334155', g: '<path d="M24 11.5l13 6.2v12.6l-13 6.2-13-6.2V17.7z"/><path d="M11 17.7l13 6.3 13-6.3M24 24v12.5"/>' },
  patrol: { c1: '#22d3ee', c2: '#0e7490', g: '<path d="M9.5 24c4-7.5 9-10.5 14.5-10.5S34.5 16.5 38.5 24c-4 7.5-9 10.5-14.5 10.5S13.5 31.5 9.5 24z"/><circle cx="24" cy="24" r="4.6"/>' },
  push: { c1: '#fb923c', c2: '#c2410c', g: '<path d="M37 12L11 22l8 4 4 8z"/><path d="M19 26l18-14"/>' },
  qc: { c1: '#818cf8', c2: '#4338ca', g: '<path d="M24 11.5l12 4.2v8.6c0 7-5.5 11.4-12 12.8-6.5-1.4-12-5.8-12-12.8v-8.6z"/><path d="M18.5 24.5l4 4 7-8"/>' },
  access: { c1: '#38bdf8', c2: '#0284c7', g: '<rect x="11" y="16" width="26" height="17" rx="3.5"/><circle cx="19" cy="24.5" r="3.2"/><path d="M26 22h7M26 27h5"/>' },
  protocol: { c1: '#6b7c93', c2: '#1e293b', g: '<path d="M18 16l-7 8 7 8M30 16l7 8-7 8M26.5 13.5l-5 21"/>' },
  system: { c1: '#7c8ba1', c2: '#334155', g: '<circle cx="24" cy="24" r="8.5"/><circle cx="24" cy="24" r="3.6"/><path d="M24 15.5V11M24 32.5V37M15.5 24H11M32.5 24H37M18 18l-3-3M30 30l3 3M30 18l3-3M18 30l-3 3"/>' },
  sysmonitor: { c1: '#38bdf8', c2: '#075985', g: '<rect x="11" y="13.5" width="26" height="18" rx="3.5"/><path d="M15.5 22.5h4l2-4.5 3.5 9 2.5-4.5h5"/><path d="M19 36h10M24 31.5V36"/>' },
  tool: { c1: '#fb923c', c2: '#9a3412', g: '<rect x="11.5" y="19" width="25" height="16" rx="3.5"/><path d="M18 19v-3.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2V19"/><path d="M11.5 26h25"/>' },

  // ---------- 二级：功能页面 ----------
  logininfor: { c1: '#60a5fa', c2: '#1d4ed8', g: '<path d="M23 13h12v22H23"/><path d="M11 24h15"/><path d="M19.5 18.5L26 24l-6.5 5.5"/>' },
  tree: { c1: '#34d399', c2: '#047857', g: '<rect x="19" y="11" width="10" height="7" rx="1.5"/><rect x="11" y="30" width="9" height="7" rx="1.5"/><rect x="28" y="30" width="9" height="7" rx="1.5"/><path d="M24 18v6M24 24H15.5v6M24 24h8.5v6"/>' },
  edit: { c1: '#fbbf24', c2: '#b45309', g: '<path d="M30.5 12.5l5 5L20 33l-6.5 1.5L15 28z"/><path d="M27.5 15.5l5 5"/>' },
  sliders: { c1: '#a78bfa', c2: '#6d28d9', g: '<path d="M12 16h9M29 16h7M12 24h5M25 24h11M12 32h11M31 32h5"/><circle cx="25" cy="16" r="2.6"/><circle cx="21" cy="24" r="2.6"/><circle cx="27" cy="32" r="2.6"/>' },
  message: { c1: '#f87171', c2: '#b91c1c', g: '<path d="M13 13h22a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H24l-7 5.5V29h-4a2 2 0 0 1-2-2V15a2 2 0 0 1 2-2z"/>' },
  log: { c1: '#94a3b8', c2: '#475569', g: '<rect x="14" y="11" width="20" height="26" rx="2.5"/><path d="M19 19h10M19 24h10M19 29h6"/>' },
  switch: { c1: '#2dd4bf', c2: '#0f766e', g: '<rect x="11" y="17" width="26" height="14" rx="7"/><circle cx="30" cy="24" r="3.5"/>' },
  list: { c1: '#7dd3fc', c2: '#0369a1', g: '<path d="M19 15h15M19 24h15M19 33h15"/><circle cx="13.5" cy="15" r="1.6"/><circle cx="13.5" cy="24" r="1.6"/><circle cx="13.5" cy="33" r="1.6"/>' },
  search: { c1: '#67e8f9', c2: '#0e7490', g: '<circle cx="22" cy="22" r="9"/><path d="M28.5 28.5L36 36"/>' },
  druid: { c1: '#f0abfc', c2: '#a21caf', g: '<ellipse cx="24" cy="15" rx="10" ry="4"/><path d="M14 15v18c0 2.2 4.5 4 10 4s10-1.8 10-4V15"/><path d="M14 24c0 2.2 4.5 4 10 4s10-1.8 10-4"/>' },
  user: { c1: '#fda4af', c2: '#be123c', g: '<circle cx="24" cy="17.5" r="5.5"/><path d="M13 35c1.5-7 5.5-10 11-10s9.5 3 11 10"/>' },
  peoples: { c1: '#fdba74', c2: '#c2410c', g: '<circle cx="19" cy="17" r="4.5"/><path d="M10 34c1.2-6 4.5-9 9-9s7.8 3 9 9"/><path d="M29.5 13.5a4.5 4.5 0 0 1 0 8.5"/><path d="M32.5 25.5c2.4 1.2 4 3.6 4.8 7.8"/>' },
  server: { c1: '#cbd5e1', c2: '#475569', g: '<rect x="12" y="12" width="24" height="9" rx="2"/><rect x="12" y="27" width="24" height="9" rx="2"/><circle cx="17" cy="16.5" r="1.2"/><circle cx="17" cy="31.5" r="1.2"/><path d="M22 16.5h9M22 31.5h9"/>' },
  clock: { c1: '#fde047', c2: '#a16207', g: '<circle cx="24" cy="24" r="11"/><path d="M24 16v8l5 3"/>' },
  post: { c1: '#c4b5fd', c2: '#5b21b6', g: '<rect x="11" y="18" width="26" height="16" rx="2.5"/><path d="M18 18v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/><path d="M11 26h26"/>' },
  nested: { c1: '#86efac', c2: '#166534', g: '<rect x="12" y="12" width="24" height="24" rx="3"/><rect x="19" y="19" width="10" height="10" rx="1.5"/>' },
  pdf: { c1: '#fca5a5', c2: '#b91c1c', g: '<path d="M15 11h12l7 7v19H15z"/><path d="M27 11v7h7"/><path d="M20 26h9M20 31h9"/>' },
  documentation: { c1: '#93c5fd', c2: '#1e40af', g: '<path d="M24 15c-3-2-7-2.5-11-2v19c4-.5 8 0 11 2 3-2 7-2.5 11-2V13c-4-.5-8 0-11 2z"/><path d="M24 15v19"/>' },
  excel: { c1: '#86efac', c2: '#15803d', g: '<rect x="12" y="13" width="24" height="22" rx="2.5"/><path d="M12 21h24M12 28h24M21 13v22"/>' },
  example: { c1: '#fcd34d', c2: '#b45309', g: '<rect x="14" y="13" width="20" height="24" rx="2.5"/><path d="M19 13v-2h10v2"/><path d="M19 25l3.5 3.5L29 22"/>' },
  'tree-table': { c1: '#a5b4fc', c2: '#3730a3', g: '<rect x="12" y="12" width="24" height="24" rx="2.5"/><path d="M12 19h24M12 26h24M12 33h24M20 12v24"/>' },
  job: { c1: '#5eead4', c2: '#115e59', g: '<circle cx="24" cy="27" r="9"/><path d="M24 27v-5.5M21 12.5h6M24 12.5v5.5"/>' },
  redis: { c1: '#f9a8d4', c2: '#9d174d', g: '<path d="M24 11l12 6-12 6-12-6z"/><path d="M12 23l12 6 12-6"/><path d="M12 29l12 6 12-6"/>' },
  code: { c1: '#6b7c93', c2: '#1e293b', g: '<path d="M18 16l-7 8 7 8M30 16l7 8-7 8M26.5 13.5l-5 21"/>' },
  form: { c1: '#7dd3fc', c2: '#0284c7', g: '<rect x="12" y="12" width="24" height="24" rx="2.5"/><path d="M17 19h6M17 25h14M17 31h10"/>' },
  tab: { c1: '#c7d2fe', c2: '#4338ca', g: '<rect x="11" y="13" width="26" height="22" rx="2.5"/><path d="M11 20h26M18 13v7M27 13v7"/>' },
  table: { c1: '#99f6e4', c2: '#0f766e', g: '<rect x="11" y="13" width="26" height="22" rx="2.5"/><path d="M11 21h26M11 28h26M19 13v22"/>' },
  star: { c1: '#fde047', c2: '#ca8a04', g: '<path d="M24 12l3.6 7.6 8.4 1.1-6.1 5.8 1.5 8.3L24 30.6l-7.4 4.2 1.5-8.3L12 20.7l8.4-1.1z"/>' },
  download: { c1: '#a5f3fc', c2: '#0e7490', g: '<path d="M24 12v16M17 22l7 7 7-7"/><path d="M13 34h22"/>' },
  link: { c1: '#d9f99d', c2: '#3f6212', g: '<path d="M21 27l6-6"/><path d="M19 22l-3 3a5 5 0 0 0 7 7l3-3"/><path d="M29 26l3-3a5 5 0 0 0-7-7l-3 3"/>' },
  lock: { c1: '#fecaca', c2: '#991b1b', g: '<rect x="13" y="21" width="22" height="15" rx="3"/><path d="M17.5 21v-4.5a6.5 6.5 0 0 1 13 0V21"/>' },
  email: { c1: '#bfdbfe', c2: '#1d4ed8', g: '<rect x="11" y="15" width="26" height="18" rx="2.5"/><path d="M12 17l12 9 12-9"/>' },
  phone: { c1: '#bbf7d0', c2: '#166534', g: '<path d="M16 12h5l2 6-3 2.5a14 14 0 0 0 5.5 5.5L28 23l6 2v5a2 2 0 0 1-2.2 2A19 19 0 0 1 14 14.2 2 2 0 0 1 16 12z"/>' },

  // ---------- 预留：后续模块 ----------
  camera: { c1: '#e2e8f0', c2: '#475569', g: '<path d="M11 17h17a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2z"/><path d="M30 22l7-4v12l-7-4z"/>' },
  energy: { c1: '#fde68a', c2: '#b45309', g: '<path d="M26 11l-9 14h7l-2 12 9-14h-7z"/>' },
  water: { c1: '#bae6fd', c2: '#0369a1', g: '<path d="M24 11c5 6 8 10 8 14a8 8 0 0 1-16 0c0-4 3-8 8-14z"/>' },
  noise: { c1: '#ddd6fe', c2: '#5b21b6', g: '<path d="M13 20v8h5l7 6V14l-7 6z"/><path d="M30 19a6 6 0 0 1 0 10M33.5 15.5a11 11 0 0 1 0 17"/>' },
  weather: { c1: '#e0f2fe', c2: '#0284c7', g: '<path d="M15 31a6 6 0 0 1 1.2-11.9A8 8 0 0 1 31.6 21 5.5 5.5 0 0 1 32 31z"/>' },
  report: { c1: '#fed7aa', c2: '#c2410c', g: '<rect x="13" y="11" width="22" height="26" rx="2.5"/><path d="M18 30v-5M23 30v-9M28 30v-13"/>' },
  shield: { c1: '#d1fae5', c2: '#065f46', g: '<path d="M24 11.5l12 4.2v8.6c0 7-5.5 11.4-12 12.8-6.5-1.4-12-5.8-12-12.8v-8.6z"/><path d="M24 20v6"/><circle cx="24" cy="29.5" r="1.2"/>' },
  backup: { c1: '#e5e7eb', c2: '#4b5563', g: '<path d="M15 31a6 6 0 0 1 1.2-11.9A8 8 0 0 1 31.6 21 5.5 5.5 0 0 1 32 31z"/><path d="M24 21v9M20.5 26.5L24 30l3.5-3.5"/>' },
  map: { c1: '#bbf7d0', c2: '#15803d', g: '<path d="M12 16l8-3 8 3 8-3v21l-8 3-8-3-8 3z"/><path d="M20 13v21M28 16v21"/>' },
  lab: { c1: '#f5d0fe', c2: '#86198f', g: '<path d="M19 12h10M21 12v8l-6 12a2 2 0 0 0 1.8 3h14.4a2 2 0 0 0 1.8-3l-6-12v-8"/><path d="M17.5 27h13"/>' }
}

/** 若依 svg 名 → 图标库 key */
export const ICON_ALIASES = {
  // 一级模块
  dashboard: 'dashboard',
  airdevice: 'airdevice',
  airstation: 'airstation',
  radio: 'alarm',
  chart: 'compare',
  monitor: 'query',
  'redis-list': 'device',
  component: 'diagram',
  skill: 'maintain',
  dict: 'material',
  'eye-open': 'patrol',
  view: 'patrol',
  upload: 'push',
  education: 'qc',
  row: 'access',
  guide: 'protocol',
  system: 'system',
  tool: 'tool',
  // 二级页面
  logininfor: 'logininfor',
  tree: 'tree',
  'tree-table': 'tree-table',
  edit: 'edit',
  build: 'sliders',
  message: 'message',
  log: 'log',
  switch: 'switch',
  list: 'list',
  search: 'search',
  druid: 'druid',
  online: 'user',
  user: 'user',
  peoples: 'peoples',
  server: 'server',
  'time-range': 'clock',
  'date-range': 'clock',
  date: 'clock',
  time: 'clock',
  post: 'post',
  nested: 'nested',
  pdf: 'pdf',
  documentation: 'documentation',
  excel: 'excel',
  example: 'example',
  job: 'job',
  redis: 'redis',
  code: 'code',
  form: 'form',
  tab: 'tab',
  table: 'table',
  star: 'star',
  download: 'download',
  link: 'link',
  lock: 'lock',
  email: 'email',
  phone: 'phone'
}

/** meta.icon 重名时按菜单标题区分 */
export const TITLE_ALIASES = {
  系统监控: 'sysmonitor'
}
