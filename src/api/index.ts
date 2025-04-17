import axios, { type AxiosInstance } from 'axios';

// 创建 Axios 实例，设置基础 URL
const apiClient: AxiosInstance = axios.create({
    baseURL: 'http://your-backend-host:5000/api', // 将 this URL 替换为你的后端 API 地址
    headers: {
        'Content-Type' : 'application/json'
    }
});

export default apiClient;

