import { get } from './api.js';
console.log('OD热力图API模块已加载');

/**
 * OD热力图相关API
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
 * data字段说明（获取指定日期的OD热力图数据接口）：
 * [{
 *   "originStationId": 1,         // 起始站点ID
 *   "originStationName": "北京南站", // 起始站点名称
 *   "destStationId": 2,           // 目标站点ID
 *   "destStationName": "上海虹桥",  // 目标站点名称
 *   "passengerFlow": 1500,        // 客流量（上客量+下客量）
 *   "travelDate": "2024-01-01",   // 乘车日期
 *   "heatValue": 0.2500,          // 热力值（该OD对客流量/总客流量）
 *   "rank": 1                     // 排名（按客流量排序）
 * }]
 * 
 * data字段说明（获取日期范围的OD热力图数据接口）：
 * [{
 *   "originStationId": 1,         // 起始站点ID
 *   "originStationName": "北京南站", // 起始站点名称
 *   "destStationId": 2,           // 目标站点ID
 *   "destStationName": "上海虹桥",  // 目标站点名称
 *   "passengerFlow": 10500,       // 客流量（上客量+下客量）
 *   "travelDate": "2024-01-01 to 2024-01-07", // 乘车日期范围
 *   "heatValue": 0.2500,          // 热力值（该OD对客流量/总客流量）
 *   "rank": 1                     // 排名（按客流量排序）
 * }]
 * 
 * data字段说明（获取指定出发站点的OD热力图数据接口）：
 * [{
 *   "originStationId": 1,         // 起始站点ID
 *   "originStationName": "北京南站", // 起始站点名称
 *   "destStationId": 2,           // 目标站点ID
 *   "destStationName": "上海虹桥",  // 目标站点名称
 *   "passengerFlow": 1500,        // 客流量（上客量+下客量）
 *   "travelDate": "2024-01-01",   // 乘车日期
 *   "heatValue": 0.5000,          // 热力值（该OD对客流量/总客流量）
 *   "rank": 1                     // 排名（按客流量排序）
 * }]
 * 
 * data字段说明（获取指定到达站点的OD热力图数据接口）：
 * [{
 *   "originStationId": 1,         // 起始站点ID
 *   "originStationName": "北京南站", // 起始站点名称
 *   "destStationId": 2,           // 目标站点ID
 *   "destStationName": "上海虹桥",  // 目标站点名称
 *   "passengerFlow": 1500,        // 客流量（上客量+下客量）
 *   "travelDate": "2024-01-01",   // 乘车日期
 *   "heatValue": 0.6000,          // 热力值（该OD对客流量/总客流量）
 *   "rank": 1                     // 排名（按客流量排序）
 * }]
 * 
 * data字段说明（获取指定日期的OD热力图数据DTO格式接口）：
 * {
 *   "odData": [{                  // OD数据列表
 *     "originStation": {
 *       "stationId": 1,           // 站点ID
 *       "stationName": "北京南站"   // 站点名称
 *     },
 *     "destStation": {
 *       "stationId": 2,           // 站点ID
 *       "stationName": "上海虹桥"   // 站点名称
 *     },
 *     "passengerFlow": 1500,      // 客流量
 *     "dateRange": "2024-01-01",  // 日期范围
 *     "heatValue": 0.2500         // 热力值
 *   }],
 *   "dateRange": "2024-01-01",    // 日期范围
 *   "totalRecords": 1             // 总记录数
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
 * 获取指定日期的OD热力图数据
 * @param {Object} params - 查询参数
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODHeatmapByDate = (params) => {
  console.log('调用获取指定日期的OD热力图数据API，参数:', params);
  return get('/od-heatmap/by-date', params);
};

/**
 * 获取日期范围的OD热力图数据
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODHeatmapByDateRange = (params) => {
  console.log('调用获取日期范围的OD热力图数据API，参数:', params);
  return get('/od-heatmap/by-date-range', params);
};

/**
 * 获取指定出发站点的OD热力图数据
 * @param {Object} params - 查询参数
 * @param {number} params.stationId - 站点ID
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODHeatmapByDepartureStation = (params) => {
  console.log('调用获取指定出发站点的OD热力图数据API，参数:', params);
  return get('/od-heatmap/by-departure-station', params);
};

/**
 * 获取指定到达站点的OD热力图数据
 * @param {Object} params - 查询参数
 * @param {number} params.stationId - 站点ID
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODHeatmapByArrivalStation = (params) => {
  console.log('调用获取指定到达站点的OD热力图数据API，参数:', params);
  return get('/od-heatmap/by-arrival-station', params);
};

/**
 * 获取指定日期的OD热力图数据（DTO格式）
 * @param {Object} params - 查询参数
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODHeatmapDtoByDate = (params) => {
  console.log('调用获取指定日期的OD热力图数据DTO格式API，参数:', params);
  return get('/od-heatmap/dto-by-date', params);
};