# beacon demo

组件库的可视化 demo，通过 `@beacon` 引用 beacon 组件源码。

```bash
cd demo
npm install
npm run dev
```

默认地址 `http://127.0.0.1:5199`，单页展示全部组件，不按类型分组。

```bash
npm run build
npm run preview
```

结构：

```
src/App.vue           页面外壳（Toast / Alert）
src/Home.vue          全部组件 demo 列表
src/*Demo.vue         单个组件的 demo（位于 src 根目录）
src/demos.ts          组件 demo 清单
src/DemoCard.vue      单个组件演示卡片（自动解析 vue 源码，附参数表）
src/lib/params.ts     从组件源码提取 defineProps 生成参数表
```

## 新增组件

1. 在 beacon 仓库根目录新增 `<PascalCase>.vue`；
2. 在 `src/` 根目录新增 `<PascalCase>Demo.vue`，用 `<DemoCard>` 包住演示内容；
3. 在 `src/demos.ts` 的 `demos` 数组里注册。
