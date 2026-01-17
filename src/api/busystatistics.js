import { get } from './api.js';
console.log('繁忙指数统计API模块已加载');

/**
 * 繁忙指数统计相关API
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
 * data数组元素字段说明（获取站点繁忙指数前20名接口）：
 * [{
 *   "siteId": 1,                    // 站点ID
 *   "siteName": "成都东站",          // 站点名称
 *   "departureCount": 15000,        // 发送量（上客量）
 *   "arrivalCount": 12000,          // 到达量（下客量）
 *   "busyIndex": 12900.0,           // 繁忙指数（发送量 × 0.3 + 到达量 × 0.7）
 *   "rank": 1                       // 站点排名
 * }]
 * 
 * data对象字段说明（获取指定站点指定时间段的繁忙指数接口）：
 * {
 *   "siteId": 1,                    // 站点ID
 *   "siteName": "成都东站",          // 站点名称
 *   "departureCount": 15000,        // 发送量（上客量）
 *   "arrivalCount": 12000,          // 到达量（下客量）
 *   "busyIndex": 12900.0,           // 繁忙指数（发送量 × 0.3 + 到达量 × 0.7）
 *   "rank": null                    // 站点排名（此接口返回null）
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
 * 获取站点繁忙指数前20名
 * @param {Object} params - 查询参数
 * @param {string} params.startTime - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endTime - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getTop20BusyStations = (params) => {
  console.log('调用获取站点繁忙指数前20名API，参数:', params);
  return get('/busy-index-stat/top20', params);
};

/**
 * 获取指定站点指定时间段的繁忙指数
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {string} params.startTime - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endTime - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getStationBusyIndex = (params) => {
  console.log('调用获取指定站点指定时间段的繁忙指数API，参数:', params);
  return get('/busy-index-stat/by-id-and-time', params);
};