import { get, post } from './api.js';
console.log('灵敏度配置API模块已加载');

/**
 * 灵敏度配置相关API
 * 
 * 返回体数据格式说明:
 * 正常响应:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": {},               // 响应数据
 *   "timestamp": "..."        // 时间戳
 * }
 * 
 * data对象字段说明（根据配置类型获取灵敏度配置接口）：
 * {
 *   "id": 1,                             // 配置ID
 *   "configName": "高峰时段统计灵敏度",   // 配置名称
 *   "configType": "peak_hour_sensitivity", // 配置类型
 *   "sensitivityValue": 0.15,           // 灵敏度值（0.0-1.0），该配置可用于繁忙指数的权重配置和高峰时段灵敏度配置，范围均在0到1之间
 *   "description": "用于高峰时段统计算法的灵敏度参数...", // 配置描述
 *   "createTime": "2023-10-15T10:30:00", // 创建时间
 *   "updateTime": "2023-10-15T10:30:00", // 更新时间
 *   "createUser": null,                  // 创建用户
 *   "updateUser": "system",              // 更新用户
 *   "isDeleted": 0                       // 是否删除（0-未删除，1-已删除）
 * }
 * 
 * data字段说明（根据配置类型更新灵敏度值接口）：
 * true/false                              // 更新结果，true表示成功，false表示失败
 * 
 * data字段说明（获取高峰时段统计的灵敏度配置接口）：
 * 0.15                                  // 灵敏度值，该配置可用于繁忙指数的权重配置和高峰时段灵敏度配置，范围均在0到1之间
 * 
 * data字段说明（更新高峰时段统计的灵敏度配置接口）：
 * true/false                              // 更新结果，true表示成功，false表示失败
 * 
 * 错误响应:
 * {
 *   "success": false,          // 响应是否成功
 *   "code": 500,              // 响应状态码
 *   "message": "错误信息",     // 响应消息
 *   "data": null,             // 响应数据
 *   "timestamp": "..."       // 时间戳
 * }
 * 
 * 具体数据格式请参考接口文档
 */

/**
 * 根据配置类型获取灵敏度配置
 * @param {Object} params - 查询参数
 * @param {string} params.configType - 配置类型
 * @returns {Promise}
 */
export const getSensitivityConfigByType = (params) => {
  console.log('调用根据配置类型获取灵敏度配置API，参数:', params);
  return get('/sensitivity-config/get-by-type', params);
};

/**
 * 根据配置类型更新灵敏度值
 * @param {Object} params - 更新参数
 * @param {string} params.configType - 配置类型
 * @param {number} params.sensitivityValue - 灵敏度值，范围0.0-1.0，该配置可用于繁忙指数的权重配置和高峰时段灵敏度配置，范围均在0到1之间
 * @returns {Promise}
 */
export const updateSensitivityConfigByType = (params) => {
  console.log('调用根据配置类型更新灵敏度值API，参数:', params);
  // 根据后端接口要求，参数需要作为URL查询参数传递
  return post('/sensitivity-config/update-by-type', null, {
    params: params
  });
};

/**
 * 获取高峰时段统计的灵敏度配置
 * @returns {Promise}
 */
export const getPeakHourSensitivity = () => {
  console.log('调用获取高峰时段统计的灵敏度配置API');
  return get('/sensitivity-config/peak-hour');
};

/**
 * 更新高峰时段统计的灵敏度配置
 * @param {Object} params - 更新参数
 * @param {number} params.sensitivityValue - 灵敏度值，范围0.0-1.0，该配置可用于繁忙指数的权重配置和高峰时段灵敏度配置，范围均在0到1之间
 * @returns {Promise}
 */
export const updatePeakHourSensitivity = (params) => {
  console.log('调用更新高峰时段统计的灵敏度配置API，参数:', params);
  // 根据后端接口要求，参数需要作为URL查询参数传递
  return post('/sensitivity-config/peak-hour', null, {
    params: params
  });
};