<template>
  <div class="home">
    <!-- 用户信息横幅 -->
    <div class="user-banner" v-if="user">
      <el-avatar :src="user.avatarUrl" size="large" />
      <div class="user-info">
        <div class="user-name">{{ user.userName }}</div>
        <div class="user-stats">
          <span>Lv.{{ user.level }}</span>
          <span>{{ user.coins }} 金币</span>
        </div>
      </div>
    </div>

    <!-- 主视觉（Hero） -->
    <section class="hero">
      <div class="hero__bg">
        <span class="blob blob--1"></span>
        <span class="blob blob--2"></span>
        <span class="blob blob--3"></span>
      </div>

      <div class="hero__content">
        <div class="brand">
          <img src="/ALogo.png" alt="AllEn Logo" class="brand__logo" />
        </div>
        <h1 class="hero__title">
          AllEn, <span>ALL ENGLISH</span>
        </h1>
      </div>
    </section>

    <!-- 每日一句 -->
    <section class="daily-quote">
      <!-- 用户欢迎信息 -->
      <div class="user-welcome" v-if="user">
        欢迎回来，{{ user.userName }}！今日学习目标已完成 <el-progress :percentage="65" :show-text="false" />
      </div>
      <el-card class="quote-card" shadow="hover">
        <div class="quote-text">"{{ dailyQuote.en }}"</div>
        <div class="quote-translation">{{ dailyQuote.cn }}</div>
      </el-card>
    </section>

    <!-- 功能/课程 快速入口 -->
    <section class="quick">
      <h2 class="section-title">快速开始</h2>
      <el-row :gutter="16">
        <el-col v-for="item in quickEntries" :key="item.path" :xs="12" :sm="12" :md="6" :lg="6">
          <el-card class="quick-card" shadow="hover" @click="goModule(item.path)">
            <div class="quick-card__icon" v-html="item.icon"></div>
            <div class="quick-card__title">{{ item.title }}</div>
            <div class="quick-card__desc">{{ item.desc }}</div>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <!-- 推荐内容（轮播） -->
    <section class="recommend">
      <h2 class="section-title">为你推荐</h2>
      <el-carousel height="220px" arrow="always" indicator-position="outside" :interval="4500">
        <el-carousel-item v-for="rec in recommends" :key="rec.id">
          <div class="rec-item" @click="goModule(rec.to)">
            <div class="rec-item__left">
              <h3>{{ rec.title }}</h3>
              <p>{{ rec.subtitle }}</p>
              <div class="rec-item__tags">
                <el-tag v-for="t in rec.tags" :key="t" size="small" effect="dark" round>{{ t }}</el-tag>
              </div>
            </div>
            <div class="rec-item__right">
              <img :src="rec.cover" alt="cover" />
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </section>

    <!-- 热门课程 -->
    <section class="popular">
      <h2 class="section-title">热门课程</h2>
      <el-row :gutter="16">
        <el-col v-for="c in popularCourses" :key="c.id" :xs="24" :sm="24" :md="24" :lg="24">
          <el-card class="course-card" shadow="hover">
            <div class="course-card__cover">
              <img :src="c.cover" alt="course" />
              <el-tag class="course-card__badge" type="danger" effect="dark" round>HOT</el-tag>
            </div>
            <div class="course-card__body">
              <h3 class="course-card__title">{{ c.title }}</h3>
              <p class="course-card__desc">{{ c.desc }}</p>
              <div class="course-card__meta">
                <el-rate :model-value="c.rate" disabled allow-half />
                <span class="course-card__meta__hours">{{ c.hours }}h</span>
              </div>
              <div class="course-card__actions">
                <el-button type="primary" @click="goModule('course/'+c.id)">开始学习</el-button>
                <el-button plain @click="goModule('preview/'+c.id)">试听</el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <!-- API 示例/后端连通区 -->
    <section class="backend">
      <el-card shadow="never" class="backend-card">
        <div class="backend-row">
          <div id="welcome">Welcome to AllEn</div>
          <el-button type="info" @click="callBackend">调用后端</el-button>
        </div>
        <p v-if="backendMsg" class="backend-msg">{{ backendMsg }}</p>
      </el-card>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios' 

// 定义后端返回数据的类型
interface BackendMaterial {
  id: string     
  title: string   
  skillType: string
  examType: string
  price: number
  previewUrl: string
}

interface BackendResponse {
  hot: BackendMaterial[];    
  forYou: BackendMaterial[]; 
}

