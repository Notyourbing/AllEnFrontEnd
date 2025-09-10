<template>
  <div class="shell">
    <!-- 左侧：好友列表 -->
    <section class="sidebar card">
      <header class="side-header">
        <div>
          <h2>我的好友</h2>
          <p class="muted">管理好友、处理请求、快速添加。</p>
        </div>
        <el-button type="primary" round @click="showAddDialog = true">+ 添加好友</el-button>
      </header>

      <div class="toolbar">
        <el-input
          v-model="searchQuery"
          placeholder="搜索好友（昵称或ID）"
          class="round-input"
          clearable
        >
          <template #prefix>🔎</template>
        </el-input>
      </div>

      <el-tabs v-model="activeTab" class="round-tabs">
        <el-tab-pane label="好友列表" name="friends">
          <el-empty v-if="!filteredFriends.length" description="暂无好友，去添加一个吧～" />
          <div v-else class="friend-list">
            <div
              v-for="f in filteredFriends"
              :key="f.friendsId"
              class="friend-row"
              :class="{ active: selectedFriend && selectedFriend.friendsId === f.friendsId }"
              @click="selectFriend(f)"
            >
              <el-avatar :size="48" :src="f.friendAvatarUrl" />
              <div class="meta">
                <div class="name">{{ f.friendUserName || f.friendsUserId }}</div>
                <div class="sub">添加时间：{{ formatDate(f.createdAt) }}</div>
              </div>
              <el-popconfirm
                title="确定删除这个好友吗？"
                confirm-button-text="删除"
                cancel-button-text="取消"
                confirm-button-type="danger"
                @confirm.stop="removeFriend(f.friendsId)"
              >
                <template #reference>
                  <el-button class="pill danger" @click.stop>删</el-button>
                </template>
              </el-popconfirm>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="好友请求" name="requests">
          <el-empty v-if="!friendRequests.length" description="暂无好友请求" />
          <div v-else class="request-list">
            <div v-for="r in friendRequests" :key="r.friendsId" class="request-row">
              <div class="who">
                <el-avatar :size="44" :src="r.friendAvatarUrl" />
                <div class="who-meta">
                  <div class="name">{{ r.friendUserName || '未知用户' }}</div>
                  <div class="sub">请求时间：{{ formatDate(r.createdAt) }}</div>
                </div>
              </div>
              <div class="ops">
                <el-button type="primary" round @click="respondRequest(r.userId, true)">接受</el-button>
                <el-button type="danger" round @click="respondRequest(r.userId, false)">拒绝</el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </section>

    <!-- 右侧：朋友圈面板 -->
    <section class="chat card">
      <header class="chat-header">
        <template v-if="selectedFriend">
          <div class="chat-peer">
            <el-avatar :size="44" :src="selectedFriend.friendAvatarUrl" />
            <div class="peer-meta">
              <div class="name">{{ selectedFriend.friendUserName || selectedFriend.friendsUserId }}</div>
              <div class="sub">{{ selectedFriend.friendUserName || selectedFriend.friendsUserId }}的朋友圈</div>
            </div>
          </div>
          <div class="chat-actions">
            <el-button class="pill" @click="refreshFriendPosts" :loading="loadingPosts">刷新</el-button>
          </div>
        </template>
        <template v-else>
          <div class="chat-empty-title">朋友圈</div>
        </template>
      </header>

      <main class="chat-body">
        <el-empty
          v-if="!selectedFriend"
          description="从左侧选择一个好友，查看TA的朋友圈动态"
        />
        <div v-else class="friend-posts-container">
          <div v-if="friendPosts.length > 0" class="posts-list" v-loading="loadingPosts">
            <div v-for="post in friendPosts" :key="post.id" class="post-item">
              <div class="post-header">
                <el-avatar :size="40" :src="selectedFriend.friendAvatarUrl" />
                <div class="user-info">
                  <h4>{{ selectedFriend.friendUserName || selectedFriend.friendsUserId }}</h4>
                  <span class="post-time">{{ formatPostTime(post.createdAt) }}</span>
                </div>
              </div>
              
              <div class="post-content">
                <div v-if="post.content" class="post-text">{{ post.content }}</div>
                <div v-if="post.imageUrl" class="post-image">
                  <el-image 
                    :src="post.imageUrl" 
                    fit="cover"
                    :preview-src-list="[post.imageUrl]"
                    style="max-width: 100%; border-radius: 6px;"
                  />
                </div>
              </div>

              <div class="post-footer">
                <div class="post-stats">
                  <span @click="toggleComments(post)" class="clickable-stat">
                    {{ post.likesCount || 0 }} 点赞
                  </span>
                  <span @click="toggleComments(post)" class="clickable-stat">
                    {{ post.commentsCount || 0 }} 评论
                  </span>
                </div>
                <div class="action-buttons">
                  <button 
                    class="like-button" 
                    :class="{ liked: post.isLiked }" 
                    @click="toggleLike(post)"
                    :disabled="post.liking"
                  >
                    ♥ 点赞
                  </button>
                  <button 
                    class="comment-button" 
                    @click="toggleComments(post)"
                  >
                    💬 {{ post.showComments ? '收起评论' : '评论' }}
                  </button>
                </div>
              </div>
               <!-- 新增：评论区域 -->
              <div v-if="post.showComments" class="comments-section">
                <!-- 评论列表 -->
                <div v-if="post.comments && post.comments.length > 0" class="comments-list">
                  <div 
                    v-for="comment in post.comments" 
                    :key="comment.id"
                    class="comment-item"
                  >
                    <div class="comment-header">
                      <el-avatar :size="20" :src="comment.avatarUrl" class="comment-avatar" />
                      <div class="comment-body">
                        <div class="comment-first-line">
                          <span class="comment-user">{{ comment.username || '匿名用户' }}:</span>
                          <div class="comment-right">
                            <span class="comment-time">{{ formatPostTime(comment.createdAt) }}</span>
                          </div>
                        </div>
                        <div class="comment-content">{{ comment.content || '内容为空' }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else-if="post.commentsLoaded" class="no-comments">
                  暂无评论
                </div>
                <div v-else class="loading-comments">
                  正在加载评论...
                </div>

                <!-- 评论输入框 -->
                <div class="comment-input">
                  <el-input
                    v-model="post.newComment"
                    placeholder="写评论..."
                    @keyup.enter="addComment(post)"
                  />
                  <el-button @click="addComment(post)" type="primary" size="small">
                    发送
                  </el-button>
                </div>
              </div>
            </div>
          </div>
          <el-empty 
            v-else-if="!loadingPosts" 
            description="这位好友还没有发布任何动态"
          />
        </div>
      </main>
    </section>

    <!-- 添加好友弹窗 -->
    <el-dialog v-model="showAddDialog" width="640px" class="round-dialog" :close-on-click-modal="false">
      <template #header><div class="dialog-title">添加好友</div></template>
      <div class="add-box">
        <div class="search-row">
          <el-input
            v-model="addKeyword"
            placeholder="按昵称或ID搜索用户"
            class="round-input"
            @keyup.enter="searchUsers"
          >
            <template #prefix>🔎</template>
          </el-input>
          <el-button type="primary" round @click="searchUsers">搜索</el-button>
          <el-button text @click="resetSearch">重置</el-button>
        </div>
        <div class="results inner-card" v-loading="searchLoading">
          <el-empty v-if="!searchLoading && !searchResults.length" description="输入关键词后搜索用户" />
          <div v-else class="result-list">
            <div v-for="u in searchResults" :key="u.userId" class="result-item">
              <el-avatar :size="44" :src="u.avatar" />
              <div class="result-meta">
                <div class="name">{{ u.name || u.userId }}</div>
                <div class="sub">{{ u.userId }}</div>
              </div>
              <template v-if="alreadyFriends.has(u.userId)">
                <el-tag type="success" round>已是好友</el-tag>
              </template>
              <template v-else-if="sentTo.has(u.userId)">
                <el-tag type="info" round>已发送</el-tag>
              </template>
              <template v-else>
                <el-button type="primary" round @click="sendFriendRequest(u.userId)">添加</el-button>
              </template>
            </div>
          </div>
        </div>
      </div>
      <template #footer><el-button round @click="showAddDialog = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../utils/axios'

// 接口定义
interface FriendRecord {
  friendsId: number
  userId: string
  friendsUserId: string
  friendUserName?: string
  friendAvatarUrl?: string
  status: number
  statusText?: string
  createdAt: string
  updateAt?: string
}

interface RequestItem {
  toUserId: string
}

interface SearchResult {
  userId: string
  name: string
  avatar?: string
}

// API 方法
const FriendsAPI = {
  list: () => api.get<FriendRecord[]>('api/Friends'),
  incoming: () => api.get<FriendRecord[]>('api/Friends/requests'),
  sent: () => api.get<RequestItem[]>('api/Friends/sent-requests'),
  request: (friendsUserId: string) => api.post('api/Friends/request', { friendsUserId }),
  respond: (friendsId: string, status: number) => api.put('api/Friends/status', { friendsId, status }, { headers: { 'Content-Type': 'application/json' } }),
  remove: (friendsId: number) => api.delete(`api/Friends/${friendsId}`),
  getUserPosts: (userId: string) => api.get(`/api/Post/user/${userId}`),
  search: async (nickname: string) => {
    const { data } = await api.get('api/Friends/search-users', { params: { nickname } })
    const normalized: SearchResult[] = data.map((it: any) => ({
      userId: it.friendsId,
      name: it.friendName,
      avatar: it.friendAvatarUrl,
    }))
    return { data: normalized }
  },
}

// 响应式数据
const activeTab = ref<'friends' | 'requests'>('friends')
const searchQuery = ref('')
const friends = ref<FriendRecord[]>([])
const friendRequests = ref<FriendRecord[]>([])
const selectedFriend = ref<FriendRecord | null>(null)
const showAddDialog = ref(false)
const addKeyword = ref('')
const searchResults = ref<SearchResult[]>([])
const searchLoading = ref(false)
const alreadyFriends = ref<Set<string>>(new Set())
const sentTo = ref<Set<string>>(new Set())

// 朋友圈相关数据
const friendPosts = ref<any[]>([])
const loadingPosts = ref(false)

// 计算属性
const filteredFriends = computed(() =>
  friends.value.filter(f => {
    const name = (f.friendsUserId || f.friendUserName || '').toLowerCase()
    return name.includes(searchQuery.value.toLowerCase())
  })
)

// 方法

// 新增：点赞功能
const toggleLike = async (post: any) => {
  if (post.liking) return
  
  post.liking = true
  
  try {
    const token = localStorage.getItem('token')
    const response = await api.post(`/api/Like/${post.id}`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    post.isLiked = !post.isLiked
    
    if (post.isLiked) {
      post.likesCount = (post.likesCount || 0) + 1
      ElMessage.success('点赞成功')
    } else {
      post.likesCount = Math.max((post.likesCount || 0) - 1, 0)
      ElMessage.success('取消点赞')
    }
    
  } catch (error) {
    console.error('点赞失败:', error)
    ElMessage.error('操作失败，请重试')
  } finally {
    post.liking = false
  }
}

// 新增：切换评论显示
const toggleComments = async (post: any) => {
  post.showComments = !post.showComments
  
  // 如果是展开评论且还未加载过评论，则加载评论
  if (post.showComments && !post.commentsLoaded) {
    console.log('开始加载评论，帖子ID:', post.id)
    await loadComments(post)
    post.commentsLoaded = true
  }
}

// 新增：加载评论
const loadComments = async (post: any) => {
  try {
    console.log(`正在加载帖子 ${post.id} 的评论...`)
    const response = await api.get(`/api/Comment/post/${post.id}`)
    
    if (response.data && response.data.success) {
      if (Array.isArray(response.data.data)) {
        // 按时间正序排列（最早的在前面，最新的在后面）
        post.comments = response.data.data.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        post.commentsCount = response.data.data.length
      } else if (response.data.data) {
        post.comments = [response.data.data]
        post.commentsCount = 1
      } else {
        post.comments = []
        post.commentsCount = 0
      }
      post.commentsLoaded = true
    } else {
      post.comments = []
      post.commentsCount = 0
    }
    
  } catch (error) {
    console.error(`加载评论失败:`, error)
    post.comments = []
    post.commentsCount = 0
    if ((error as any).response?.status !== 404) {
      ElMessage.error('加载评论失败')
    }
  }
}

// 新增：添加评论
const addComment = async (post: any) => {
  if (!post.newComment || !post.newComment.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  
  try {
    const token = localStorage.getItem('token')
    
    const response = await api.post('/api/Comment', {
      postId: post.id,
      content: post.newComment.trim()
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.data && response.data.success) {
      // 确保 comments 数组存在
      if (!post.comments) {
        post.comments = []
      }
      
      const newComment = response.data.data
      
      // 添加到最后面（最新的在下面）
      post.comments.push(newComment)
      post.commentsCount = (post.commentsCount || 0) + 1
      post.newComment = ''
      post.commentsLoaded = true
      
      ElMessage.success('评论成功')
    }
    
  } catch (error) {
    console.error('评论失败:', error)
    if ((error as any).response?.status === 401) {
      ElMessage.error('请先登录')
    } else if ((error as any).response?.status === 404) {
      ElMessage.error('帖子不存在')
    } else {
      ElMessage.error('评论失败，请重试')
    }
  }
}


const loadFriends = async () => {
  const res = await FriendsAPI.list()
  friends.value = res.data
  alreadyFriends.value = new Set(res.data.map(x => x.friendsUserId))
  if (selectedFriend.value && !friends.value.find(f => f.friendsId === selectedFriend.value?.friendsId)) {
    selectedFriend.value = null
  }
}

const loadRequests = async () => {
  const res = await FriendsAPI.incoming()
  friendRequests.value = res.data
}

const refreshSent = async () => {
  try {
    const res = await FriendsAPI.sent()
    sentTo.value = new Set(res.data.map(x => x.toUserId))
  } catch {}
}

const selectFriend = async (f: FriendRecord) => {
  selectedFriend.value = f
  await loadFriendPosts(f.friendsUserId)
}

// 修改：加载好友帖子时，为每个帖子初始化交互状态并获取评论数量
const loadFriendPosts = async (userId: string) => {
  if (!userId) return
  
  loadingPosts.value = true
  try {
    console.log('加载好友朋友圈，用户ID:', userId)
    const response = await FriendsAPI.getUserPosts(userId)
    console.log('好友朋友圈API响应:', response)
    
    if (response.data && response.data.success && Array.isArray(response.data.data)) {
      friendPosts.value = await Promise.all(
        response.data.data.map(async (post: any) => {
          // 为每个帖子获取评论数量
          let commentsCount = 0
          try {
            const commentsResponse = await api.get(`/api/Comment/post/${post.id}`)
            console.log(`帖子 ${post.id} 评论API响应:`, commentsResponse)
            
            if (commentsResponse.data && commentsResponse.data.success) {
              if (Array.isArray(commentsResponse.data.data)) {
                commentsCount = commentsResponse.data.data.length
              } else if (commentsResponse.data.data) {
                commentsCount = 1
              }
            }
          } catch (error) {
            console.log(`获取帖子${post.id}评论数量失败:`, error)
          }
          
          // 可以在这里添加获取点赞状态的逻辑
          let isLiked = false
          try {
            const token = localStorage.getItem('token')
            const likeResponse = await api.get(`/api/Like/status/${post.id}`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            })
            if (likeResponse.data && likeResponse.data.success) {
              isLiked = likeResponse.data.data.isLiked || false
            }
          } catch (error) {
            console.log(`获取帖子${post.id}点赞状态失败:`, error)
          }
          
          return {
            ...post,
            showComments: false,
            newComment: '',
            comments: [],
            commentsCount: commentsCount,
            commentsLoaded: false,
            isLiked: isLiked,
            liking: false
          }
        })
      )
      console.log('加载到的好友帖子数量:', friendPosts.value.length)
    } else {
      console.warn('好友朋友圈API返回数据格式异常:', response)
      friendPosts.value = []
    }
    
  } catch (error) {
    console.error('加载好友朋友圈数据失败:', error)
    if ((error as any).response?.status === 404) {
      friendPosts.value = []
    } else {
      ElMessage.error('加载好友朋友圈失败，请检查网络连接')
      friendPosts.value = []
    }
  } finally {
    loadingPosts.value = false
  }
}


const refreshFriendPosts = async () => {
  if (selectedFriend.value) {
    await loadFriendPosts(selectedFriend.value.friendsUserId)
  }
}

const searchUsers = async () => {
  const q = addKeyword.value.trim()
  if (!q) return
  searchLoading.value = true
  try {
    searchResults.value = (await FriendsAPI.search(q)).data
  } finally {
    searchLoading.value = false
  }
}

const resetSearch = () => {
  addKeyword.value = ''
  searchResults.value = []
}

const sendFriendRequest = async (toUserId: string) => {
  await FriendsAPI.request(toUserId)
  ElMessage.success('请求已发送')
  sentTo.value.add(toUserId)
}

const respondRequest = async (friendsId: string, accept: boolean) => {
  await FriendsAPI.respond(friendsId, accept ? 1 : 2)
  await loadRequests()
  if (accept) await loadFriends()
  ElMessage.success(accept ? '已接受' : '已拒绝')
}

const removeFriend = async (friendsId: number) => {
  await FriendsAPI.remove(friendsId)
  await loadFriends()
  ElMessage.success('已删除好友')
}

const formatDate = (s?: string) => {
  if (!s) return '未知'
  const d = new Date(s)
  const p = (n: number) => (n < 10 ? `0${n}` : n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

const formatPostTime = (timeString: string) => {
  if (!timeString) return ''
  
  try {
    const date = new Date(timeString)
    
    if (isNaN(date.getTime())) {
      return '时间格式错误'
    }
    
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (seconds < 60) {
      return '刚刚'
    } else if (minutes < 60) {
      return `${minutes}分钟前`
    } else if (hours < 24) {
      return `${hours}小时前`
    } else if (days < 30) {
      return `${days}天前`
    } else {
      return date.toLocaleDateString()
    }
  } catch (error) {
    console.error('时间格式化错误:', error)
    return '时间格式错误'
  }
}

// 生命周期
onMounted(async () => {
  await Promise.all([loadFriends(), loadRequests(), refreshSent()])
})

// 监听器
watch(showAddDialog, v => {
  if (v) {
    addKeyword.value = ''
    searchResults.value = []
  }
})
</script>

<style scoped>
.shell {
  --radius: 24px;
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #eef5ff 0%, #f9fbff 100%);
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 0;
}

.card {
  background: #fff;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--radius);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.sidebar {
  padding: 18px;
  margin: 24px 12px 24px 24px;
  border: 1px solid #eef1f5;
}

.chat {
  margin: 24px 24px 24px 12px;
  padding: 0;
  background: #fff;
  overflow: hidden;
}

.side-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid #f0f2f6;
}

.side-header h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
}

.muted {
  margin: 4px 0 0;
  color: #6b7280;
  font-size: 13px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 10px;
}

.round-input :deep(.el-input__wrapper) {
  border-radius: 999px !important;
}

.round-tabs {
  --el-tabs-header-height: 46px;
}

.round-tabs :deep(.el-tabs__header) {
  padding: 0 6px;
}

.round-tabs :deep(.el-tabs__nav-wrap) {
  border-radius: 999px;
  background: #f6f8ff;
}

.round-tabs :deep(.el-tabs__active-bar) {
  border-radius: 6px;
}

.round-tabs :deep(.el-tabs__item) {
  padding-left: 24px !important;
  padding-right: 24px !important;
}

.friend-list {
  overflow: auto;
  padding: 6px 2px 12px;
  display: grid;
  gap: 12px;
}

.friend-row {
  display: grid;
  grid-template-columns: 48px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #edf0f5;
  border-radius: 18px;
  transition: background 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.friend-row:hover {
  background: #f8fbff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.05);
}

.friend-row.active {
  background: #eef5ff;
  border-color: #d8e6ff;
}

.meta .name {
  font-weight: 700;
  font-size: 15px;
}

.meta .sub {
  color: #8a93a6;
  font-size: 12px;
}

.pill {
  border-radius: 999px;
  padding: 6px 14px;
  height: 32px;
}

.pill.danger {
  color: #f56c6c;
  border-color: #f56c6c;
}

.request-list {
  overflow: auto;
  padding: 6px 2px 12px;
  display: grid;
  gap: 12px;
}

.request-row {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 16px;
  padding: 14px;
  border: 1px solid #edf0f5;
  border-radius: 20px;
  transition: background 0.2s, box-shadow 0.2s;
  cursor: default;
}

.request-row:hover {
  background: #f9fcff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.who {
  display: flex;
  align-items: center;
  gap: 12px;
}

.who-meta .name {
  font-weight: 700;
  font-size: 15px;
}

.who-meta .sub {
  color: #9ca3af;
  font-size: 11px;
}

.ops {
  display: flex;
  gap: 8px;
}

.ops .el-button {
  padding: 0 16px;
  height: 32px;
  font-size: 13px;
  border-radius: 16px;
}

:deep(.el-avatar) {
  border-radius: 50% !important;
  object-fit: cover;
}

.chat-header {
  background: #fff;
  padding: 24px 32px 20px;
  margin: 0;
  border-bottom: 1px solid #f0f2f6;
  border-radius: var(--radius) var(--radius) 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chat-body {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #f8fbff;
  border-radius: 0 0 var(--radius) var(--radius);
}

.chat-peer {
  display: flex;
  align-items: center;
  gap: 12px;
}

.peer-meta .name {
  font-weight: 800;
  font-size: 16px;
}

.peer-meta .sub {
  color: #8a93a6;
  font-size: 12px;
}

.friend-posts-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.posts-list {
  flex: 1;
  overflow-y: auto;
  padding: 0;
  margin: 0;
  width: 100%;
  background: transparent;
}

.post-item {
  background: #fff;
  margin: 16px 20px;
  border-radius: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 28px 32px;
  transition: all 0.3s ease;
  border: 1px solid #f0f2f6;
}

.post-item:first-child {
  margin-top: 20px;
}

.post-item:last-child {
  margin-bottom: 20px;
}

.post-item:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.post-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.user-info { 
  text-align: left;
}

.user-info .name,
.post-header h4 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  line-height: 1.3;
  text-align: left;
}

.post-time {
  font-size: 14px;
  color: #888;
  margin-top: 4px;
  text-align: left;
}

.post-content {
  margin-bottom: 20px;
  text-align: left;
}

.post-text {
  font-size: 16px;
  line-height: 1.6;
  color: #333;
  margin-bottom: 16px;
  word-wrap: break-word;
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}

.post-image {
  margin-bottom: 16px;
}

.post-image .el-image {
  width: 100%;
  max-height: 400px;
  border-radius: 12px;
}

.post-footer {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f6;
  text-align: left;
}

.post-stats {
  display: flex;
  gap: 24px;
  font-size: 15px;
  color: #666;
}

.clickable-stat {
  cursor: pointer;
  transition: color 0.2s;
  padding: 4px 8px;
  border-radius: 8px;
}

.clickable-stat:hover {
  color: #576b95;
  background: #f0f4ff;
}

.chat-body .el-empty {
  background: #fff;
  border-radius: 20px;
  margin: 20px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #f0f2f6;
}

.posts-list::-webkit-scrollbar {
  width: 6px;
}

.posts-list::-webkit-scrollbar-track {
  background: transparent;
}

.posts-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.posts-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}

.round-dialog :deep(.el-dialog__header),
.round-dialog :deep(.el-dialog__body),
.round-dialog :deep(.el-dialog) {
  border-radius: var(--radius);
  overflow: hidden;
}

.add-box {
  display: grid;
  gap: 14px;
}

.search-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.inner-card {
  background: #fff;
  border-radius: 18px;
  padding: 12px;
  border: 1px solid #edf0f5;
}

.result-list {
  display: grid;
  gap: 12px;
}

.result-item {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px dashed #e8edf5;
  border-radius: 18px;
}

.result-meta .name {
  font-weight: 700;
}

:deep(.el-popconfirm) {
  border-radius: 16px !important;
}

:deep(.el-button) {
  border-radius: 16px;
}

:deep(.el-tag) {
  border-radius: 12px;
}

/* 新增：操作按钮样式 */
.action-buttons {
  display: flex;
  gap: 12px;
  align-items: center;
}

.like-button, .comment-button {
  background: transparent;
  border: 1px solid #e0e6ed;
  color: #666;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.like-button:hover, .comment-button:hover {
  background: #f8fbff;
  border-color: #d0d7de;
  color: #333;
}

.like-button.liked {
  background: #fee;
  border-color: #fcc;
  color: #e55;
}

.like-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 新增：评论区样式 */
.comments-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f6;
}

.comments-list {
  margin-bottom: 16px;
  max-height: 300px;
  overflow-y: auto;
}

.comment-item {
  padding: 8px 0;
  border-bottom: 1px solid #f8f9fa;
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-header {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.comment-avatar {
  flex-shrink: 0;
  margin-top: 2px;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-first-line {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 4px;
}

.comment-user {
  font-weight: 600;
  color: #576b95;
  font-size: 13px;
  margin-right: 8px;
}

.comment-time {
  font-size: 11px;
  color: #999;
  white-space: nowrap;
}

.comment-content {
  font-size: 14px;
  line-height: 1.4;
  color: #333;
  word-wrap: break-word;
}

.no-comments, .loading-comments {
  text-align: center;
  color: #999;
  font-size: 13px;
  padding: 12px 0;
}

.comment-input {
  display: flex;
  gap: 8px;
  align-items: center;
}

.comment-input .el-input {
  flex: 1;
}

.comment-input .el-button {
  flex-shrink: 0;
}

/* 评论列表滚动条样式 */
.comments-list::-webkit-scrollbar {
  width: 4px;
}

.comments-list::-webkit-scrollbar-track {
  background: transparent;
}

.comments-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 2px;
}

.comments-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}


@media (max-width: 1024px) {
  .shell {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 100vh;
  }
  
  .chat {
    min-height: 50vh;
  }
}

</style>
