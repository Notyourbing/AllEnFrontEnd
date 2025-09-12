<template>
    <div class="user-center-layout">
        <!-- 主体容器 -->
        <div class="main-container">
            <!-- 左侧区域 -->
            <div class="left-section">
                <div class="header-section">
                    <div class="top-row">
                        <!-- 头像显示 -->
                        <el-avatar :size="80" :src="user.avatarUrl" class="avatar" />
                        <div class="user-info">
                            <h2>{{ user.username }}</h2>
                        </div>
                        <p class="level-badge"><strong>等级：</strong>Lv.{{ user.level }}</p>
                        <div class="coins-section">
                            <el-button type="primary" class="coins-button" plain>
                                <strong>虚拟币：</strong>{{ user.coins }} 💰
                            </el-button>
                            <el-button type="primary" @click="handleSignIn" class="signin-button">
                                每日签到
                            </el-button>
                        </div>
                    </div>

                    <div class="document-row">
                        <el-button type="primary" @click="goToEditPage">编辑资料</el-button>
                    </div>

                    <div class="info-row">
                        <p><strong>类型：</strong>{{ user.Category }}</p>
                    </div>
                </div>

                <!-- 按钮区 -->
                <el-button type="primary" plain class="block-button" @click="goToMyResources">📦 我的资源</el-button>
                <el-button type="primary" plain class="block-button" @click="goToMyAchievements">🏆 我的成就</el-button>
                <el-button type="primary" plain class="block-button" @click="goToMyFriends">👥 我的好友</el-button>
                <el-button type="primary" plain class="block-button" @click="showLearningRecord">📊 我的记录</el-button>
            </div>

            <div class="right-section friends-circle">
                <!-- 朋友圈标题和发布按钮 -->
                <div class="circle-header">
                    <h2>朋友圈</h2>
                    <el-button type="primary" @click="showCreatePost = true">
                        ➕ 发动态
                    </el-button>
                </div>

                <!-- 朋友圈滚动区域 -->
                <div class="posts-container">
                    <div 
                        v-for="post in feedPosts" 
                        :key="post.id" 
                        class="post-item"
                    >
                        <!-- 用户信息 -->
                        <div class="post-header">
                            <el-avatar :size="40" :src="post.avatarUrl" />
                            <div class="user-info">
                                <h4>{{ post.username }}</h4>
                                <span class="post-time">{{ formatTime(post.createdAt) }}</span>
                            </div>
                        </div>

                        <!-- 删除按钮放在右上角 -->
                        <div class="post-actions" v-if="post.userId === user.Id">
                            <el-button 
                                type="text" 
                                size="small" 
                                class="delete-button"
                                @click="confirmDeletePost(post)"
                            >
                                删除
                            </el-button>
                        </div>

                        <!-- 帖子内容 -->
                        <div class="post-content">
                            <div v-if="post.content" class="post-text">{{ post.content }}</div>
                            <div v-if="post.imageUrl" class="post-image">
                                <el-image 
                                    :src="post.imageUrl" 
                                    fit="cover"
                                    :preview-src-list="[post.imageUrl]"
                                />
                            </div>
                        </div>

                        <!-- 帖子底部统计和操作 -->
                        <div class="post-footer">
                            <div class="post-stats">
                                <span @click="toggleComments(post)" class="clickable-stat">{{ post.likesCount || 0 }} 点赞</span>
                                <span @click="toggleComments(post)" class="clickable-stat">{{ post.commentsCount || 0 }} 评论</span>
                            </div>
                            <div class="action-buttons">
                                <button 
                                    class="like-button" 
                                    :class="{ liked: post.isLiked }" 
                                    @click="toggleLike(post)"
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

                        <!-- 评论区域 -->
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
                                                    <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
                                                    <!-- 添加删除按钮 - 只有评论作者能看到 -->
                                                    <el-button 
                                                        v-if="comment.userId === user.Id"
                                                        type="text" 
                                                        size="small" 
                                                        class="comment-delete-button"
                                                        @click="confirmDeleteComment(post, comment)"
                                                    >
                                                        删除
                                                    </el-button>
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
                                    type="textarea"
                                    :rows="2"
                                    :autosize="{ minRows: 2, maxRows: 4 }"
                                    placeholder="写评论..."
                                    @keyup.ctrl.enter="addComment(post)"
                                    @keyup.meta.enter="addComment(post)"
                                />
                                <el-button @click="addComment(post)" type="primary" size="small">
                                    发送
                                </el-button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>


        <!-- 右下角反馈入口按钮 -->
        <el-tooltip content="点击这里反馈问题" placement="top">
            <el-button type="primary" class="feedback-button" @click="onFeedbackClick">
                💬 反馈入口
            </el-button>
        </el-tooltip>

        <!-- 发布帖子对话框 -->
        <el-dialog 
            v-model="showCreatePost" 
            title="发布动态" 
            width="500px"
            @close="resetCreateForm"
        >
            <div class="create-post-form">
                <el-input
                    v-model="newPost.content"
                    type="textarea"
                    :rows="4"
                    placeholder="分享你的想法..."
                    maxlength="500"
                    show-word-limit
                />
                
                <!---
                <div class="image-upload-section">
                    <el-upload
                        class="image-uploader"
                        :show-file-list="false"
                        :before-upload="beforeImageUpload"
                        action="#"
                        :http-request="handleImageUpload"
                    >
                        <div v-if="newPost.imageUrl" class="uploaded-image">
                            <el-image :src="newPost.imageUrl" fit="cover" />
                            <div class="image-overlay">
                                <el-button type="danger" size="small" circle @click.stop="removeImage">
                                    ✕
                                </el-button>
                            </div>
                        </div>
                        <div v-else class="upload-placeholder">
                            <span>📷 添加图片</span>
                        </div>
                    </el-upload>
                </div>
                -->
            </div>
            
            <template #footer>
                <el-button @click="showCreatePost = false">取消</el-button>
                <el-button 
                    type="primary" 
                    @click="publishPost"
                    :loading="publishing"
                    :disabled="!newPost.content.trim() && !newPost.imageUrl"
                >
                    发布
                </el-button>
            </template>
        </el-dialog>


        <!-- 学习记录对话框 -->
        <el-dialog
            v-model="showRecordDialog"
            title="我的学习记录"
            width="80%"
            :before-close="handleCloseRecordDialog"
            @open="onDialogOpen"
        >
            <div class="record-container">
                <div class="chart-container" ref="chartContainer"></div>
                <div class="record-summary">
                    <div class="summary-item">
                        <span class="summary-label">近7日总学习单词数：</span>
                        <span class="summary-value">{{ totalWords }}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">平均每日学习：</span>
                        <span class="summary-value">{{ averageWords }}</span>
                    </div>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>

    import { ref, onMounted, watch, nextTick } from 'vue'
    import { useRoute, useRouter } from 'vue-router' // 引入 router
    import { getCoinBalance, dailySignIn } from '@/api';
    import api from '../utils/axios'
    import axios from '../utils/axios'
    import { ElMessage, ElMessageBox } from 'element-plus'

    const editing = ref(false)
    const route = useRoute()
    const router = useRouter() // 初始化 router

    const user = ref({
        username: '',
        Id: '',
        Email: '',
        DateOfBirth: new Date(),
        Gender: '',
        PhoneNumber: '',
        Category: '',
        level: 8,
        coins: 0, // 先设为0，后面异步获取
        avatarUrl: ''
    })


    const posts = ref([
        { id: 1, title: '欢迎大家！', content: '这是我的第一个帖子，欢迎大家交流讨论。' },
        { id: 2, title: '分享技巧', content: '分享一个很实用的技巧，希望对大家有帮助。' },
        { id: 3, title: '求助', content: '遇到了一个问题，求教大家怎么解决。' },
        { id: 4, title: '闲聊', content: '今天心情不错，来这里聊聊天吧。' },
        { id: 5, title: '推荐好书', content: '最近看了一本书，非常推荐给大家。' },
        { id: 6, title: '学习记录', content: '这是今天的学习成果！。' },
    ])

    // 学习记录相关数据
    const showRecordDialog = ref(false)
    const chartContainer = ref(null)
    const totalWords = ref(0)
    const averageWords = ref(0)
    const learningData = ref({
        dates: [],
        wordCounts: []
    })

    const feedPosts = ref([])
    const showCreatePost = ref(false)
    const publishing = ref(false)
    const loading = ref(false)
    const hasMore = ref(true)

    const newPost = ref({
        content: '',
        imageUrl: ''
    })

    onMounted(async () => {
        
        let data = localStorage.getItem('user')
        if (!data || !data.userName) {
            const stored = localStorage.getItem('user')
            if (stored) {
                const parsed = JSON.parse(stored)
                if (parsed.Category=== 'admin') {
                localStorage.setItem('user', JSON.stringify(parsed))
                localStorage.setItem('isAuthenticated', 'true')
                localStorage.setItem('role', parsed.Category)
                localStorage.setItem('email', parsed.Email)

                router.push('/admin')
            }
                data = JSON.parse(stored)
            }
        }

        // 初始化 user 数据
        if (data) {
            user.value = {
                username: data.userName,
                Id: data.Id,
                Email: data.Email || '',
                DateOfBirth: new Date(data.DateOfBirth),
                Gender: data.Gender || '',
                PhoneNumber: data.PhoneNumber || '',
                Category: data.Category || '',
                level: parseInt(data.level || 0),
                coins: 0, // 先设为0，后面异步获取
                avatarUrl: data.avatarUrl || ''
            }

            // 获取虚拟币余额
            try {
                const res = await api.get('/api/paying/coin-balance', { params: { userId: user.value.Id } });
                user.value.coins = res.data.coin;
            } catch (e) {
                user.value.coins = 0;
            }

            // 获取用户类型
            try {
                const response = await api.get('/api/paying/category', { params: { userId: user.value.Id } });
                user.value.Category = response.data.category;
            } catch (e) {
                console.error('获取用户类型失败：', e);
            }

            if(user.value.username===undefined)
            router.push('/')
        }
        
        // 初始加载朋友圈帖子
        await loadFeedPosts()
        //await initFeedData()
    })

    watch(() => route.fullPath, () => {
        const stored = localStorage.getItem('user')
        if (stored) {
            const data = JSON.parse(stored)
            user.value = {
                username: data.userName || data.username,
                Id: data.Id,
                Email: data.Email || '',
                DateOfBirth: new Date(data.DateOfBirth),
                Gender: data.Gender || '',
                PhoneNumber: data.PhoneNumber || '',
                Category: data.Category || '',
                level: parseInt(data.level || 0),
                coins: parseInt(data.coins || 0),
                avatarUrl: data.avatarUrl || ''
            }
        }
    })

    function goToEditPage() {
        router.push({
            name: 'Editdocument',
            query: {
                id: user.value.Id,
                username: user.value.username,
                email: user.value.Email,
                gender: user.value.Gender,
                phone: user.value.PhoneNumber,
                category: user.value.Category,
                avatarUrl: user.value.avatarUrl
            }
        })
    }

    function onFeedbackClick() {
        alert('打开反馈入口')
    }

    function logout() {
        // 清除 localStorage 中的用户信息
        localStorage.removeItem('user')

        // 跳转到登录页
        router.push('/')
    }

    // 签到功能
    async function handleSignIn() {
        if (!user.value.Id) return;
        try {
            const res = await dailySignIn(user.value.Id);
            if (res.data && res.data.message) {
                ElMessage.success(res.data.message);
                // 更新虚拟币余额
                const coinRes = await api.get('/api/paying/coin-balance', { params: { userId: user.value.Id } });
                user.value.coins = coinRes.data.coin;
            }
        } catch (e) {
            ElMessage.error('签到失败，今日已签到');
        }
    }
    
    function goToMyFriends() {
        router.push('/user/friends')
    }
    function goToMyResources() {
        router.push('/user/resources')
    }
    
    function goToMyAchievements() {
        router.push('/user/achievements')
    }

    // 显示学习记录
    async function showLearningRecord() {
        showRecordDialog.value = true
    }

    // 对话框打开时的处理
    async function onDialogOpen() {
        await fetchLearningData()
    }

    // 获取学习数据
    async function fetchLearningData() {
        if (!user.value.Id) {
            ElMessage.error('用户信息获取失败')
            return
        }

        console.log('开始获取学习数据，用户ID:', user.value.Id)

        try {
            const dates = []
            const wordCounts = []
            let total = 0

            // 获取近7天的日期（包含当天）
            for (let i = 6; i >= 0; i--) {
                const date = new Date()
                date.setDate(date.getDate() - i)
                const dateStr = date.toISOString().split('T')[0]
                dates.push(dateStr)
                
                try {
                    const response = await api.get('/api/UserDailyWords', {
                        params: {
                            userId: user.value.Id,
                            studyDate: dateStr
                        }
                    })
                    
                    console.log(`API响应 ${dateStr}:`, response.data)
                    
                    // 解析API响应，获取wordCount字段
                    let count = 0
                    if (response.data && response.data.success && response.data.data) {
                        count = parseInt(response.data.data.wordCount) || 0
                    }
                    wordCounts.push(count)
                    total += count
                    console.log(`日期 ${dateStr} 学习单词数: ${count}`)
                } catch (error) {
                    console.error(`获取${dateStr}的学习数据失败:`, error)
                    wordCounts.push(0)
                }
            }

            console.log('最终数据:', { dates, wordCounts, total })
            
            learningData.value = { dates, wordCounts }
            totalWords.value = total
            averageWords.value = Math.round(total / 7)

            console.log('数据更新完成:', {
                totalWords: totalWords.value,
                averageWords: averageWords.value,
                learningData: learningData.value
            })

            // 延迟渲染图表，确保对话框完全打开
            setTimeout(() => {
                renderChart()
            }, 300)
        } catch (error) {
            console.error('获取学习数据失败:', error)
            ElMessage.error('获取学习数据失败')
        }
    }

    // 渲染图表
    function renderChart() {
        if (!chartContainer.value || !learningData.value.dates.length) {
            console.log('图表容器或数据不存在')
            return
        }

        console.log('开始渲染图表，数据:', learningData.value)

        // 尝试使用ECharts，如果失败则使用Canvas绘制简单图表
        import('echarts').then((echarts) => {
            // 确保容器存在
            if (!chartContainer.value) {
                console.error('图表容器不存在')
                return
            }

            const chart = echarts.init(chartContainer.value)
            
            const option = {
                title: {
                    text: '近7日学习单词数量',
                    left: 'center',
                    textStyle: {
                        color: '#333',
                        fontSize: 18,
                        fontWeight: 'bold'
                    }
                },
                tooltip: {
                    trigger: 'axis',
                    formatter: function(params) {
                        const data = params[0]
                        return `${data.name}<br/>学习单词数：${data.value}个`
                    }
                },
                xAxis: {
                    type: 'category',
                    data: learningData.value.dates.map(date => {
                        const d = new Date(date)
                        return `${d.getMonth() + 1}/${d.getDate()}`
                    }),
                    axisLabel: {
                        color: '#666',
                        fontSize: 12
                    },
                    axisLine: {
                        lineStyle: {
                            color: '#ddd'
                        }
                    }
                },
                yAxis: {
                    type: 'value',
                    name: '单词数量',
                    nameTextStyle: {
                        color: '#666',
                        fontSize: 12
                    },
                    axisLabel: {
                        color: '#666',
                        fontSize: 12
                    },
                    axisLine: {
                        lineStyle: {
                            color: '#ddd'
                        }
                    },
                    splitLine: {
                        lineStyle: {
                            color: '#f0f0f0'
                        }
                    }
                },
                series: [{
                    name: '学习单词数',
                    type: 'line',
                    data: learningData.value.wordCounts,
                    smooth: true,
                    lineStyle: {
                        color: '#409EFF',
                        width: 3
                    },
                    itemStyle: {
                        color: '#409EFF',
                        borderWidth: 2,
                        borderColor: '#fff'
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [{
                                offset: 0,
                                color: 'rgba(64, 158, 255, 0.3)'
                            }, {
                                offset: 1,
                                color: 'rgba(64, 158, 255, 0.1)'
                            }]
                        }
                    },
                    symbol: 'circle',
                    symbolSize: 8
                }],
                grid: {
                    left: '10%',
                    right: '10%',
                    top: '15%',
                    bottom: '15%'
                }
            }

            chart.setOption(option)
            console.log('ECharts图表渲染完成')

            // 监听窗口大小变化
            window.addEventListener('resize', () => {
                chart.resize()
            })
        }).catch(error => {
            console.error('加载ECharts失败，使用Canvas绘制:', error)
            renderSimpleChart()
        })
    }

    // 使用Canvas绘制简单图表
    function renderSimpleChart() {
        if (!chartContainer.value) return

        const canvas = document.createElement('canvas')
        canvas.width = chartContainer.value.clientWidth
        canvas.height = chartContainer.value.clientHeight
        canvas.style.width = '100%'
        canvas.style.height = '100%'
        
        // 清空容器
        chartContainer.value.innerHTML = ''
        chartContainer.value.appendChild(canvas)
        
        const ctx = canvas.getContext('2d')
        const width = canvas.width
        const height = canvas.height
        const padding = 60
        
        // 清空画布
        ctx.clearRect(0, 0, width, height)
        
        // 绘制标题
        ctx.fillStyle = '#333'
        ctx.font = 'bold 18px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('近7日学习单词数量', width / 2, 30)
        
        // 计算数据范围
        const maxValue = Math.max(...learningData.value.wordCounts, 1)
        const minValue = 0
        
        // 绘制坐标轴
        ctx.strokeStyle = '#ddd'
        ctx.lineWidth = 1
        
        // Y轴
        ctx.beginPath()
        ctx.moveTo(padding, padding)
        ctx.lineTo(padding, height - padding)
        ctx.stroke()
        
        // X轴
        ctx.beginPath()
        ctx.moveTo(padding, height - padding)
        ctx.lineTo(width - padding, height - padding)
        ctx.stroke()
        
        // 绘制数据点和连线
        const dataWidth = width - 2 * padding
        const dataHeight = height - 2 * padding
        const stepX = dataWidth / (learningData.value.dates.length - 1)
        
        ctx.strokeStyle = '#409EFF'
        ctx.lineWidth = 3
        ctx.fillStyle = '#409EFF'
        
        ctx.beginPath()
        learningData.value.dates.forEach((date, index) => {
            const x = padding + index * stepX
            const y = height - padding - (learningData.value.wordCounts[index] / maxValue) * dataHeight
            
            if (index === 0) {
                ctx.moveTo(x, y)
            } else {
                ctx.lineTo(x, y)
            }
            
            // 绘制数据点
            ctx.beginPath()
            ctx.arc(x, y, 4, 0, 2 * Math.PI)
            ctx.fill()
            ctx.beginPath()
        })
        ctx.stroke()
        
        // 绘制X轴标签
        ctx.fillStyle = '#666'
        ctx.font = '12px Arial'
        ctx.textAlign = 'center'
        learningData.value.dates.forEach((date, index) => {
            const x = padding + index * stepX
            const d = new Date(date)
            const label = `${d.getMonth() + 1}/${d.getDate()}`
            ctx.fillText(label, x, height - padding + 20)
        })
        
        // 绘制Y轴标签
        ctx.textAlign = 'right'
        for (let i = 0; i <= 5; i++) {
            const y = height - padding - (i / 5) * dataHeight
            const value = Math.round((i / 5) * maxValue)
            ctx.fillText(value.toString(), padding - 10, y + 4)
        }
        
        console.log('Canvas图表渲染完成')
    }

    // 关闭记录对话框
    function handleCloseRecordDialog() {
        showRecordDialog.value = false
    }
    
    // 加载朋友圈数据
    async function loadFeedPosts() {
        loading.value = true
        try {
            console.log('开始加载朋友圈数据...')
            const response = await api.get('/api/Post')
            console.log('API响应:', response)
            
            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                feedPosts.value = await Promise.all(
                    response.data.data.map(async (post) => {
                        // 为每个帖子获取评论数量
                        let commentsCount = 0
                        try {
                            const commentsResponse = await api.get(`/api/Comment/post/${post.id}`)
                            console.log(`帖子 ${post.id} 评论API响应:`, commentsResponse)
                            
                            // 修改这里：适配你的API格式
                            if (commentsResponse.data && commentsResponse.data.success) {
                                if (Array.isArray(commentsResponse.data.data)) {
                                    // 如果data是数组
                                    commentsCount = commentsResponse.data.data.length
                                } else if (commentsResponse.data.data) {
                                    // 如果data是单个对象，说明有1条评论
                                    commentsCount = 1
                                }
                            }
                        } catch (error) {
                            console.log(`获取帖子${post.id}评论数量失败:`, error)
                        }
                        
                        return {
                            ...post,
                            showComments: false,
                            newComment: '',
                            comments: [],
                            commentsCount: commentsCount,
                            commentsLoaded: false
                        }
                    })
                )
                console.log('加载到的帖子数量:', feedPosts.value.length)
            } else {
                console.warn('API返回数据格式异常:', response)
                feedPosts.value = []
            }
            
        } catch (error) {
            console.error('加载朋友圈数据失败:', error)
            ElMessage.error('加载朋友圈数据失败，请检查网络连接')
            feedPosts.value = []
        } finally {
            loading.value = false
        }
    }



    async function confirmDeletePost(post) {
        try{
            await ElMessageBox.confirm(
                '确定要删除这条动态吗？删除后无法恢复。',
                '确认删除',
                {
                    confirmButtonText: '确定删除',
                    cancelButtonText: '取消',
                    type: 'warning',
                    confirmButtonClass: 'el-button--danger'
                }
            )
            
            await deletePost(post)
        }catch{
            // 用户取消删除
        }
    }
    
    async function deletePost(post) {
        try {
            const token = localStorage.getItem('token')
            
            await api.delete(`/api/Post/${post.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            
            // 从本地列表中移除
            const index = feedPosts.value.findIndex(p => p.id === post.id)
            if (index !== -1) {
                feedPosts.value.splice(index, 1)
            }
            
            ElMessage.success('动态删除成功')
            
        } catch (error) {
            console.error('删除失败:', error)
            if (error.response?.status === 403) {
                ElMessage.error('没有权限删除此动态')
            } else if (error.response?.status === 404) {
                ElMessage.error('动态不存在或已被删除')
            } else {
                ElMessage.error('删除失败，请重试')
            }
        }
    }

    // 格式化时间
    function formatTime(timeString) {
        if (!timeString) return ''
        
        try {
            const date = new Date(timeString)
            
            // 检查是否为有效日期
            if (isNaN(date.getTime())) {
                return '时间格式错误'
            }
            
            const now = new Date()
            const diff = now - date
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


    // 点赞功能
    async function toggleLike(post) {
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

    // 切换评论显示
    async function toggleComments(post) {
        post.showComments = !post.showComments
        
        // 如果是展开评论且还未加载过评论，则加载评论
        if (post.showComments && !post.commentsLoaded) {
            console.log('开始加载评论，帖子ID:', post.id)
            await loadComments(post)
            post.commentsLoaded = true
        }
    }

    // 添加评论
    async function addComment(post) {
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
                
                // 修改这里：添加到最后面（最新的在下面）
                post.comments.push(newComment)
                post.commentsCount = (post.commentsCount || 0) + 1
                post.newComment = ''
                post.commentsLoaded = true
                
                ElMessage.success('评论成功')
            }
            
        } catch (error) {
            console.error('评论失败:', error)
            if (error.response?.status === 401) {
                ElMessage.error('请先登录')
            } else if (error.response?.status === 404) {
                ElMessage.error('帖子不存在')
            } else {
                ElMessage.error('评论失败，请重试')
            }
        }
    }

    // 加载评论
    async function loadComments(post) {
        try {
            console.log(`正在加载帖子 ${post.id} 的评论...`)
            const response = await api.get(`/api/Comment/post/${post.id}`)
            
            if (response.data && response.data.success) {
                if (Array.isArray(response.data.data)) {
                    // 修改这里：按时间正序排列（最早的在前面，最新的在后面）
                    post.comments = response.data.data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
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
            if (error.response?.status !== 404) {
                ElMessage.error('加载评论失败')
            }
        }
    }

    // 删除评论
    async function confirmDeleteComment(post, comment) {
        try {
            await ElMessageBox.confirm(
                '确定要删除这条评论吗？删除后无法恢复。',
                '确认删除',
                {
                    confirmButtonText: '确定删除',
                    cancelButtonText: '取消',
                    type: 'warning',
                    confirmButtonClass: 'el-button--danger'
                }
            )
            
            await deleteComment(post, comment)
        } catch {
            // 用户取消删除
        }
    }

    // 删除评论
    async function deleteComment(post, comment) {
        try {
            const token = localStorage.getItem('token')
            
            await api.delete(`/api/Comment/${comment.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            
            // 从本地评论列表中移除
            const index = post.comments.findIndex(c => c.id === comment.id)
            if (index !== -1) {
                post.comments.splice(index, 1)
                post.commentsCount = Math.max((post.commentsCount || 0) - 1, 0)
            }
            
            ElMessage.success('评论删除成功')
            
        } catch (error) {
            console.error('删除评论失败:', error)
            if (error.response?.status === 403) {
                ElMessage.error('没有权限删除此评论')
            } else if (error.response?.status === 404) {
                ElMessage.error('评论不存在或已被删除')
            } else {
                ElMessage.error('删除失败，请重试')
            }
        }
    }

    // 发布帖子
    async function publishPost() {
        if (!newPost.value.content.trim() && !newPost.value.imageUrl) {
            ElMessage.warning('请输入内容或添加图片')
            return
        }
        
        publishing.value = true
        try {
            console.log('发布帖子:', newPost.value)
            
            const token = localStorage.getItem('token');

            const postData = {
                content: newPost.value.content.trim(),
                imageUrl: newPost.value.imageUrl || ''
            }

            const response = await api.post('/api/Post', postData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            console.log('帖子发布成功:', response)
            
            ElMessage.success('发布成功')
            showCreatePost.value = false
            resetCreateForm()
            
            // 重新加载帖子列表以获取最新数据
            await loadFeedPosts()
            
        } catch (error) {
            console.error('发布失败:', error)
            ElMessage.error('发布失败，请重试')
        } finally {
            publishing.value = false
        }
    }


    // 图片上传前验证
    function beforeImageUpload(file) {
        const isImage = file.type.startsWith('image/')
        const isLt5M = file.size / 1024 / 1024 < 5
        
        if (!isImage) {
            ElMessage.error('只能上传图片文件!')
            return false
        }
        if (!isLt5M) {
            ElMessage.error('图片大小不能超过 5MB!')
            return false
        }
        return true
    }

    // 处理图片上传
    async function handleImageUpload(options) {
        const file = options.file
        
        try {
            // 转换为base64预览
            const reader = new FileReader()
            reader.onload = (e) => {
                newPost.value.imageUrl = e.target.result
                ElMessage.success('图片添加成功')
            }
            reader.readAsDataURL(file)
            
            // 这里可以添加真实的图片上传逻辑
            // const imageUrl = await uploadImage(file)
            // newPost.value.imageUrl = imageUrl
            
        } catch (error) {
            console.error('图片上传失败:', error)
            ElMessage.error('图片上传失败')
        }
    }

    // 移除图片
    function removeImage() {
        newPost.value.imageUrl = ''
        ElMessage.success('图片已移除')
    }

    // 重置发布表单
    function resetCreateForm() {
        newPost.value = {
            content: '',
            imageUrl: ''
        }
    }

    // 加载更多帖子
    async function loadMorePosts() {
        if (loading.value || !hasMore.value) return
        
        loading.value = true
        try {
            // 模拟API延迟
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            // 这里可以调用真实API
            // const morePosts = await getMorePosts(feedPosts.value.length)
            
            // 模拟加载更多数据
            const morePosts = [
                {
                    id: Date.now() + Math.random(),
                    username: '新用户' + Math.floor(Math.random() * 100),
                    avatarUrl: `https://via.placeholder.com/40x40/FF6B6B/fff?text=新`,
                    content: '这是新加载的帖子内容 ' + Math.floor(Math.random() * 1000),
                    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                    likesCount: Math.floor(Math.random() * 20),
                    commentsCount: Math.floor(Math.random() * 10),
                    isLiked: false,
                    showComments: false,
                    newComment: '',
                    comments: []
                }
            ]
            
            if (morePosts.length > 0) {
                feedPosts.value.push(...morePosts)
            }
            
            // 模拟没有更多数据的情况
            if (feedPosts.value.length >= 20) {
                hasMore.value = false
            }
            
        } catch (error) {
            console.error('加载更多失败:', error)
            ElMessage.error('加载失败，请重试')
        }
        loading.value = false
    }
</script>

<style scoped>
    .user-center-layout {
        width: 70%;
        min-height: 90vh;
        margin: 10px auto 30px auto;
        padding: 30px;
        background-color: #e6f7ff;
        border-radius: 20px;
    }

    .header-section {
        background-color: transparent;
        padding: 0;
        border-radius: 0;
        margin-bottom: 0;
        box-shadow: none;
    }

    .top-row {
        display: flex;
        flex-wrap: wrap; 
        align-items: center;
        gap: 12px;
    }

    /* 用户名容器 */
    .user-info {
        min-width: 100px;
        flex-shrink: 1;
    }

    /* 等级徽章 */
    .level-badge {
        background-color: #ff66b3;
        color: #fff;
        padding: 4px 12px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 14px;
        white-space: nowrap;
        flex-shrink: 0;
    }

    /* 虚拟币区域 */
    .coins-section {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
    }

    .coins-button {
        font-size: 14px;
        white-space: nowrap;
        flex-shrink: 0;
        border-radius: 6px;
        padding: 4px 12px;
    }

    .coins-button:hover {
        background-color: #ff66b3;
        color: white;
        border-color: #ff66b3;
    }

    .signin-button {
        font-size: 14px;
        padding: 6px 16px;
        border-radius: 6px;
        background-color: #409EFF;
        border-color: #409EFF;
        color: white;
        transition: all 0.3s;
        height: 32px;
    }

    .signin-button:hover {
        background-color: #66b1ff;
        border-color: #66b1ff;
    }

    .document-row {
        display: flex;
        align-items: center;
        margin-top: 20px;
        margin-bottom: 10px;
    }

    .user-info h2 {
        font-size: 24px;
        margin: 0;
        color: #000000;
    }

    .info-row {
        font-size: 16px;
        color: #606266;
        justify-content: flex-start;
        gap: 10px;
        text-align: left;
    }

    .divider {
        border: none;
        border-top: 1px solid #dcdfe6;
        margin: 20px 0;
    }

    .main-container {
        display: flex;
        gap: 40px;
        align-items: flex-start; 
        flex-wrap: nowrap; 
        min-width: 0;
    }

    /* 左侧区域 */
    .left-section {
        flex: 0 0 350px; /* 使用固定宽度而不是flex: 1.3 */
        min-width: 300px; /* 最小宽度 */
        max-width: 400px; /* 最大宽度 */
        background-color: #fff;
        border-radius: 16px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        overflow: auto;
        height: fit-content;
        max-height: 75vh;
    }

    .block-button {
        width: auto !important;
        height: 70px !important;
        font-size: 16px;
        border: none;
        border-bottom: 1px solid #eee;
        border-radius: 0;
        color: #909399;
        background-color: #fff;
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        padding-left: 20px !important;
        padding-right: 0 !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        --el-button-padding-left: 20px;
        --el-button-padding-right: 0;
    }

        .block-button:hover,
        .block-button.active {
            color: #409EFF;
            background-color: #f5f7fa;
        }

    /* 右侧区域 */
    .right-section {
        flex: 1;
        min-width: 0; /* 重要：允许flex项目缩小 */
        width: 0; /* 配合flex使用 */
        max-height: 80vh;
        background-color: #fff;
        border-radius: 16px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        overflow: hidden; /* 防止溢出影响布局 */
    }

    /* 滚动帖子容器 */
    .posts-container {
        flex: 1;
        min-height: 0; /* 重要：允许容器自适应 */
        border: 1px solid #dcdfe6;
        border-radius: 12px;
        overflow-y: auto; /* 垂直滚动 */
        background-color: #fafafa;
        padding: 0;
        color: #000;
    }

    .posts-container::-webkit-scrollbar {
        width: 6px;
    }

    .posts-container::-webkit-scrollbar-track {
        background: #f5f5f5;
        border-radius: 3px;
    }

    .posts-container::-webkit-scrollbar-thumb {
        background: #c0c0c0;
        border-radius: 3px;
    }

    .posts-container::-webkit-scrollbar-thumb:hover {
        background: #a0a0a0;
    }

    .posts-container h3 {
        position: sticky;
        top: 0;
        background-color: #fafafa;
        margin: 0;
        padding: 12px 16px;
        font-size: 20px;
        font-weight: 600;
        border-bottom: 1px solid #dcdfe6;
        z-index: 10;
    }

    .posts-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
    }

    .post-item {
        background: #fff;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 1px 4px rgb(0 0 0 / 0.1);
    }

        .post-item h4 {
            margin: 0 0 6px 0;
            font-size: 18px;
            color: #333;
        }

        .post-item p {
            margin: 0;
            color: #666;
            font-size: 14px;
        }

    /* 右下角反馈按钮 */
    .feedback-button {
        position: fixed;
        right: 30px;
        bottom: 30px;
        z-index: 1000;
        min-width: 120px;
        height: 50px;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        gap: 8px;
        padding: 0 16px;
    }

    .avatar {
        width: 60px !important;
        height: 60px !important;
        border-radius: 50% !important;
        object-fit: cover;
        flex-shrink: 0; 
    }

    .logout-button {
        margin: auto auto 0 auto;
        width: 80%;
        height: 40px;
        font-size: 16px;
        color: #f56c6c;
        border-color: #f56c6c;
    }

        .logout-button:hover {
            background-color: #f56c6c;
            color: white;
        }

    /* 学习记录对话框样式 */
    .record-container {
        padding: 20px;
    }

    .chart-container {
        width: 100%;
        height: 400px;
        margin-bottom: 20px;
        border-radius: 8px;
        background-color: #fafafa;
    }

    .record-summary {
        display: flex;
        justify-content: space-around;
        padding: 20px;
        background-color: #f8f9fa;
        border-radius: 8px;
        border: 1px solid #e9ecef;
    }

    .summary-item {
        text-align: center;
    }

    .summary-label {
        display: block;
        font-size: 14px;
        color: #666;
        margin-bottom: 8px;
    }

    .summary-value {
        display: block;
        font-size: 24px;
        font-weight: bold;
        color: #409EFF;
    }

    /* 对话框样式优化 */
    :deep(.el-dialog) {
        border-radius: 12px;
        overflow: hidden;
    }

    :deep(.el-dialog__header) {
        background-color: #f8f9fa;
        border-bottom: 1px solid #e9ecef;
        padding: 20px;
    }

    :deep(.el-dialog__title) {
        font-size: 18px;
        font-weight: bold;
        color: #333;
    }

    :deep(.el-dialog__body) {
        padding: 0;
    }

    :deep(.el-dialog__footer) {
        padding: 15px 20px;
        border-top: 1px solid #e9ecef;
        background-color: #f8f9fa;
    }

    .friends-circle {
        max-width: 100%;
        margin: 0;
        background: #f5f5f5;
        min-height: 0vh;
        display: flex;
        flex-direction: column;
        overflow: hidden; /* 确保内容不会超出圆角边界 */
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); /* 可选：添加阴影效果 */
        height: 100%;
    }

    /* 顶部操作栏 - 改为白色背景 */
    .friends-circle .circle-header {
        background: white;
        padding: 16px 20px;
        border-bottom: 1px solid #eee;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: sticky;
        top: 0;
        z-index: 100;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        border-radius: 8px 8px 8px 8px; /* 只有顶部圆角 */
    }

    .friends-circle .circle-header h2 {
        margin: 0;
        color: #333;
        font-size: 18px;
        font-weight: 500;
    }

    /* 发布按钮样式 */
    .friends-circle .el-button--primary {
        background: #07c160;
        border-color: #07c160;
        border-radius: 4px;
        font-size: 14px;
        color: white;
    }

    /* 帖子列表容器 - 添加滚动 */
    .friends-circle .posts-container {
        flex: 1;
        overflow-y: auto;
        background: white;
        padding: 0;
        min-height: 0; /* 重要：允许容器缩小 */
    }

    /* 自定义滚动条样式 */
    .friends-circle .posts-container::-webkit-scrollbar {
        width: 8px;
    }

    .friends-circle .posts-container::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 4px;
    }

    .friends-circle .posts-container::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 4px;
    }

    .friends-circle .posts-container::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
    }

    /* 单个帖子样式 */
    .friends-circle .post-item {
        flex-shrink: 0;
        background: white;
        margin-bottom: 0;
        border-radius: 0;
        box-shadow: none;
        border: none;
        border-bottom: 1px solid #f0f0f0;
        padding: 15px 20px;
        min-width: 0;
        overflow: hidden;
        box-sizing: border-box;
}

    .friends-circle .post-item:hover {
        background: #fafafa;
    }

    .friends-circle .post-item .el-card__body {
        padding: 0;
    }

    /* 帖子头部 - 保持原有的水平布局 */
    .friends-circle .post-header {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 15px;
        position: relative;
    }

    .friends-circle .post-header .el-avatar {
        margin-right: 0;
        flex-shrink: 0;
        width: 40px;
        height: 40px;
    }

    /* 用户信息区域 - 垂直布局 */
    .friends-circle .user-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-right: auto;
        text-align: left;
    }

    .friends-circle .user-info h4 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #576b95;
        line-height: 1.2;
        text-align: left;
    }

    .friends-circle .post-time {
        font-size: 12px;
        color: #999;
        margin: 0;
        line-height: 1;
        margin-top: 2px;
        text-align: left;
    }

    /* 删除按钮 - 放在右上角 */
    .friends-circle .post-actions {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        align-items: center;
    }

    /* 删除按钮样式 */
    .friends-circle .delete-button {
        color: #909399;
        padding: 4px 8px;
        border-radius: 4px;
        transition: all 0.2s;
        font-size: 13px;
        border: none;
        background: none;
        cursor: pointer;
    }

    .friends-circle .delete-button:hover {
        color: #f56c6c;
        background-color: #fef0f0;
    }

    /* 删除按钮图标 */
    .friends-circle .delete-button .el-icon {
        margin-right: 4px;
        font-size: 12px;
    }

    /* 帖子内容 */
    .friends-circle .post-content {
        margin: 0 0 12px 52px;
        padding-left: 0;
        min-width: 0;
        overflow: hidden;
        max-width: calc(100% - 52px); /* 减去左边距 */
        text-align: left;
    }


    /* 帖子底部操作区 - 也要对齐 */
    .friends-circle .post-footer {
        padding-left: 52px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 8px;
    }

    /* 修复帖子内容中的文本换行 */
    .friends-circle .post-text {
        font-size: 16px;
        line-height: 1.5;
        color: #191919;
        margin: 0 0 10px 0;
        word-wrap: break-word;
        word-break: break-all; /* 强制长单词换行 */
        overflow-wrap: break-word;
        white-space: pre-wrap;
        max-width: 100%;
        text-align: left;
        hyphens: auto; /* 自动断字 */
    }

    .friends-circle .post-image {
        margin-bottom: 10px;
    }

    .friends-circle .post-image .el-image {
        max-width: 100%;
        border-radius: 6px;
        cursor: pointer;
        max-height: 300px;
        object-fit: cover;
    }

    /* 点赞评论统计 */
    .friends-circle .post-stats {
        display: flex;
        gap: 15px;
        font-size: 13px;
        color: #999;
    }

    .friends-circle .post-stats span {
        cursor: pointer;
    }

    .friends-circle .post-stats span:hover {
        color: #576b95;
    }

    /* 点赞按钮 */
    .friends-circle .like-button {
        background: none;
        border: none;
        color: #999;
        font-size: 13px;
        cursor: pointer;
        padding: 4px 8px;
        display: flex;
        align-items: center;
        border-radius: 4px;
        transition: all 0.2s;
    }

    .friends-circle .like-button:hover {
        background: #f0f0f0;
        color: #576b95;
    }

    .friends-circle .like-button.liked {
        color: #fa5151;
        background: #fef0f0;
    }

    /* 评论区域 - 微信风格 */
    .friends-circle .comments-section {
        background: #f0f0f0;
        padding: 8px 12px;
        margin: 8px 0 0 52px;
        border-radius: 4px;
        border: none;
    }


    /* 评论列表 */
    .friends-circle .comments-list {
        margin-bottom: 8px;
    }


    /* 评论项 - 微信风格的紧凑布局 */
    .friends-circle .comment-item {
        display: block;
        margin-bottom: 12px;
        font-size: 14px;
        line-height: 1.4;
    }

    .friends-circle .comment-item:last-child {
        margin-bottom: 0;
    }

    /* 评论头部（头像+内容区域） */
    .friends-circle .comment-header {
        display: flex;
        align-items: flex-start;
        gap: 8px;
    }

    /* 评论头像 */
    .friends-circle .comment-avatar {
        flex-shrink: 0;
        width: 20px !important;
        height: 20px !important;
    }

    /* 评论主体区域 */
    .friends-circle .comment-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    /* 评论右侧区域（时间+删除按钮） */
    .friends-circle .comment-right {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
    }

    /* 评论删除按钮 */
    .friends-circle .comment-delete-button {
        color: #909399;
        padding: 2px 4px;
        border-radius: 2px;
        transition: all 0.2s;
        font-size: 11px;
        border: none;
        background: none;
        cursor: pointer;
        min-width: auto;
        height: auto;
    }

    .friends-circle .comment-delete-button:hover {
        color: #f56c6c;
        background-color: #fef0f0;
    }

    .friends-circle .comment-delete-button:focus {
        outline: none;
    }

    /* 第一行：昵称和时间 */
    .friends-circle .comment-first-line {
        display: flex;
        justify-content: space-between; /* 左右对齐 */
        align-items: center;
        width: 100%;
        gap: 8px;
    }

    /* 评论用户名 - 左对齐 */
    .friends-circle .comment-user {
        font-weight: 500;
        color: #576b95;
        cursor: pointer;
        font-size: 14px;
        line-height: 1.2;
        flex-shrink: 0; /* 防止被压缩 */
    }

    .friends-circle .comment-user:hover {
        text-decoration: underline;
    }

    /* 评论时间 - 右对齐 */
    .friends-circle .comment-time {
        font-size: 11px;
        color: #999;
        line-height: 1.2;
        flex-shrink: 0; /* 防止被压缩 */
        margin-left: auto; /* 确保右对齐 */
    }

    /* 评论内容 - 第二行，左对齐，可换行 */
    .friends-circle .comment-content {
        color: #191919;
        line-height: 1.4;
        word-wrap: break-word;
        word-break: break-word;
        white-space: pre-wrap;
        font-size: 14px;
        text-align: left;
        margin: 0;
    }

    /* 评论用户名（包含冒号） */
    .friends-circle .comment-user {
        font-weight: 500;
        color: #576b95;
        cursor: pointer;
    }

    .friends-circle .comment-user:hover {
        text-decoration: underline;
    }

    /* 分隔符冒号 */
    .friends-circle .comment-colon {
        color: #576b95;
        display: inline;
        margin: 0 2px 0 0; /* 冒号后面留小间距 */
    }

    /* 评论文本内容 */
    .friends-circle .comment-text {
        color: #191919;
        line-height: 1.4;
        word-wrap: break-word;
        word-break: break-word;
        white-space: pre-wrap; /* 保持换行 */
    }

    /* 评论时间 */
    .friends-circle .comment-time {
        font-size: 11px;
        color: #999;
        margin: 2px 0 0 0;
        line-height: 1;
    }


    /* 暂无评论和加载状态 */
    .friends-circle .no-comments,
    .friends-circle .loading-comments {
        text-align: center;
        color: #999;
        font-size: 13px;
        padding: 8px 0;
        margin-bottom: 8px;
    }

    /* 可点击的统计数字 */
    .friends-circle .clickable-stat {
        cursor: pointer;
        transition: color 0.2s;
    }

    .friends-circle .clickable-stat:hover {
        color: #576b95 !important;
    }

    /* 操作按钮容器 */
    .friends-circle .action-buttons {
        display: flex;
        gap: 8px;
        align-items: center;
    }

    /* 评论按钮 */
    .friends-circle .comment-button {
        background: none;
        border: none;
        color: #999;
        font-size: 13px;
        cursor: pointer;
        padding: 4px 8px;
        display: flex;
        align-items: center;
        border-radius: 4px;
        transition: all 0.2s;
    }

    .friends-circle .comment-button:hover {
        background: #f0f0f0;
        color: #576b95;
    }

    /* 评论输入框 */
    .friends-circle .comment-input {
        margin-top: 8px;
        display: flex;
        gap: 8px;
        padding-top: 8px;
        border-top: 1px solid #e0e0e0;
        align-items: flex-end;
    }

    .friends-circle .comment-input .el-input {
        flex: 1;
    }

    .friends-circle .comment-input .el-textarea__inner {
        border-radius: 4px;
        background: white;
        border: 1px solid #ddd;
        font-size: 14px;
        line-height: 1.4;
        padding: 8px 12px;
        resize: none; /* 禁止用户调整大小 */
        min-height: 60px; /* 最小高度 */
        max-height: 120px; /* 最大高度 */
        word-wrap: break-word;
        white-space: pre-wrap; /* 保留换行 */
        font-family: inherit;
        transition: border-color 0.2s;
    }

    .friends-circle .comment-input .el-textarea__inner:focus {
        border-color: #07c160;
        outline: none;
    }

    .friends-circle .comment-input .el-input__wrapper {
        border-radius: 4px;
        background: white;
        border: 1px solid #ddd;
        font-size: 14px;
    }

    .friends-circle .comment-input .el-button {
        border-radius: 4px;
        background: #07c160;
        border-color: #07c160;
        font-size: 13px;
        height: 32px;
        padding: 0 16px;
        flex-shrink: 0; /* 按钮不缩小 */
        align-self: flex-end; /* 按钮对齐到底部 */
    }

    .friends-circle .create-post {
        background: white;
        margin: 0;
        padding: 20px;
        border-radius: 12px; /* 中等圆角 */
        margin-bottom: 20px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }


    /* 发布帖子对话框样式 */
    .friends-circle .create-post-form {
        padding: 10px 0;
    }

    .friends-circle .create-post-form .el-textarea__inner {
        border-radius: 4px;
        border: 1px solid #dcdfe6;
        min-height: 120px;
        resize: vertical;
        font-size: 16px;
        line-height: 1.5;
    }

    .friends-circle .create-post-form .el-textarea__inner:focus {
        border-color: #07c160;
    }

    /* 加载更多和底部内容 */
    .friends-circle .load-more {
        text-align: center;
        padding: 20px;
    }

    .friends-circle .no-more {
        text-align: center;
        padding: 20px;
        color: #999;
        font-size: 14px;
    }

    @media (max-width: 1200px) {
        .main-container {
            flex-direction: column;
            gap: 20px;
        }
        
        .left-section {
            flex: none;
            width: 100%;
            max-width: none;
            min-width: auto;
            height: auto;
            max-height: none;
        }
        
        .right-section {
            flex: none;
            width: 100%;
            min-width: auto;
        }
    }

    /* 响应式样式 */
    @media (max-width: 768px) {
        .friends-circle .comments-section {
            margin-left: 48px;
            padding: 6px 10px;
        }
        
        .friends-circle .comment-content {
            font-size: 13px;
        }
        
        .friends-circle .comment-time {
            font-size: 10px;
        }
        
        .friends-circle .comment-avatar {
            width: 18px !important;
            height: 18px !important;
        }

        .friends-circle .comment-input {
            flex-direction: column;
            align-items: stretch;
        }
        
        .friends-circle .comment-input .el-button {
            align-self: flex-end;
            width: 60px;
            margin-top: 8px;
        }
    }

</style>