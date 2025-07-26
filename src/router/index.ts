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
import StudyPlanSearch from '@/views/StudyPlanSearch.vue'
import MyFriendsPage from '../views/MyFriends.vue';

const routes: Array<RouteRecordRaw> = [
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
    path: '/',
    name: 'Account',
    component: Login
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
  {
    path: '/study-plans',
    name: 'StudyPlanSearch',
    component: StudyPlanSearch,
    meta: { title: '学习计划' }
  },
   {
    path: '/user/friends',
    name: 'MyFriends',
    component: MyFriendsPage
  }

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