export default defineComponent({
  name: 'Home',
  setup() {
    const backendMsg = ref<string>('')
    const router = useRouter()
    const isLoading = ref(false)
    const API_BASE = 'https://localhost:7071'
    
    // 从本地存储获取用户信息
    const user = computed(() => {
      const userData = localStorage.getItem('user')
      return userData ? JSON.parse(userData) : null
    })

    // 获取认证token
    const getAuthToken = () => {
      return localStorage.getItem('token') || '';
    }

    // 路由跳转方法
    const goModule = (path: string) => {
      router.push(path)
    }

    // 调用后端示例方法 - 使用axios重写
    const callBackend = async () => {
      try {
        const token = getAuthToken();
        const response = await axios.get('/api/english/hello', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        backendMsg.value = response.data.message;
      } catch (error) {
        console.error('调用后端出错：', error)
        backendMsg.value = '调用后端出错'
      }
    }

    // 每日一句（保持不变）
    const dailyQuote = ref({
      en: "The best way to predict the future is to create it.",
      cn: "预测未来的最好方式就是创造它。"
    })

    // 快速入口（保持不变）
    const quickEntries = ref([
      { 
        path: '/word_learning', 
        title: '词汇挑战', 
        desc: '生词学习+错题本', 
        icon: icons.word 
      },
      { 
        path: '/read_learning', 
        title: '阅读理解', 
        desc: '各种主题和难度挑战', 
        icon: icons.grammar 
      },
      { 
        path: '/listening_practice', 
        title: '听力训练', 
        desc: 'CET 真题练习', 
        icon: icons.listening 
      },
      { 
        path: '/adventure', 
        title: 'AI 口语实战', 
        desc: 'AI 对话实时反馈', 
        icon: icons.speaking 
      }
    ])

    // 动态数据：从后端获取
    const recommends = ref<any[]>([])
    const popularCourses = ref<any[]>([])

    // 获取首页卡片数据
    const fetchHomeCards = async () => {
  isLoading.value = true;
  try {
    const userId = user.value?.Id;
    if (!userId) {
      throw new Error('用户ID不存在');
    }

    const token = getAuthToken();
    const response = await axios.get(
      `${API_BASE}/api/home/home/cards/${userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log("API响应数据:", response.data); // 调试用
    
    const backendData: BackendResponse = response.data;

    
    popularCourses.value = (backendData?.hot || []).map(item => ({
      id: item.id, 
      title: item.title, 
      desc: `${item.skillType}精品课程`,
      hours: Math.floor(Math.random() * 10) + 1,
      rate: 4.5 + Math.random() * 0.5,
      cover: item.previewUrl || `https://picsum.photos/seed/${item.id}/600/360`
    }));

    
    recommends.value = (backendData?.forYou || []).map(item => ({
      id: item.id, 
      title: item.title, 
      subtitle: `${item.examType}精选课程`,
      tags: [item.skillType],
      to: `pathway/${item.id}`,
      cover: item.previewUrl || `https://picsum.photos/seed/${item.id}/540/300`
    }));

  } catch (error) {
    console.error('获取首页卡片数据失败:', error);
    popularCourses.value = fallbackPopularCourses;
    recommends.value = fallbackRecommends;
  } finally {
    isLoading.value = false;
  }
}

    // 默认数据（当后端请求失败时使用）
    const fallbackPopularCourses = [
      {
        id: 'c101',
        title: '日常口语 100 句',
        desc: '从问候寒暄到出行购物，一网打尽',
        hours: 8, rate: 4.5,
        cover: 'https://picsum.photos/seed/allen4/600/360'
      },
      {
        id: 'c102',
        title: '听力场景特训 · 旅行篇',
        desc: '机场/酒店/交通全覆盖，配套听写',
        hours: 6, rate: 4.6,
        cover: 'https://picsum.photos/seed/allen5/600/360'
      },
      {
        id: 'c103',
        title: '雅思写作 Task2',
        desc: '高分结构与常见话题模板',
        hours: 10, rate: 4.7,
        cover: 'https://picsum.photos/seed/allen6/600/360'
      },
      {
        id: 'c104',
        title: '商务邮件高效写作',
        desc: '正式、得体、清晰的英文邮件',
        hours: 5, rate: 4.4,
        cover: 'https://picsum.photos/seed/allen7/600/360'
      }
    ]

    const fallbackRecommends = [
      {
        id: 'rec1',
        title: '零基础也能开口说',
        subtitle: '14 天口语启程 · 每天 15 分钟',
        tags: ['口语', '打卡', '初级'],
        to: 'pathway/speaking',
        cover: 'https://picsum.photos/seed/allen1/540/300'
      },
      {
        id: 'rec2',
        title: '雅思 6.5 直通车',
        subtitle: '词汇+听说读写全链路提分',
        tags: ['IELTS', '进阶'],
        to: 'pathway/ielts',
        cover: 'https://picsum.photos/seed/allen2/540/300'
      },
      {
        id: 'rec3',
        title: '商务英语速成',
        subtitle: '邮件沟通 + 会议表达 + 演示汇报',
        tags: ['Business', '口语'],
        to: 'pathway/business',
        cover: 'https://picsum.photos/seed/allen3/540/300'
      }
    ]

    onMounted(() => {
      // 进入动画
      requestAnimationFrame(() => document.documentElement.classList.add('allen-ready'))
      
      // 获取首页卡片数据
      fetchHomeCards()
    })

    return {
      user,
      goModule,
      callBackend,
      backendMsg,
      quickEntries,
      recommends,
      popularCourses,
      dailyQuote
    }
  }
})

