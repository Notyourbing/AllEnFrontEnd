import axios, { type AxiosInstance } from 'axios';
import { 
    getArticles, 
    getArticleById, 
    submitArticleAnswers, 
    type ArticleParams, 
    type Article, 
    type ArticleDetail, 
    type ArticleResponse, 
    type Question,
    type SubmitAnswersRequest,
    getUserCompletedArticlesCount,
    getUserArticleHighestScore 
} from './article';

/**
 * 创建全局API客户端实例
 * 配置基础URL和请求头
 */
const apiClient: AxiosInstance = axios.create({
    baseURL: '/api', // 使用相对路径，让Vite代理处理请求转发
    headers: {
        'Content-Type' : 'application/json'
    }
});

// 导出API函数和类型定义，使其可在其他组件中使用
export { 
    getArticles, 
    getArticleById, 
    submitArticleAnswers,
    getUserCompletedArticlesCount,
    getUserArticleHighestScore,
    type Article, 
    type ArticleDetail,
    type ArticleParams,
    type Question,
    type ArticleResponse,
    type SubmitAnswersRequest 
};
export default apiClient;

