import { get, post } from './api.js';
console.log('高峰时段统计API模块已加载');

/**
 * 高峰时段统计相关API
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
 * data数组元素字段说明（获取指定日期的高峰时段统计信息接口）：
 * [{
 *   "startTime": "08:00:00",  // 时段开始时间，格式：HH:mm:ss
 *   "endTime": "09:00:00",    // 时段结束时间，格式：HH:mm:ss
 *   "passengerCount": 1500,   // 客流量（上车人数+下车人数）
 *   "isPeak": true,          // 是否为高峰期
 * }]
 * 
 * data数组元素字段说明（获取最拥挤的三个连续时段接口）：
 * [{
 *   "startTime": "08:00:00",  // 时段开始时间，格式：HH:mm:ss
 *   "endTime": "09:00:00",    // 时段结束时间，格式：HH:mm:ss
 *   "passengerCount": 1500,   // 客流量（上车人数+下车人数）
 *   "isPeak": true,           // 是否为高峰期（此接口返回值为true）
 * }]
 * 
 * data对象字段说明（获取站点指定日期客流量最高的时段接口）：
 * {
 *   "startTime": "08:00:00",  // 时段开始时间，格式：HH:mm:ss
 *   "endTime": "09:00:00",    // 时段结束时间，格式：HH:mm:ss
 *   "passengerCount": 1500,   // 客流量
 *   "stationId": 1,           // 站点ID
 *   "stationName": "北京南站"    // 站点名称
 * }
 * 
 * data数组元素字段说明（根据站点ID和日期获取该站点所有时段的客流量接口）：
 * [{
 *   "startTime": "06:00:00",  // 时段开始时间，格式：HH:mm:ss
 *   "endTime": "07:00:00",    // 时段结束时间，格式：HH:mm:ss
 *   "passengerCount": 1250,   // 该时段的客流量
 *   "isPeak": false,          // 是否为高峰时段，基于灵敏度配置判断
 *   "sensitivity": 0.75       // 灵敏度配置值，用于高峰时段判断
 * }]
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
 * 获取指定日期的高峰时段统计信息
 * @param {Object} params - 查询参数
 * @param {string} params.date - 日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getPeakHours = (params) => {
  console.log('调用高峰时段统计信息API，参数:', params);
  return get('/peak-hour-stat/peak-hours', params);
};

/**
 * 获取最拥挤的三个连续时段
 * @param {Object} params - 查询参数
 * @param {string} params.date - 日期，格式：yyyy-MM-dd
 * @param {number} params.sensitivity - 灵敏度调节参数(0.0-1.0)，用于调整算法对客流密度的敏感度，默认值为0.15
 * @returns {Promise}
 */
export const getTop3ConsecutivePeaks = (params) => {
  console.log('调用最拥挤三个连续时段API，参数:', params);
  return get('/peak-hour-stat/top3-consecutive-peaks', params);
};

/**
 * 获取站点指定日期客流量最高的时段
 * @param {Object} params - 查询参数
 * @param {number} params.stationId - 站点ID
 * @param {string} params.date - 日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getTopPeakHourByStation = (params) => {
  console.log('调用获取站点指定日期客流量最高时段API，参数:', params);
  return get('/peak-hour-stat/top-peak-hour-by-station', params);
};

/**
 * 根据站点ID和日期获取该站点所有时段的客流量
 * @param {Object} params - 查询参数
 * @param {number} params.stationId - 站点ID，用于指定查询的站点
 * @param {string} params.date - 日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getHourlyStatByStation = (params) => {
  console.log('调用根据站点ID和日期获取该站点所有时段客流量API，参数:', params);
  return get('/peak-hour-stat/hourly-stat-by-station', params);
};