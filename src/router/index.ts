import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Home from '../components/Home.vue';
import WordLearning from '../views/WordLearning.vue';
import ReadLearning from '../views/ReadLearning.vue';
import OralPractice from '../views/OralPractice.vue';
import Login from '../views/Login.vue';
import Admin from '../views/Admin.vue'
import Paying from '@/views/Paying.vue';
import Register from '../views/Register.vue'
import UserCenter from '../views/UserCenter.vue'
import EditDocument from '../views/EditDocument.vue'
import ForgetPassword from '../views/ForgetPassword.vue'
import LearningResources from '../views/LearningResources.vue';
import ListeningPractice from '../views/ListeningPractice.vue';
<<<<<<< HEAD
import StudyPlanSearch from '../views/StudyPlanSearch.vue'
import CustomStudyPlan from '../views/CustomStudyPlan.vue'  // 新增：自定义学习计划页面
=======
import StudyPlanSearch from '@/views/StudyPlanSearch.vue'
import MyFriendsPage from '../views/MyFriends.vue';
>>>>>>> 172b9b892ff6a1a36a06bcefe655b7212ecfd47f

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Login',
    component: Login
  },
  {
    path: '/home',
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
    path: '/listening_practice',
    name: 'ListeningPractice',
    component: ListeningPractice
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/user_center',
    name: 'UserCenter',
    component: UserCenter
  },
  {
    path: '/editdocument',
    name: 'Editdocument',
    component: EditDocument
  },
  {
    path: '/forgetpassword',
    name: 'ForgetPassword',
    component: ForgetPassword
  },
  {
    path: '/paying',
    name: 'Paying',
    component: Paying
  },
  {
    path: '/learningresources',
    name: 'LearningResources',
    component: LearningResources
  },
  // 保持你原有的学习计划搜索页面
  {
    path: '/study-plans',
    name: 'StudyPlanSearch',
    component: StudyPlanSearch,
<<<<<<< HEAD
    meta: { title: '学习计划查询' }
  },
  // 新增：自定义学习计划页面
  {
    path: '/study-plan/custom',
    name: 'CustomStudyPlan',
    component: CustomStudyPlan,
    meta: {
      title: '自定义学习计划'
    }
=======
    meta: { title: '学习计划' }
  },
   {
    path: '/user/friends',
    name: 'MyFriends',
    component: MyFriendsPage
>>>>>>> 172b9b892ff6a1a36a06bcefe655b7212ecfd47f
  }

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 设置页面标题
router.beforeEach((to, from, next) => {
  console.log('路由跳转:', from.path, '->', to.path)
  
  if (to.meta?.title) {
    document.title = to.meta.title
  }
  
  next()
})

export default router