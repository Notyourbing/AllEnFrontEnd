<template>
  <div class="my-friends-container">
    <div class="user-center-header">
      <h1>我的好友</h1>
    </div>
    
    <div class="friends-content">
      <!-- 搜索和筛选区域 -->
      <div class="friends-search">
        <el-input 
          v-model="searchQuery" 
          placeholder="搜索好友" 
          prefix-icon="el-icon-search"
          clearable
        />
        <el-select v-model="filterStatus" placeholder="状态筛选">
          <el-option label="全部好友" value="all" />
          <el-option label="在线" value="online" />
          <el-option label="离线" value="offline" />
        </el-select>
        <el-button type="primary" icon="el-icon-plus">添加好友</el-button>
      </div>
      
      <!-- 好友列表 -->
      <div class="friends-list">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="我的好友" name="friends">
            <div class="friend-cards">
              <div v-for="friend in filteredFriends" :key="friend.id" class="friend-card">
                <div class="friend-avatar">
                  <el-avatar :size="64" :src="friend.avatar"></el-avatar>
                  <span class="status-indicator" :class="{ 'online': friend.online }"></span>
                </div>
                <div class="friend-info">
                  <h3>{{ friend.name }}</h3>
                  <p>{{ friend.status }}</p>
                </div>
                <div class="friend-actions">
                  <el-button type="text" icon="el-icon-chat-dot-round">聊天</el-button>
                  <el-button type="text" icon="el-icon-view">查看</el-button>
                  <el-dropdown>
                    <span class="el-dropdown-link">
                      <i class="el-icon-more"></i>
                    </span>
                    <el-dropdown-menu slot="dropdown">
                      <el-dropdown-item>发送消息</el-dropdown-item>
                      <el-dropdown-item>查看资料</el-dropdown-item>
                      <el-dropdown-item divided type="danger">删除好友</el-dropdown-item>
                    </el-dropdown-menu>
                  </el-dropdown>
                </div>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="好友请求" name="requests">
            <div class="friend-requests">
              <div v-for="request in friendRequests" :key="request.id" class="request-card">
                <div class="request-avatar">
                  <el-avatar :size="50" :src="request.avatar"></el-avatar>
                </div>
                <div class="request-info">
                  <h3>{{ request.name }}</h3>
                  <p>{{ request.message }}</p>
                </div>
                <div class="request-actions">
                  <el-button size="small" type="primary">接受</el-button>
                  <el-button size="small" type="danger">拒绝</el-button>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';

export default defineComponent({
  name: 'MyFriends',
  setup() {
    const searchQuery = ref('');
    const filterStatus = ref('all');
    const activeTab = ref('friends');
    
    // 模拟好友数据
    const friends = ref([
      { id: 1, name: '张三', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', status: '学习中...', online: true },
      { id: 2, name: '李四', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', status: '最近很忙', online: false },
      { id: 3, name: '王五', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', status: '英语学习进行时', online: true },
      { id: 4, name: '赵六', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', status: '准备四级考试', online: false },
      { id: 5, name: '钱七', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', status: '单词打卡第30天', online: true },
    ]);
    
    // 模拟好友请求数据
    const friendRequests = ref([
      { id: 101, name: '小明', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', message: '我们可以一起学习英语吗？' },
      { id: 102, name: '小红', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png', message: '你好，我是英语专业的学生' },
    ]);
    
    // 过滤好友列表
    const filteredFriends = computed(() => {
      return friends.value.filter(friend => {
        // 搜索过滤
        const matchesSearch = friend.name.toLowerCase().includes(searchQuery.value.toLowerCase());
        
        // 状态过滤
        const matchesStatus = filterStatus.value === 'all' || 
          (filterStatus.value === 'online' && friend.online) || 
          (filterStatus.value === 'offline' && !friend.online);
        
        return matchesSearch && matchesStatus;
      });
    });
    
    return {
      searchQuery,
      filterStatus,
      activeTab,
      friends,
      friendRequests,
      filteredFriends
    };
  }
});
</script>

<style scoped>
.my-friends-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.user-center-header {
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 15px;
}

.friends-search {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.friends-list {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.friend-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.friend-card {
  display: flex;
  align-items: center;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
}

.friend-card:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.friend-avatar {
  position: relative;
  margin-right: 15px;
}

.status-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #909399;
  border: 2px solid #fff;
}

.status-indicator.online {
  background-color: #67c23a;
}

.friend-info {
  flex-grow: 1;
}

.friend-info h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
}

.friend-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.friend-actions {
  display: flex;
  gap: 5px;
}

.request-card {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #ebeef5;
}

.request-avatar {
  margin-right: 15px;
}

.request-info {
  flex-grow: 1;
}

.request-info h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
}

.request-info p {
  margin: 0;
  font-size: 13px;
  color: #606266;
}

.request-actions {
  display: flex;
  gap: 10px;
}
</style>
