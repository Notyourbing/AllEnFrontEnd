import axios from 'axios'

/**
 * 根据图片中的API路径实现
 * @param {number} id 
 * @returns {Promise<StudyPlanDetail>}
 */
export const getStudyPlanById = async (id) => {
  try {
    const response = await axios.get(`/api/StudyPlan/get-by-id/${id}`)
    return response.data
  } catch (error) {
    console.error(`获取学习计划(ID:${id})详情失败:`, error)
    throw error
  }
}

/**
 * 获取学习计划列表
 * @param {StudyPlanParams} params 
 * @returns {Promise<StudyPlanResponse>}
 */
export const getStudyPlans = async (params = {}) => {
  try {
    const url = new URL('/api/StudyPlan', window.location.origin)
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, value.toString())
      }
    })
    
    const response = await axios.get(url.toString())
    return response.data
  } catch (error) {
    console.error('学习计划列表API请求错误:', error)
    return {
      items: [],
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      pageSize: 8,
      hasPreviousPage: false,
      hasNextPage: false
    }
  }
}

/**
 * 获取随机推荐的学习计划
 * @param {number} [count=3]
 * @returns {Promise<StudyPlan[]>}
 */
export const getRandomStudyPlans = async (count = 3) => {
  try {
    const response = await getStudyPlans({ pageSize: 1000 })
    const shuffled = [...response.items].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, count)
  } catch (error) {
    console.error('获取随机推荐学习计划失败:', error)
    return []
  }
}