// SVG 图标（保持不变）
const icons = {
  word: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/>
    <path d="M7 8h10M7 12h6M7 16h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  grammar: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <circle cx="8" cy="8" r="3.5" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="16" cy="16" r="3.5" stroke="currentColor" stroke-width="1.5"/>
    <path d="M10.5 10.5l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  listening: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <rect x="5" y="4" width="14" height="16" rx="7" stroke="currentColor" stroke-width="1.5"/>
    <path d="M3 12h2M19 12h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  speaking: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <path d="M7 10a5 5 0 1010 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="9" y="4" width="6" height="8" rx="3" stroke="currentColor" stroke-width="1.5"/>
    <path d="M12 14v4M9 18h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`
}
</script>

<style scoped>
/* 主题色 */
:root,
:host {
  --allen-pink: #ff66b3;
  --allen-blue: #4e7fff;
  --allen-blue-2: #7aa8ff;
  --allen-bg: #f7f8ff;
  --glass: rgba(255,255,255,0.6);
  --text-1: #1f2d3d;
  --text-2: #606266;
}

.home { background: var(--allen-bg); }

/* 用户信息横幅 */
.user-banner {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  background: linear-gradient(135deg, var(--allen-pink) 0%, var(--allen-blue) 100%);
  color: white;
  border-radius: 16px;
  margin-bottom: 20px;
  box-shadow: 0 8px 24px rgba(78, 127, 255, 0.25);
}

.user-info {
  margin-left: 16px;
}

.user-name {
  font-size: 18px;
  font-weight: 700;
}

.user-stats {
  display: flex;
  gap: 16px;
  margin-top: 6px;
  font-size: 14px;
}

.user-stats span {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 10px;
  border-radius: 12px;
}

/* 用户欢迎信息 */
.user-welcome {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 16px;
  padding: 12px 16px;
  margin-bottom: 12px;
  font-size: 14px;
  color: var(--text-1);
  backdrop-filter: blur(4px);
}

.user-welcome .el-progress {
  margin-top: 8px;
}

/* Section 标题 */
.section-title{
  font-size: 24px;
  font-weight: 800;
  color: var(--text-1);
  margin: 12px 0 18px;
  letter-spacing: .2px;
}

/*Hero */
.hero{
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  margin: 0 auto 24px;
  padding: clamp(18px, 6vw, 28px) clamp(10px, 3vw, 28px);
  background: linear-gradient(135deg, var(--allen-pink) 0%, var(--allen-blue) 100%);
  color: black;
  box-shadow: 0 15px 40px rgba(78,127,255,0.25);
}

.hero__bg .blob{
  position: absolute;
  filter: blur(30px);
  opacity: .45;
  pointer-events: none;
  transform: scale(0.9);
  transition: transform .8s ease;
}

