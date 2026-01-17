import { get } from './api.js';
console.log('容量匹配度API模块已加载');

/**
 * 容量匹配度相关API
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
 * data对象字段说明（根据站点ID计算容量匹配度接口）：
 * {
 *   "siteId": 1,                    // 站点ID
 *   "siteName": "北京南站",          // 站点名称
 *   "platformCount": 13,            // 站台数量
 *   "peakPassengerFlow": 1500,      // 高峰期客流量
 *   "matchingLevel": "green",       // 匹配等级（green: 绿灯-低于70%，yellow: 黄灯-70-90%，red: 红灯-超90%）
 *   "matchingPercentage": 0.75      // 匹配百分比
 * }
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
 * 根据站点ID计算容量匹配度
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {number} params.peakPassengerFlow - 高峰期客流量，高峰接口所计算出来的结果
 * @returns {Promise}
 */
export const calculateCapacityMatchingBySite = (params) => {
  console.log('调用根据站点ID计算容量匹配度API，参数:', params);
  return get('/capacity-matching/calculate-by-site', params);
};