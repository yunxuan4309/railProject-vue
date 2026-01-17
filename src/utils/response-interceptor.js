import Result from './result.js';

/**
 * 响应拦截器 - 数据响应防撞处理
 */
class ResponseInterceptor {
    // 适配后端响应格式的辅助函数
    static adaptBackendResponse(responseData) {
        // 检查是否为后端新格式 (state, message, data)
        if (responseData && typeof responseData === 'object' && 'state' in responseData) {
            if (responseData.state === 20000) {
                // 成功响应，转换为前端标准格式
                return {
                    success: true,
                    code: 200,
                    message: responseData.message || '操作成功',
                    data: responseData.data,
                    timestamp: new Date().toISOString()
                };
            } else {
                // 失败响应，转换为前端标准格式
                return {
                    success: false,
                    code: responseData.state,
                    message: responseData.message || '操作失败',
                    data: responseData.data || null,
                    timestamp: new Date().toISOString()
                };
            }
        }
        // 如果已经是标准格式或普通数据，直接返回
        return responseData;
    }

    /**
     * 处理成功响应
     * @param {Object} response axios响应对象
     * @returns {Result}
     */
    static handleSuccess(response) {
        console.log('响应拦截器 - 原始响应数据:', response.data);
        
        // 适配后端响应格式
        const adaptedData = ResponseInterceptor.adaptBackendResponse(response.data);
        response.data = adaptedData;
        
        // 检查是否为标准Result格式
        if (response.data && typeof response.data === 'object' &&
            'success' in response.data && 'code' in response.data) {
            console.log('响应拦截器 - 使用标准格式:', response.data);
            return response.data;
        }

        console.log('响应拦截器 - 包装数据:', response.data);
        // 包装成标准Result格式
        return Result.success(response.data);
    }

    /**
     * 处理错误响应
     * @param {Error} error 错误对象
     * @returns {Result}
     */
    static handleError(error) {
        console.error('响应拦截器 - 错误:', error);
        
        if (error.response) {
            // 服务器返回了错误状态码
            const { status, data } = error.response;
            console.error('响应拦截器 - 错误响应:', { status, data });

            if (status === 401) {
                // 未授权处理
                localStorage.removeItem('token');
                localStorage.removeItem('userInfo');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 0);
                return Result.error(401, '登录已过期，请重新登录');
            }

            if (data && typeof data === 'object' && data.message) {
                return Result.error(status, data.message);
            }

            return Result.error(status, `请求失败: ${status}`);
        } else if (error.request) {
            // 请求已发出但没有收到响应
            return Result.error(0, '网络连接错误，请检查网络设置');
        } else {
            // 请求配置错误
            return Result.error(-1, `请求配置错误: ${error.message}`);
        }
    }
}

export default ResponseInterceptor;