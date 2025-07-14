import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Home from '../components/Home.vue';
import WordLearning from '../views/WordLearning.vue';
import ReadLearning from '../views/ReadLearning.vue';
import OralPractice from '../views/OralPractice.vue';
import Login from '../views/Login.vue';
import UserCenter from '../views/UserCenter.vue'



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
  },
  {
    path: '/oral_practice',
    name: 'OralPractice',
    component: OralPractice
  },
  {
    path: '/account',
    name: 'Account',
    component: Login
  },
  {
      path: '/usercenter',
      name: 'Usercenter',
      component: UserCenter
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
