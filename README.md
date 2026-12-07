# beacon

通用 Vue 组件库，提供与具体产品无关的组件、共享类型和初始化样式。

[在线 Demo](https://draco-wang.github.io/beacon/)

本仓库只提供组件源码，不包含根级 `package.json` 或 `node_modules`。`vue` 等运行依赖由使用方提供，工具函数、Vite 配置、Tailwind 主题和领域类型由具体项目维护。

## 目录结构

```
*.vue                    通用组件（全部位于仓库根目录）
base.css                 通用初始化样式
icons.ts                  图标名 → SVG 标记
alert-types.ts            Alert 共享类型
toast-types.ts            Toast 共享类型
index.ts                  barrel 入口
demo/                     可视化 demo（独立 Vite 工程）
```

## 引用约定

使用方可通过 `@beacon` 别名引用组件（`@beacon/Input.vue`）。
也可以通过 barrel 入口导入：`import { Input, Button } from '@beacon'`（等价，按路径导入更利于 tree-shaking）。

`Input` 通过模板 ref 暴露 `focus()`、`blur()` 和 `select()`，用于控制输入框焦点与文本选择。

组件库直接引用的裸包**只允许** `vue`，且必须由使用方显式指向自己的依赖。

通用响应式外壳由 `ResponsiveLayout.vue` 提供；侧边栏内容、子页面导航、移动端底部导航项和页面内容通过插槽与参数接入。后台登录布局、内容页容器和对话框展示层由具体项目实现。
新增裸包依赖时，需要同步使用方的 `vite.resolve.alias` 与 `tsconfig` `paths`，并更新依赖说明。
共享代码内部**不要使用项目私有别名 `@/`**，一律使用相对路径。

## 项目接入

以下配置假设组件库位于项目根目录上两级的 `beacon` 目录：

```ts
// vite.config.ts
import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@beacon': path.resolve(__dirname, '../../beacon'),
      vue: path.resolve(__dirname, 'node_modules/vue'),
      'vue-router': path.resolve(__dirname, 'node_modules/vue-router'),
    },
  },
  server: {
    fs: { allow: [__dirname, path.resolve(__dirname, '../../beacon')] },
  },
})
```

```jsonc
// tsconfig.app.json
"paths": {
  "@/*": ["./src/*"],
  "vue": ["./node_modules/vue"],
  "vue-router": ["./node_modules/vue-router"],
  "@beacon/*": ["../../beacon/*"]
},
"include": [
  "env.d.ts", "src/**/*", "src/**/*.vue",
  "../../beacon/index.ts", "../../beacon/*.vue", "../../beacon/*.ts"
]
```

```js
// tailwind.config.js：产品主题直接写在本工程（不引用外部 preset）
export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}', '../../beacon/*.{vue,ts}'],
  theme: { /* 产品主题 */ },
  plugins: [/* 产品插件 */],
}
```

```ts
// main.ts：本工程入口 CSS 在前，通用初始化样式从 beacon 引入
import './index.css'
import '@beacon/base.css'
```

### 外部项目接入

仓库外项目相对层级不同，且 `~` 在 Node 与 tsconfig 中都不会自动展开：

- Vite / tailwind：用 `path.resolve(os.homedir(), 'beacon')` 或
  `os.homedir() + '/beacon/*.{vue,ts}'`
- `tsconfig.json` 的 `paths` 不支持变量与 `~`，只能写绝对路径
- `qrcode` 等裸包（宿主自己用的）同样要指向外部项目自己的 `node_modules`

## 样式基础（Tailwind）

组件库以 Tailwind 作为样式基础：宿主必须安装 `tailwindcss`，并使用自己的产品主题。
通用初始化样式统一维护在本目录的 `base.css`（元素重置、整页锁滚动、表单控件重置、
`--ws-*` 设计 token、鼠标点击不显示焦点框、禁止页面缩放与复制、Safari 点击交互收敛），
使用方在 `main.ts` 中 `import '@beacon/base.css'` 即可引入。

## 组件约定

- 组件文件直接放在仓库根目录，命名 `<PascalCase>.vue`；
- 组件共享类型放 `<component>-types.ts`，例如 `alert-types.ts`、`toast-types.ts`；
- `<script setup lang="ts">` + `withDefaults(defineProps<...>())` + 类型化 `defineEmits`；
- 受控组件统一 `modelValue` / `update:modelValue`，显隐统一 `open` / `update:open`；
- 组件根节点允许透传 `class`；样式使用 scoped CSS 或宿主 tailwind；
- 新增/修改公共 API 必须同步更新 JSDoc 与 README。

## Demo

`demo/` 是独立的 Vite 工程，只依赖组件库（`@beacon`）：

线上 Demo：<https://draco-wang.github.io/beacon/>

```bash
cd demo
npm install
npm run dev
```

默认地址 `http://127.0.0.1:5199`。每个组件使用独立页面，侧边栏用于切换组件；
访问 `/#/components/<Component>` 可直接打开对应组件页面。

```
demo/src/App.vue        页面外壳（Toast / Alert / DialogHost）
demo/src/Home.vue       组件 demo 页面与侧边栏
demo/src/*Demo.vue      单个组件的 demo（位于 demo/src 根目录）
demo/src/demos.ts       组件 demo 清单
demo/src/DemoCard.vue   演示卡片（解析组件源码生成参数控件）
demo/src/lib/params.ts  从组件源码提取 defineProps
```

新增组件时：在仓库根目录放 `<PascalCase>.vue`，在 `demo/src` 放 `<PascalCase>Demo.vue`，
并在 `demo/src/demos.ts` 注册。

## 节日特效

## 短信登录面板

`SmsLoginPanel.vue` 提供验证码登录表单、手机号与验证码校验、发送倒计时和通知事件。
发码和登录请求由宿主通过异步回调接入，组件不依赖宿主 API。

```vue
<SmsLoginPanel
  :referral-code="referralCode"
  :request-code="requestLoginCode"
  :submit-login="submitLogin"
  @notice="handleLoginNotice"
/>
```

- `title: string`：标题，默认「验证码登录」。
- `referralCode: string`：可选邀请码提示。
- `requestCode(phone): Promise<string | void>`：发送验证码，返回成功提示。
- `submitLogin(phone, code, referralCode?): Promise<void>`：执行登录。
- `agreementPrefix`、`agreementText`、`agreementHref`：用户协议文案与链接。
- `notice`：发送 `success`、`error`、`warning`、`info` 通知，由宿主接入自己的 Toast。

## 节日特效

`HolidayEffect.vue` 是原生 Canvas 全屏烟花组件，不依赖额外包，使用全白背景，
绘制深红色「新年快乐」和烟花特效。组件在元旦假期（1 月 1 日至 4 日）以及
春节假期（除夕至农历正月初八）期间自动播放，默认持续 3 秒，期间
`pointer-events: none`，不会拦截页面操作。

```vue
<HolidayEffect @complete="onComplete" />
<HolidayEffect force />
```

- `duration: number`：播放毫秒数，默认 `3000`。
- `autoPlay: boolean`：是否启用元旦、春节放假期间的自动播放，默认 `true`。
- `force: boolean`：忽略日期限制，用于演示或手动触发，默认 `false`。
- `zIndex: number`：全屏层级，默认 `1500`。
- `complete`：播放结束事件。

```ts
const effect = ref<InstanceType<typeof HolidayEffect>>()

effect.value?.play()
effect.value?.playIfHoliday()
effect.value?.stop()
```

- `play()`：立即播放，不受日期限制。
- `playIfHoliday()`：仅在元旦或春节放假期间播放。

## 表格

`Table.vue` 使用原生 `<table>`，提供常显的纵向、横向滚动条。表格内容通过
`columns`、`header`、`body` 三个插槽接入；按住鼠标中键上下拖动时，纵向滚动表格。
开启 `resizable` 后，可拖动表头右缘调整列宽。

```vue
<Table :min-width="1200" table-class="table-fixed border-collapse text-sm" resizable>
  <template #columns>
    <col style="width: 200px" />
  </template>
  <template #header>
    <tr>
      <th>标题</th>
    </tr>
  </template>
  <template #body>
    <tr>
      <td>内容</td>
    </tr>
  </template>
</Table>
```

- `minWidth: number | string`：表格最小宽度，数字按像素处理，默认 `100%`。
- `minColumnWidth: number`：拖拽调整时允许的最小列宽，默认 `48`。
- `stickyHeader: boolean`：纵向滚动时是否固定表头，默认 `true`。
- `headerBackground: string`：吸顶表头的背景色，默认 `#fff`。
- `resizable: boolean`：是否允许拖动表头右缘调整列宽，默认 `false`。
- `tableClass: string`：追加到原生 `<table>` 的类名。
- `viewportClass: string`：追加到滚动区域的类名。
- `column-resize`：列宽变化时触发，参数为 `{ index, key, width }`。
- `scrollTo(options)`：滚动到指定位置。

## 响应式布局

`ResponsiveLayout.vue` 通过自身容器宽度和 `desktopMobileThreshold` 控制布局模式：

- 组件自身宽度不超过 `desktopMobileThreshold` 时显示移动端底部导航栏；
- 组件自身宽度超过 `desktopMobileThreshold` 时显示桌面侧边栏；
- 桌面侧边栏宽度和移动端底部栏高度由插槽内容及内边距决定；
- 两端均可使用可选子页面导航；
- 页面主体通过默认插槽接入，导航内容由宿主决定。

```vue
<ResponsiveLayout
  :show-subpage-nav="true"
  subpage-title="车辆订阅"
  @subpage-back="router.push('/mine')"
>
  <PageContent />

  <template #mobile-tab-bar>
    <button type="button">首页</button>
    <button type="button">车辆</button>
  </template>

  <template #desktop-sidebar>
    <SidebarNav />
  </template>

  <template #desktop-sidebar-footer>
    <SidebarAccount />
  </template>
</ResponsiveLayout>
```

子页面通过默认插槽获得布局的移动端状态：

```vue
<ResponsiveLayout>
  <template #default="{ isMobile }">
    <PageContent :is-mobile="isMobile" />
  </template>
</ResponsiveLayout>
```

- `desktopMobileThreshold: number`：桌面和手机的布局阈值，默认 `750`。
- `showNavigation: boolean`：是否显示当前模式对应的导航，默认 `true`。
- `showSubpageNav: boolean`：是否在移动端和桌面端显示子页面导航，默认 `false`。
- `subpageTitle: string`：移动端子页面标题。
- `subpageBackText: string`：移动端子页面返回文字，默认「返回」。
- `contentScroll: boolean`：页面内容区是否允许滚动，默认 `true`。
- `sidebarPaddingX: number`：桌面侧边栏左右内边距，默认 `0`。
- `sidebarFooterPaddingY: number`：桌面侧边栏底部栏上下内边距，默认 `0`。
- `desktop-sidebar-footer`：桌面侧边栏底部的可选插槽。
- `subpage-back`：点击移动端子页面返回按钮时触发。
