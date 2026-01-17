/**
 * Result类定义 - 统一响应数据格式
 */
class Result {
    constructor(success, code, message, data) {
        this.success = success;
        this.code = code;
        this.message = message;
        this.data = data;
        this.timestamp = new Date().toISOString();
    }

    /**
     * 创建成功响应
     * @param {any} data 响应数据
     * @returns {Result}
     */
    static success(data) {
        return new Result(true, 200, '操作成功', data);
    }

    /**
     * 创建带消息的成功响应
     * @param {string} message 消息
     * @param {any} data 响应数据
     * @returns {Result}
     */
    static successWithMessage(message, data) {
        return new Result(true, 200, message, data);
    }

    /**
     * 创建错误响应
     * @param {number} code 错误码
     * @param {string} message 错误消息
     * @returns {Result}
     */
    static error(code, message) {
        return new Result(false, code, message, null);
    }

    /**
     * 创建默认错误响应
     * @param {string} message 错误消息
     * @returns {Result}
     */
    static errorWithMessage(message) {
        return new Result(false, 500, message, null);
    }

    /**
     * 判断响应是否成功
     * @returns {boolean}
     */
    isSuccess() {
        return this.success;
    }

    /**
     * JSON序列化方法
     * @returns {Object}
     */
    toJSON() {
        return {
            success: this.success,
            code: this.code,
            message: this.message,
            data: this.data,
            timestamp: this.timestamp
        };
    }
}

export default Result;
