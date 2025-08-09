import api from "./index";

export interface RawSearchItem {
  friendsId: string;        // 对方的 userId
  friendName: string;
  friendAvatarUrl?: string;
}

// 好友记录
export interface FriendRecord {
    friendsId: number;
    userId: string;
    friendUserId: string;
    status: number;                     // 1=已添加, 2=待确认, 3=已拒绝
    createdAt: string;
    updatedAt: string;
}

// 好友请求项
export interface RequestItem{
    id: number;
    fromUserId: string;
    toUserId: string;
}

// 搜索好友
export interface SearchResult {
    userId: string;
    name: string;
    avatar?: string;
}

export const FriendsAPI = {
    list:                   () => api.get<FriendRecord[]>(`/Friends`),
    incoming:               () => api.get<RequestItem[]>(`/Friends/incoming`),
    sent:                   () => api.get<RequestItem[]>(`/Friends/sent-requests`),
    request:                (toUserId: string) => api.post('Friends/requests', { toUserId }),
    respond:                (requestId:number, status:number) => api.put('Friends/status',{ requestId, status }),
    remove:                 (friendsId:number) => api.delete(`/Friends/${friendsId}`),
    check:                  (friendUserId: string) => api.get<{status: number}>(`/Friends/check/${friendUserId}`),
    count:                  () => api.get<{count: number}>(`/Friends/count`),

    searchRaw: (q: string) =>
    api.get<RawSearchItem[]>('/Friends/search', { params: { q } }),

    // 映射
    search: async (nickname: string) => {
    const { data } = await api.get<RawSearchItem[]>('/Friends/search-users', { params: { nickname } });
    const normalized: SearchResult[] = data.map(it => ({
      userId: it.friendsId,
      name: it.friendName,
      avatar: it.friendAvatarUrl,
    }));
    return { data: normalized };
  },
};
