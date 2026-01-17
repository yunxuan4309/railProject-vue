import { get } from './api.js';
console.log('站点客流统计API模块已加载');

/**
 * 站点客流统计相关API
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
 * data数组元素字段说明（根据指定日期范围获取站点客流统计前20名接口）：
 * [{
 *   "siteId": 1037,                   // 站点ID
 *   "siteName": "重庆北    ",           // 站点名称
 *   "boardingCount": 8104,            // 上客量
 *   "alightingCount": 9833,           // 下客量
 *   "totalPassengerCount": 17937,     // 总客流量
 *   "statDate": "2024-01-15"          // 统计日期
 * }]
 * 
 * data对象字段说明（获取指定站点的客流量接口）：
 * {
 *   "id": 1,                          // 统计记录ID
 *   "stationId": 101,                 // 站点ID
 *   "stationName": "北京南站",         // 站点名称
 *   "passengerFlow": 250000,          // 客流量
 *   "statDate": null,                 // 统计日期
 *   "createTime": "2024-01-16T00:00:00" // 创建时间
 * }
 * 
 * data对象字段说明（获取指定站点在指定日期范围内的客流量接口）：
 * {
 *   "id": 1,                          // 统计记录ID
 *   "stationId": 101,                 // 站点ID
 *   "stationName": "北京南站",         // 站点名称
 *   "passengerFlow": 15000,           // 客流量
 *   "statDate": "2024-06-15",         // 统计日期
 *   "createTime": "2024-06-16T00:00:00" // 创建时间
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
 * 根据指定日期范围获取站点客流统计前20名
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getTop20StationsByDate = (params) => {
  console.log('调用获取站点客流统计前20名API，参数:', params);
  return get('/station-passenger-flow-stat/top20-by-date', params);
};

/**
 * 获取指定站点的客流量（默认全部历史数据）
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @returns {Promise}
 */
export const getStationPassengerFlow = (params) => {
  console.log('调用获取指定站点客流量API，参数:', params);
  return get('/station-passenger-flow-stat/getStationPassengerFlow', params);
};

/**
 * 获取指定站点在指定日期范围内的客流量
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getStationPassengerFlowByDate = (params) => {
  console.log('调用获取指定站点在指定日期范围内客流量API，参数:', params);
  return get('/station-passenger-flow-stat/getStationPassengerFlowByDate', params);
};