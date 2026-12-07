import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import './style.css'
import './base.css'
import './base-fix.css'
import App from './App.vue'
import Home from './Home.vue'
import { demos } from './demos'

const firstDemoId = demos[0]?.id ?? 'Icon'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: `/components/${firstDemoId}` },
    {
      path: '/components/:id',
      name: 'component-demo',
      component: Home,
      beforeEnter: (to) =>
        demos.some((demo) => demo.id === to.params.id) ? true : `/components/${firstDemoId}`,
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

createApp(App).use(createPinia()).use(router).mount('#app')
