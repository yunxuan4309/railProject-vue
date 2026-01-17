import { get } from './api.js';
console.log('客流统计API模块已加载');

/**
 * 客流统计相关API
 * 
 * 返回体数据格式说明:
 * 正常响应:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": [],               // 响应数据（数组）
 *   "timestamp": "..."        // 时间戳
 * }
 * 
 * data数组元素字段说明：
 * {
 *   "beginDate": "2024-01-01",    // 统计开始日期
 *   "endDate": "2024-01-01",      // 统计结束日期
 *   "periodType": "daily",        // 统计周期类型（daily/weekly/monthly）
 *   "passengerFlow": 15000,       // 客流量（上客量+下客量）
 *   "comparisonRate": 2.50,       // 环比增长率
 *   "yearOnYearRate": 5.20,       // 同比增长率
 *   "isHoliday": 1                // 是否为节假日（0-否，1-是）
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
 * 日客流统计接口
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getDailyPassengerFlow = (params) => {
  console.log('调用日客流统计API，参数:', params);
  return get('/statistics/daily', params);
};

/**
 * 周客流统计接口
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getWeeklyPassengerFlow = (params) => {
  console.log('调用周客流统计API，参数:', params);
  return get('/statistics/weekly', params);
};

/**
 * 月客流统计接口
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getMonthlyPassengerFlow = (params) => {
  console.log('调用月客流统计API，参数:', params);
  return get('/statistics/monthly', params);
};