.blob--1{
  width: 280px; height: 280px; border-radius: 50%;
  background: radial-gradient(closest-side, #fff, transparent);
  top: -60px; left: -60px;
}
.blob--2{
  width: 320px; height: 320px; border-radius: 50%;
  background: radial-gradient(closest-side, #ffe0f1, transparent);
  right: -80px; bottom: -80px;
}
.blob--3{
  width: 220px; height: 220px; border-radius: 50%;
  background: radial-gradient(closest-side, #d6e3ff, transparent);
  left: 40%; top: -40px;
}

/* 进入动画（在 onMounted 添加 allen-ready 类名触发） */
:global(.allen-ready) .blob { transform: scale(1); }

.hero__content{
  position: relative;
  z-index: 1;
  text-align: center;
}

.brand__logo {
  height: 60px; 
  object-fit: contain;
  display: block;
  margin: 0 auto; 
}

.hero__title{
  margin: 12px 0 8px;
  font-size: clamp(28px, 5.2vw, 56px);
  font-weight: 900;
  letter-spacing: .4px;
}
.hero__title span { 
  background: linear-gradient(90deg, #ffb3c6, #ff4d94);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* 每日一句 */
.daily-quote {
  margin: 12px auto 20px;
}

.quote-card {
  text-align: center;
  padding: 20px;
  border-radius: 18px;
  background: rgba(255,255,255,0.7);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.4);
}

.quote-text {
  font-size: 14px;
  color: var(--text-2);
}

.quote-translation {
  font-size: 14px;
  color: var(--text-2);
}


/* 快速开始 */
.quick{
  padding: 4px 2px 8px;
}
.quick-card{
  cursor: pointer;
  border-radius: 18px;
  background: linear-gradient(180deg, #ffffffaa, #ffffff 70%);
  backdrop-filter: blur(6px);
  border: 1px solid #eef1ff;
  transition: transform .25s ease, box-shadow .25s ease;
  text-align: center;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.quick-card:hover{
  transform: translateY(-6px);
  box-shadow: 0 20px 40px rgba(78,127,255,0.2);
}
.quick-card__icon{
  color: var(--allen-blue);
  margin: 8px auto 6px;
}
.quick-card__title{
  font-size: 24px; font-weight: 700; color: var(--text-1); margin-top: 2px;
  padding-bottom: 6px;
}
.quick-card__desc{
  font-size: 13px; color: var(--text-2); margin-top: 4px;
}


/* 推荐 */
.recommend{ margin-top: 10px; }
.rec-item{
  display: grid; grid-template-columns: 1.2fr .8fr; gap: 12px;
  background: linear-gradient(135deg, #fff, #f7f8ff);
  border-radius: 18px; height: 100%; overflow: hidden; cursor: pointer;
  border: 1px solid #eef1ff;
}
.rec-item__left{ padding: 18px 18px; display:flex; flex-direction:column; justify-content:center; }
.rec-item__left h3{ font-size: 20px; font-weight: 800; margin: 4px 0; color: var(--text-1);}
.rec-item__left p{ color: var(--text-2); margin-bottom: 8px;}
.rec-item__tags .el-tag{ margin-right: 6px; background: linear-gradient(90deg, var(--allen-pink), var(--allen-blue)); border: none;}
.rec-item__right{ position: relative; }
.rec-item__right img{ width: 100%; height: 100%; object-fit: cover; }


/* 热门课程 */
.popular{ margin-top: 8px; }
.course-card{
  border-radius: 16px; overflow: hidden;
  transition: transform .25s ease, box-shadow .25s ease;
}
.course-card:hover{
  transform: translateY(-6px); box-shadow: 0 16px 36px rgba(0,0,0,0.08);
}
.course-card__cover{ position: relative; height: 160px; overflow: hidden; }
.course-card__cover img{ width: 100%; height: 100%; object-fit: cover; }
.course-card__badge{
  position: absolute; top: 10px; right: 10px;
  background: linear-gradient(90deg, var(--allen-pink), var(--allen-blue));
  border: none;
}
.course-card__body{ padding-top: 10px; }
.course-card__title{ font-size: 16px; font-weight: 800; margin-bottom: 4px; color: var(--text-1); }
.course-card__desc{ color: var(--text-2); min-height: 36px; }
.course-card__meta{
  display:flex; align-items:center; justify-content: space-between; margin: 8px 0 6px;
}
.course-card__meta__hours{ font-size: 12px; color: var(--text-2); }
.course-card__actions{ display:flex; gap: 8px; }

/* ========== Backend area (保留) ========== */
.backend{ margin-top: 18px; }
.backend-card{ border-radius: 16px; }
.backend-row{
  display:flex; align-items:center; justify-content: space-between; gap: 12px;
}
#welcome{
  font-size: clamp(22px, 3.6vw, 32px);
  font-weight: 900;
  color: var(--allen-pink);
}
.backend-msg{ color: var(--text-2); }

/* 响应式 */
@media (max-width: 768px){
  .rec-item{ grid-template-columns: 1fr; }
  .hero__stats{ grid-template-columns: repeat(3, 1fr); }
  .user-banner {
    padding: 12px 16px;
  }
  .quick-card {
    min-height: 180px;
  }
}
</style>