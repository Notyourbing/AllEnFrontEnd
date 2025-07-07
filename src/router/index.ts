import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Home from '../components/Home.vue';
import WordLearning from '../views/WordLearning.vue';
import ReadLearning from '../views/ReadLearning.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/word_learning',
    name: 'WordLearning',
    component: WordLearning
  },
  {
    path: '/read_learning',
    name: 'ReadLearning',
    component: ReadLearning
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
