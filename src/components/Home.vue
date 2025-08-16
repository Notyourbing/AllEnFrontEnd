<template>
  <div class="home">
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
      <el-card class="quote-card" shadow="hover">
        <div class="quote-text">"{{ dailyQuote.en }}"</div>
        <div class="quote-translation">{{ dailyQuote.cn }}</div>
      </el-card>
    </section>

    <!-- 功能/课程 快速入口 -->
    <section class="quick">
      <h2 class="section-title">快速开始</h2>
      <el-row :gutter="16">
        <el-col v-for="item in quickEntries" :key="item.key" :xs="12" :sm="12" :md="6" :lg="6">
          <el-card class="quick-card" shadow="hover" @click="goModule(item.key)">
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
        <el-col v-for="c in popularCourses" :key="c.id" :xs="24" :sm="12" :md="8" :lg="6">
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

    <!-- API 示例/后端连通区（保留你的逻辑） -->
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
import { defineComponent, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'Home',
  setup() {
    const backendMsg = ref<string>('')
   const router = useRouter()
    const goModule = (module: string) => {
      router.push({name: module})
      console.log(`跳转到 ${module} 模块`)

      switch(module) {
        case 'vocabulary':
          router.push('/word_learning')
          break
        case 'grammar':
          router.push('/read_learning')
          break
        case 'listening':
          router.push('/listening_practice')
          break
        case 'adventure':
          router.push('/adventure')
          break
        default:
          console.log('未知模块')
      }
    }

    const callBackend = async () => {
      try {
        const response = await fetch('/api/english/hello');
        const result = await response.json()
        backendMsg.value = result.message
      } catch (error) {
        console.error('调用后端出错：', error)
        backendMsg.value = '调用后端出错'
      }
    }

    const dailyQuote = ref({
      en: "The best way to predict the future is to create it.",
      cn: "预测未来的最好方式就是创造它。"
    })

    // 如果需要每日切换，可以从后端 API 获取
    // onMounted(async () => {
    //   const res = await fetch('/api/daily-quote')
    //   dailyQuote.value = await res.json()
    // })




    const quickEntries = ref([
      { key: 'WordLearning',       title: '词汇挑战',   desc: '生词学习+错题本', icon: icons.word },
      { key: 'ReadLearning',       title: '阅读理解',   desc: '各种主题和难度挑战', icon: icons.grammar },
      { key: 'ListeningPractice',  title: '听力训练',   desc: 'CET 真题练习',      icon: icons.listening },
      { key: 'OralPractice',       title: 'AI 口语实战', desc: 'AI 对话实时反馈',    icon: icons.speaking }
    ])


    const recommends = ref([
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
    ])

    const popularCourses = ref([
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
    ])

    onMounted(() => {
      // 进入动画：给元素添加 ready 类名触发过渡
      requestAnimationFrame(() => document.documentElement.classList.add('allen-ready'))
    })

    return {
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

// 简单的内联 SVG 图标（可换成你自己的资源）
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
  margin: 16px auto 24px;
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
  min-height: 180px;
}
.quick-card:hover{
  transform: translateY(-4px);
  box-shadow: 0 18px 36px rgba(78,127,255,0.18);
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
}
</style>
