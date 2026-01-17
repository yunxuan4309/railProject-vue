import axios from 'axios'
import ResponseInterceptor from '../utils/response-interceptor.js'

// 从环境变量获取后端端口配置
const backendPort = import.meta.env.VITE_BACKEND_PORT || '9080';
const baseURL = import.meta.env.VITE_API_BASE_URL || `/api`;

// 创建axios实例
const api = axios.create({
    baseURL: baseURL,
    timeout: 10000
})

// 请求拦截器
api.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        console.log('API请求:', config.method?.toUpperCase(), config.url, config);
        return config
    },
    error => {
        console.error('API请求错误:', error);
        return Promise.reject(error)
    }
)

// 响应拦截器 - 数据响应防撞
api.interceptors.response.use(
    response => {
        console.log('API响应原始数据:', response);
        const handledResponse = ResponseInterceptor.handleSuccess(response);
        console.log('API响应处理后数据:', handledResponse);
        return handledResponse;
    },
    error => {
        console.error('API响应错误:', error);
        return ResponseInterceptor.handleError(error)
    }
)

// 基础API方法
export const get = (url, params = {}) => api.get(url, { params })
export const post = (url, data = {}, config = {}) => api.post(url, data, config)
export const put = (url, data = {}, config = {}) => api.put(url, data, config)
export const deleteRequest = (url, config = {}) => api.delete(url, config)
export const patch = (url, data = {}, config = {}) => api.patch(url, data, config)

export default api
