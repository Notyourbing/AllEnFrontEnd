<template>
  <div class="adventure-page">
    <!-- 返回主页按钮 -->
    <button @click="goHome" class="back-to-home">
      ← 返回主页
    </button>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p style="font-size: 1.2em; margin-top: 20px;">加载关卡信息中...</p>
    </div>
    
    <!-- 主要内容 -->
    <div v-else>
      <div class="page-header">
        <h1>🗺️ 英语闯关之旅</h1>
        <div class="progress-info">
          <span style="font-size: 1.1em;">当前进度: {{ completedLevels }}/{{ totalLevels }}</span>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${totalLevels > 0 ? (completedLevels / totalLevels) * 100 : 0}%` }"
            ></div>
          </div>
        </div>
      </div>

    <div class="adventure-container">
      <div class="path-container">
        <svg class="path-svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMin meet">
          <!-- 蜿蜒小路路径 -->
          <defs>
            <pattern id="stoneTexture" patternUnits="userSpaceOnUse" width="20" height="20">
              <circle cx="10" cy="10" r="8" fill="#8B7355" opacity="0.3"/>
              <circle cx="5" cy="5" r="3" fill="#A0926B" opacity="0.5"/>
              <circle cx="15" cy="15" r="4" fill="#6B5B4F" opacity="0.4"/>
            </pattern>
          </defs>
          
          <!-- 背景小路 -->
          <path 
            :d="pathData" 
            fill="none" 
            stroke="#D2B48C" 
            stroke-width="120" 
            opacity="0.3"
          />
          
          <!-- 小路边框 -->
          <path 
            :d="pathData" 
            fill="none" 
            stroke="#8B7355" 
            stroke-width="125" 
            opacity="0.5"
          />
        </svg>

        <!-- 关卡石板 -->
        <div 
          v-for="(level, index) in levels" 
          :key="level.id"
          class="level-stone"
          :class="[
            `level-${level.id}`,
            level.difficulty,
            { 
              'unlocked': level.unlocked, 
              'completed': level.completed,
              'current': isCurrentLevel(level)
            }
          ]"
          :style="getLevelPosition(index)"
          @click="handleLevelClick(level)"
        >
          <div class="stone-content">
            <div class="level-icon">{{ level.icon }}</div>
            <div class="level-number">{{ level.id }}</div>
            <div class="level-title">{{ level.title }}</div>
            <div class="level-description">{{ level.description }}</div>
            
            <!-- 锁定状态 -->
            <div v-if="!level.unlocked" class="locked-overlay">
              <i class="lock-icon">🔒</i>
            </div>
            
            <!-- 完成状态 -->
            <div v-if="level.completed" class="completed-overlay">
              <i class="check-icon">✅</i>
            </div>
          </div>

          <!-- 宝箱 -->
          <div 
            v-if="level.hasChest" 
            class="treasure-chest"
            :class="{ 'opened': isChestOpenedLocal(level.id) }"
            @click.stop="openChest(level.id)"
          >
            {{ isChestOpenedLocal(level.id) ? '📂' : '🎁' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 宝箱奖励弹窗 -->
    <div v-if="showChestModal" class="chest-modal-overlay" @click="closeChestModal">
      <div class="chest-modal" @click.stop>
        <h3>🎉 恭喜获得奖励！</h3>
        <div class="rewards-list">
          <div 
            v-for="reward in currentChestRewards" 
            :key="reward"
            class="reward-item"
          >
            {{ reward }}
          </div>
        </div>
        <button class="claim-button" @click="closeChestModal">领取奖励</button>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  getAllAdventures,
  getAllTreasures,
  getUserAdventureProgress,
  getUserOpenedTreasures,
  completeAdventure,
  openTreasure
} from '../api/adventure'
import { setRefreshCallback } from '../utils/localProgress'

const router = useRouter()

// 返回主页方法
const goHome = () => {
  router.push('/user_center')
}

// 响应式数据
const adventures = ref([])
const treasures = ref([])
const userProgress = ref([])
const userTreasures = ref([])
const showChestModal = ref(false)
const currentChestRewards = ref([])
const loading = ref(true)
const userId = ref(0)

// 获取用户ID
const getUserId = () => {
  console.error('🔍🔍🔍 getUserId 函数被调用')
  try {
    const userData = localStorage.getItem('user')
    console.error('🔍 localStorage中的user数据:', userData)
    
    if (userData) {
      const parsedData = JSON.parse(userData)
      console.error('🔍 解析后的用户数据:', parsedData)
      const id = parsedData.Id || parsedData.id || 0
      console.error('🔍 最终提取的用户ID:', id, '类型:', typeof id)
      return id
    }
  } catch (error) {
    console.error('❌ 获取用户ID失败:', error)
  }
  console.error('🔍 返回默认用户ID: 0')
  return 0
}

// 计算属性
const totalLevels = computed(() => adventures.value.length)
const completedLevels = computed(() => {
  return userProgress.value.filter(progress => progress.status === 'completed').length
})

// 转换后端数据为前端使用的格式
const levels = computed(() => {
  console.log('🎯 计算属性 levels 被触发')
  console.log('📊 adventures.value:', adventures.value.length, '个关卡')
  console.log('📊 userProgress.value:', userProgress.value.length, '个进度记录')
  
  const result = adventures.value.map(adventure => {
    const progress = userProgress.value.find(p => p.adventureId === adventure.id)
    const routeParams = adventure.routeParams ? JSON.parse(adventure.routeParams) : {}
    
    const levelData = {
      id: adventure.levelNumber,
      type: adventure.type,
      title: adventure.title,
      description: adventure.description,
      target: adventure.targetValue,
      route: adventure.routePath,
      difficulty: adventure.difficulty,
      icon: adventure.icon,
      unlocked: progress ? progress.status !== 'locked' : adventure.levelNumber === 1,
      completed: progress ? progress.status === 'completed' : false,
      hasChest: treasures.value.some(t => t.levelNumber === adventure.levelNumber),
      ...routeParams
    }
    
    // 详细日志每个关卡的状态计算
    if (adventure.levelNumber <= 3) { // 只打印前3个关卡避免日志过多
      console.log(`🎮 关卡 ${adventure.levelNumber}:`, {
        adventureId: adventure.id,
        progress: progress,
        unlocked: levelData.unlocked,
        completed: levelData.completed
      })
    }
    
    return levelData
  }).sort((a, b) => a.id - b.id)
  
  console.log('🎯 计算属性 levels 计算完成，共', result.length, '个关卡')
  return result
})

const chests = computed(() => {
  return treasures.value.map(treasure => {
    const userTreasure = userTreasures.value.find(ut => ut.treasureId === treasure.id)
    const rewards = treasure.rewards ? JSON.parse(treasure.rewards) : {}
    
    return {
      id: treasure.id,
      afterLevel: treasure.levelNumber,
      rewards: Array.isArray(rewards) ? rewards : Object.values(rewards),
      opened: !!userTreasure
    }
  })
})

// 蜿蜒小路的SVG路径数据
const pathData = computed(() => {
  const points = []
  const levels = 15
  const containerWidth = 800
  const containerHeight = 1200 // 恢复原来的高度
  
  for (let i = 0; i < levels; i++) {
    const progress = i / (levels - 1)
    const y = progress * (containerHeight - 100) + 50
    
    // 恢复原来的简单路径逻辑
    let x
    if (i % 4 === 0) x = containerWidth * 0.2
    else if (i % 4 === 1) x = containerWidth * 0.5
    else if (i % 4 === 2) x = containerWidth * 0.8
    else x = containerWidth * 0.5
    
    points.push(`${x},${y}`)
  }
  
  // 生成更平滑的曲线路径，增加控制点的复杂度
  let path = `M ${points[0]}`
  for (let i = 1; i < points.length; i++) {
    const [prevX, prevY] = points[i-1].split(',').map(Number)
    const [currentX, currentY] = points[i].split(',').map(Number)
    
    // 增加控制点的偏移量，让曲线更加曲折
    const controlOffset = 0.4
    const cpx1 = prevX + (currentX - prevX) * controlOffset + Math.sin(i * 0.5) * 30
    const cpy1 = prevY + (currentY - prevY) * controlOffset
    const cpx2 = prevX + (currentX - prevX) * (1 - controlOffset) + Math.cos(i * 0.7) * 25
    const cpy2 = prevY + (currentY - prevY) * (1 - controlOffset)
    
    path += ` C ${cpx1},${cpy1} ${cpx2},${cpy2} ${currentX},${currentY}`
  }
  
  return path
})

// 获取关卡位置
const getLevelPosition = (index) => {
  const containerWidth = 800
  const containerHeight = 1200
  const progress = index / (levels.value.length - 1)
  const y = progress * (containerHeight - 100) + 50
  
  let x
  if (index % 4 === 0) x = containerWidth * 0.2
  else if (index % 4 === 1) x = containerWidth * 0.5
  else if (index % 4 === 2) x = containerWidth * 0.8
  else x = containerWidth * 0.5
  
  return {
    position: 'absolute',
    left: `${(x / containerWidth) * 100}%`,
    top: `${(y / containerHeight) * 100}%`,
    transform: 'translate(-50%, -50%)'
  }
}

// 判断是否为当前关卡
const isCurrentLevel = (level) => {
  const progress = userProgress.value.find(p => p.adventureId === adventures.value.find(a => a.levelNumber === level.id)?.id)
  return progress ? progress.status === 'unlocked' : level.id === 1
}

// 判断宝箱是否已开启
const isChestOpenedLocal = (levelId) => {
  const treasure = treasures.value.find(t => t.levelNumber === levelId)
  if (!treasure) return false
  return userTreasures.value.some(ut => ut.treasureId === treasure.id)
}

// 处理关卡点击
const handleLevelClick = async (level) => {
  const adventure = adventures.value.find(a => a.levelNumber === level.id)
  if (!adventure) return
  
  const progress = userProgress.value.find(p => p.adventureId === adventure.id)
  const status = progress ? progress.status : (level.id === 1 ? 'unlocked' : 'locked')
  
  if (status === 'locked') {
    ElMessage.warning('请先完成前面的关卡！')
    return
  }
  
  if (status === 'completed') {
    ElMessage.info('该关卡已完成！')
    return
  }
  
  try {
    // 跳转到对应页面
    const routeParams = adventure.routeParams ? JSON.parse(adventure.routeParams) : {}
    await router.push({
      path: adventure.routePath,
      query: { 
        levelId: level.id,
        target: adventure.targetValue,
        type: adventure.type,
        ...routeParams
      }
    })
  } catch (error) {
    console.error('路由跳转失败:', error)
    ElMessage.error('跳转失败，请重试')
  }
}

// 开启宝箱
const openChest = async (levelId) => {
  const treasure = treasures.value.find(t => t.levelNumber === levelId)
  if (!treasure) return
  
  // 检查宝箱是否已开启
  if (userTreasures.value.some(ut => ut.treasureId === treasure.id)) {
    ElMessage.info('宝箱已经开启过了！')
    return
  }
  
  // 检查对应关卡是否完成
  const adventure = adventures.value.find(a => a.levelNumber === levelId)
  if (!adventure) return
  
  const progress = userProgress.value.find(p => p.adventureId === adventure.id)
  if (!progress || progress.status !== 'completed') {
    ElMessage.warning('请先完成该关卡！')
    return
  }
  
  try {
    // 调用后端API开启宝箱
    const result = await openTreasure(userId.value, treasure.id)
    if (result.success) {
      // 更新本地状态
      userTreasures.value.push({
        id: Date.now(), // 临时ID
        userId: userId.value,
        treasureId: treasure.id,
        openedAt: new Date().toISOString(),
        rewardsReceived: JSON.stringify(result.rewards)
      })
      
      // 显示奖励弹窗
      const rewards = treasure.rewards ? JSON.parse(treasure.rewards) : {}
      currentChestRewards.value = Array.isArray(rewards) ? rewards : Object.values(rewards)
      showChestModal.value = true
      
      ElMessage.success('宝箱开启成功！')
    }
  } catch (error) {
    console.error('开启宝箱失败:', error)
    ElMessage.error('开启宝箱失败，请重试')
  }
}

// 关闭宝箱弹窗
const closeChestModal = () => {
  showChestModal.value = false
  currentChestRewards.value = []
}

// 完成关卡的方法（供其他页面调用）
const completeLevelLocal = async (levelId, data = {}) => {
  try {
    const adventure = adventures.value.find(a => a.levelNumber === levelId)
    if (!adventure) {
      console.error('找不到对应的关卡:', levelId)
      return false
    }
    
    // 调用后端API完成关卡
    const result = await completeAdventure(userId.value, adventure.id, data)
    if (result.success) {
      // 重新加载用户进度
      await loadUserProgress()
      
      ElMessage.success(`恭喜完成关卡：${adventure.title}！`)
      return true
    }
  } catch (error) {
    console.error('完成关卡失败:', error)
    ElMessage.error('完成关卡失败，请重试')
  }
  return false
}

// 加载所有数据
const loadAllData = async () => {
  console.error('🚨🚨🚨 LOADALLDATA 开始执行 🚨🚨🚨')
  
  try {
    loading.value = true
    
    console.error('📦 开始并行加载基础数据...')
    // 并行加载基础数据
    const [adventuresData, treasuresData] = await Promise.all([
      getAllAdventures(),
      getAllTreasures()
    ])
    
    console.error('✅ 基础数据加载完成')
    console.error('- 关卡数据:', adventuresData.length, '个')
    console.error('- 宝箱数据:', treasuresData.length, '个')
    
    adventures.value = adventuresData
    treasures.value = treasuresData
    
    console.error('🔍 检查用户ID状态:', {
      userId: userId.value,
      type: typeof userId.value,
      isValid: userId.value > 0
    })
    
    // // 如果用户已登录，加载用户相关数据
    // if (userId.value > 0) {
    //   console.error('✅ 用户ID有效，即将调用loadUserProgress')
    //   await loadUserProgress()
    //   console.error('✅ loadUserProgress调用完毕')
    // } else {
    //     console.error("用户ID：", userId.value)
    //   console.error('❌ 用户ID无效，设置默认进度')
    //   // 未登录用户，设置默认进度（第一关解锁）
    //   userProgress.value = [{
    //     id: 0,
    //     userId: 0,
    //     adventureId: adventuresData[0]?.id || 1,
    //     status: 'unlocked',
    //     attempts: 0
    //   }]
    // }
    console.error('✅ 用户ID有效，即将调用loadUserProgress')
    await loadUserProgress()
    console.error('✅ loadUserProgress调用完毕')
  } catch (error) {
    console.error('❌❌❌ LOADALLDATA 发生错误 ❌❌❌')
    console.error('错误详情:', error)
    console.error('错误消息:', error.message)
    console.error('错误堆栈:', error.stack)
    ElMessage.error('加载数据失败，请刷新页面重试')
  } finally {
    loading.value = false
    console.error('🔚 LOADALLDATA 执行完毕，loading设为false')
  }
}

// 加载用户进度
const loadUserProgress = async () => {
  console.error('�🚀🚀 LOADUSERPROGRESS 开始执行 🚀🚀🚀')
  console.error('📊 当前用户ID:', userId.value)
  console.error('📊 用户ID类型:', typeof userId.value)
  console.error('📊 用户ID是否有效:', userId.value > 0)
  
  try {
    console.error('📡 准备调用后端API获取用户进度数据...')
    console.error('📡 即将并行调用两个API:')
    console.error('- getUserAdventureProgress(userId:', userId.value, ')')
    console.error('- getUserOpenedTreasures(userId:', userId.value, ')')
    
    const [progressData, treasureData] = await Promise.all([
      getUserAdventureProgress(userId.value),
      getUserOpenedTreasures(userId.value)
    ])
    
    console.error('✅ API调用完成，分析返回数据:')
    console.error('📋 后端返回的进度数据:')
    console.error('- 数据类型:', typeof progressData)
    console.error('- 数据长度:', Array.isArray(progressData) ? progressData.length : 'Not Array')
    console.error('- 原始数据:', JSON.stringify(progressData, null, 2))
    
    console.error('📋 后端返回的宝箱数据:')
    console.error('- 数据类型:', typeof treasureData)
    console.error('- 数据长度:', Array.isArray(treasureData) ? treasureData.length : 'Not Array')
    console.error('- 原始数据:', JSON.stringify(treasureData, null, 2))
    
    console.error('📋 更新前的前端进度数据:', JSON.stringify(userProgress.value, null, 2))
    console.error('📋 更新前的前端宝箱数据:', JSON.stringify(userTreasures.value, null, 2))
    
    // 强制更新数据
    console.error('🔄 开始强制更新数据...')
    userProgress.value = [...progressData]
    userTreasures.value = [...treasureData]
    
    console.error('✅ 数据更新完成')
    console.error('📋 更新后的前端进度数据:', JSON.stringify(userProgress.value, null, 2))
    console.error('📋 更新后的前端宝箱数据:', JSON.stringify(userTreasures.value, null, 2))
    
    // 延迟一点时间确保响应式更新完成
    setTimeout(() => {
      console.error('🔍 验证响应式更新结果:')
      console.error('- 当前adventures数据:', adventures.value.length, '个关卡')
      console.error('- 当前userProgress数据:', userProgress.value.length, '个进度记录')
      console.error('- 计算属性levels结果:', levels.value.map(l => ({
        id: l.id, 
        name: l.name,
        unlocked: l.unlocked, 
        completed: l.completed,
        status: l.status
      })))
      console.error('🎯 详细关卡状态分析:')
      levels.value.forEach(level => {
        console.error(`关卡${level.id}: ${level.name} - 解锁:${level.unlocked} 完成:${level.completed} 状态:${level.status}`)
      })
    }, 100)
    
  } catch (error) {
    console.error('❌❌❌ LOADUSERPROGRESS 发生错误 ❌❌❌')
    console.error('错误类型:', error.constructor?.name)
    console.error('错误消息:', error.message)
    console.error('错误响应:', error.response?.data)
    console.error('错误状态码:', error.response?.status)
    console.error('完整错误对象:', error)
    console.error('错误堆栈:', error.stack)
    
    // 设置默认进度
    console.error('🔧 设置默认进度数据...')
    userProgress.value = adventures.value.length > 0 ? [{
      id: 0,
      userId: userId.value,
      adventureId: adventures.value[0].id,
      status: 'unlocked',
      attempts: 0
    }] : []
    userTreasures.value = []
    
    console.error('📋 默认进度设置完成:', JSON.stringify(userProgress.value, null, 2))
  }
  
  console.error('🔚 LOADUSERPROGRESS 执行完毕')
}

// 暴露方法供外部调用
defineExpose({
  completeLevel: completeLevelLocal,
  refreshProgress: loadUserProgress,
  // 添加手动刷新方法用于调试
  forceRefresh: () => {
    console.log('🔧 手动触发数据刷新')
    return loadUserProgress()
  }
})

// 组件挂载时初始化
onMounted(async () => {
  console.log('🚀 AdventurePath 组件开始挂载')
  
  // 获取用户ID
  userId.value = getUserId()
  console.log('👤 获取用户ID:', userId.value)
  
  // 注册刷新回调函数
  setRefreshCallback(loadUserProgress)
  console.log('🔗 已注册数据刷新回调函数')
  
  // 加载所有数据
  console.log('📦 开始加载所有数据...')
  await loadAllData()
  console.log('✅ 所有数据加载完成')
  
  // 最终验证
  setTimeout(() => {
    console.log('🔍 最终数据状态验证:')
    console.log('- 用户ID:', userId.value)
    console.log('- 关卡数据:', adventures.value.length, '个')
    console.log('- 用户进度:', userProgress.value.length, '个')
    console.log('- 计算后的关卡状态:', levels.value.slice(0, 5).map(l => ({
      id: l.id,
      title: l.title, 
      unlocked: l.unlocked,
      completed: l.completed
    })))
  }, 500)
})
</script>

<style scoped>
.adventure-page {
  width: 100vw;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow-y: auto;
  box-sizing: border-box;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 80vh;
  color: white;
}

.loading-spinner {
  width: 80px;
  height: 80px;
  border: 6px solid rgba(255, 255, 255, 0.3);
  border-top: 6px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 30px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.page-header {
  text-align: center;
  color: white;
  margin-bottom: 40px;
  padding: 20px 0;
}

.page-header h1 {
  font-size: 3.5em;
  margin-bottom: 25px;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.4);
  font-weight: 700;
  letter-spacing: 2px;
}

.progress-info {
  max-width: 500px;
  margin: 0 auto;
  font-size: 1.2em;
}

.progress-bar {
  width: 100%;
  height: 25px;
  background: rgba(255,255,255,0.3);
  border-radius: 15px;
  overflow: hidden;
  margin-top: 15px;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #8BC34A);
  transition: width 0.5s ease;
  box-shadow: 0 0 10px rgba(76, 175, 80, 0.5);
}

.adventure-container {
  max-width: 1000px;
  margin: 0 auto;
  position: relative;
  padding: 20px;
}

.path-container {
  position: relative;
  width: 100%;
  height: 1400px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.path-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.level-stone {
  width: 150px;
  height: 100px;
  background: linear-gradient(145deg, #f0f0f0, #d0d0d0);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 
    0 12px 24px rgba(0,0,0,0.25),
    inset 0 3px 6px rgba(255,255,255,0.3);
  z-index: 2;
  border: 4px solid #999;
  backdrop-filter: blur(5px);
}

.level-stone:hover {
  transform: translate(-50%, -50%) scale(1.15);
  box-shadow: 
    0 16px 32px rgba(0,0,0,0.35),
    inset 0 3px 6px rgba(255,255,255,0.4);
}

.level-stone.unlocked {
  background: linear-gradient(145deg, #e8f5e8, #c8e6c9);
  border-color: #4CAF50;
  animation: glow 2s ease-in-out infinite alternate;
  box-shadow: 
    0 12px 24px rgba(76, 175, 80, 0.3),
    inset 0 3px 6px rgba(255,255,255,0.4);
}

.level-stone.completed {
  background: linear-gradient(145deg, #fff3e0, #ffcc02);
  border-color: #FF9800;
  box-shadow: 
    0 12px 24px rgba(255, 152, 0, 0.3),
    inset 0 3px 6px rgba(255,255,255,0.4);
}

.level-stone.current {
  background: linear-gradient(145deg, #e3f2fd, #2196f3);
  border-color: #2196F3;
  animation: pulse 1.5s ease-in-out infinite;
  box-shadow: 
    0 12px 24px rgba(33, 150, 243, 0.4),
    inset 0 3px 6px rgba(255,255,255,0.4);
}

.level-stone.easy {
  border-left: 6px solid #4CAF50;
}

.level-stone.medium {
  border-left: 6px solid #FF9800;
}

.level-stone.hard {
  border-left: 6px solid #f44336;
}

.level-stone.expert {
  border-left: 6px solid #9C27B0;
}

@keyframes glow {
  from { 
    box-shadow: 0 12px 24px rgba(76, 175, 80, 0.3),
                inset 0 3px 6px rgba(255,255,255,0.4);
  }
  to { 
    box-shadow: 0 12px 24px rgba(76, 175, 80, 0.6),
                inset 0 3px 6px rgba(255,255,255,0.5);
  }
}

@keyframes pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.08); }
}

.stone-content {
  padding: 12px;
  text-align: center;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
}

.level-icon {
  font-size: 32px;
  margin-bottom: 6px;
  filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));
  position: relative;
  z-index: 10;
}

.level-number {
  font-size: 22px;
  font-weight: 900;
  color: #ffffff !important;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.8), 
               -2px -2px 4px rgba(0, 0, 0, 0.6),
               2px -2px 4px rgba(0, 0, 0, 0.6),
               -2px 2px 4px rgba(0, 0, 0, 0.6),
               0 0 8px rgba(0, 0, 0, 0.9);
  margin-bottom: 4px;
  letter-spacing: 1px;
  position: relative;
  z-index: 10;
}

.level-title {
  font-size: 13px;
  font-weight: 700;
  color: #ffffff !important;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.9),
               -1px -1px 3px rgba(0, 0, 0, 0.7),
               0 0 6px rgba(0, 0, 0, 0.8);
  line-height: 1.2;
  margin-bottom: 3px;
  letter-spacing: 0.5px;
  position: relative;
  z-index: 10;
}

.level-description {
  font-size: 11px;
  color: #ffffff !important;
  text-shadow: 2px 2px 3px rgba(0, 0, 0, 0.9),
               -1px -1px 2px rgba(0, 0, 0, 0.7);
  line-height: 1.2;
  font-weight: 500;
  position: relative;
  z-index: 10;
}

.locked-overlay, .completed-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0,0,0,0.8);
  backdrop-filter: blur(3px);
  z-index: 5;
}

.lock-icon, .check-icon {
  font-size: 32px;
  filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));
}

.treasure-chest {
  position: absolute;
  top: -20px;
  right: -20px;
  width: 40px;
  height: 40px;
  background: linear-gradient(145deg, #ffd700, #ffed4a);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 24px;
  border: 3px solid #ff6b6b;
  transition: all 0.3s ease;
  z-index: 3;
  box-shadow: 0 4px 8px rgba(0,0,0,0.3);
}

.treasure-chest:hover {
  transform: scale(1.15);
  animation: bounce 0.5s ease-in-out;
  box-shadow: 0 6px 12px rgba(0,0,0,0.4);
}

.treasure-chest.opened {
  background: linear-gradient(145deg, #c0c0c0, #a0a0a0);
  border-color: #666;
}

@keyframes bounce {
  0%, 100% { transform: scale(1.15) translateY(0); }
  50% { transform: scale(1.15) translateY(-8px); }
}

.chest-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.chest-modal {
  background: linear-gradient(135deg, #ffffff, #f8f9fa);
  padding: 40px;
  border-radius: 25px;
  max-width: 500px;
  width: 90%;
  text-align: center;
  box-shadow: 0 25px 50px rgba(0,0,0,0.4);
  border: 2px solid rgba(255,255,255,0.3);
}

.chest-modal h3 {
  color: #333;
  margin-bottom: 25px;
  font-size: 28px;
  font-weight: 700;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
}

.rewards-list {
  margin-bottom: 30px;
}

.reward-item {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 10px 15px;
  margin: 8px 0;
  border-radius: 25px;
  font-weight: 500;
}

.claim-button {
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  border: none;
  padding: 15px 35px;
  border-radius: 30px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.claim-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(76, 175, 80, 0.4);
  background: linear-gradient(135deg, #45a049, #4CAF50);
}

/* 添加全屏返回按钮样式 */
.back-to-home {
  position: fixed;
  top: 20px;
  left: 20px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 12px 20px;
  border-radius: 50px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  z-index: 1000;
}

.back-to-home:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .adventure-page {
    padding: 20px;
  }
  
  .page-header h1 {
    font-size: 2.5em;
  }
  
  .adventure-container {
    max-width: 100%;
    padding: 10px;
  }
  
  .path-container {
    height: 1000px;
  }
  
  .level-stone {
    width: 120px;
    height: 80px;
  }
  
  .level-icon {
    font-size: 24px;
  }
  
  .level-number {
    font-size: 18px;
    color: #ffffff !important;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  }
  
  .level-title {
    font-size: 11px;
    color: #ffffff !important;
    text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.8);
  }
  
  .level-description {
    font-size: 9px;
    color: #ffffff !important;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  }
  
  .treasure-chest {
    width: 35px;
    height: 35px;
    font-size: 20px;
    top: -18px;
    right: -18px;
  }
  
  .chest-modal {
    padding: 30px;
    max-width: 90%;
  }
  
  .chest-modal h3 {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 2em;
  }
  
  .level-stone {
    width: 100px;
    height: 70px;
  }
  
  .level-number {
    font-size: 16px;
  }
  
  .level-title {
    font-size: 10px;
  }
  
  .treasure-chest {
    width: 30px;
    height: 30px;
    font-size: 18px;
  }
}
</style>
