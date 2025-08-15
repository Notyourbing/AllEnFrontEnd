import axios from 'axios'

// Adventure API 相关接口类型定义
export interface Adventure {
  id: number
  levelNumber: number
  title: string
  description: string
  type: 'vocabulary' | 'reading' | 'listening' | 'speaking' | 'comprehensive'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  targetType: string
  targetValue: number
  routePath: string
  routeParams: string
  icon: string
  rewardExp: number
  rewardCoins: number
  isActive: boolean
}

export interface AdventureTreasure {
  id: number
  levelNumber: number
  title: string
  description: string
  rewards: string // JSON string
  icon: string
  isActive: boolean
}

export interface UserAdventureProgress {
  id: number
  userId: number
  adventureId: number
  status: 'locked' | 'unlocked' | 'completed'
  score?: number
  completionTime?: number
  attempts: number
  bestScore?: number
  completedAt?: string
  firstAttemptAt?: string
}

export interface UserAdventureTreasure {
  id: number
  userId: number
  treasureId: number
  openedAt: string
  rewardsReceived: string // JSON string
}

// API 接口函数

/**
 * 获取所有关卡信息
 */
export const getAllAdventures = async (): Promise<Adventure[]> => {
  try {
    const response = await axios.get('https://localhost:7071/api/Adventure')
    return response.data
  } catch (error) {
    console.error('获取关卡信息失败:', error)
    throw error
  }
}

/**
 * 获取所有宝箱信息
 */
export const getAllTreasures = async (): Promise<AdventureTreasure[]> => {
  try {
    const response = await axios.get('https://localhost:7071/api/AdventureTreasure')
    return response.data
  } catch (error) {
    console.error('获取宝箱信息失败:', error)
    throw error
  }
}

/**
 * 获取用户关卡进度
 */
export const getUserAdventureProgress = async (userId: number): Promise<UserAdventureProgress[]> => {
  try {
    const response = await axios.get(`https://localhost:7071/api/UserAdventure/${userId}`)
    return response.data
  } catch (error) {
    console.error('获取用户关卡进度失败:', error)
    throw error
  }
}

/**
 * 完成关卡
 */
export const completeAdventure = async (
  userId: number, 
  adventureId: number, 
  data: {
    score?: number
    completionTime?: number
  }
): Promise<{ success: boolean, rewards?: any }> => {
  try {
    const response = await axios.post(`https://localhost:7071/api/UserAdventure/${userId}/${adventureId}/complete`, data)
    return response.data
  } catch (error) {
    console.error('完成关卡失败:', error)
    throw error
  }
}

/**
 * 获取用户已开启的宝箱
 */
export const getUserOpenedTreasures = async (userId: number): Promise<UserAdventureTreasure[]> => {
  try {
    const response = await axios.get(`https://localhost:7071/api/UserAdventureTreasure/${userId}`)
    return response.data || []
  } catch (error: any) {
    console.error('获取用户宝箱信息失败:', error)
    // 如果接口不存在或发生错误，返回空数组作为默认值
    if (error.response?.status === 404) {
      console.warn('宝箱接口不存在(404)，返回空数组')
    } else {
      console.warn(`宝箱接口错误(${error.response?.status || 'unknown'})，返回空数组`)
    }
    return []
  }
}

/**
 * 开启宝箱
 */
export const openTreasure = async (
  userId: number, 
  treasureId: number
): Promise<{ success: boolean, rewards: any }> => {
  try {
    const response = await axios.post(`https://localhost:7071/api/UserAdventureTreasure/${userId}/${treasureId}/open`)
    return response.data
  } catch (error) {
    console.error('开启宝箱失败:', error)
    throw error
  }
}

/**
 * 更新用户关卡状态
 */
export const updateUserAdventureStatus = async (
  userId: number,
  adventureId: number,
  status: 'locked' | 'unlocked' | 'completed'
): Promise<{ success: boolean }> => {
  try {
    console.log(`调用API更新关卡状态: userId=${userId}, adventureId=${adventureId}, status=${status}`)
    const response = await axios.put(
      `https://localhost:7071/api/UserAdventure/${userId}/${adventureId}`,
      JSON.stringify(status),
      {
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json'
        }
      }
    )
    console.log('API响应:', response.data)
    return { success: true }
  } catch (error) {
    console.error('更新关卡状态失败:', error)
    throw error
  }
}
