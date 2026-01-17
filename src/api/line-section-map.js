import { get } from './api.js';
console.log('线路断面满载率地图API模块已加载');

/**
 * 线路断面满载率地图相关API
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
 * data字段说明（获取线路断面满载率地图数据接口）：
 * {
 *   "records": [              // 当前页数据列表
 *     {
 *       "lineCode": "LINE001",          // 线路编码
 *       "lineName": "1号线",             // 线路名称
 *       "startStationId": 100,          // 起始站ID
 *       "startStationName": "天安门东",   // 起始站名称
 *       "startLongitude": 116.4074,     // 起始站经度
 *       "startLatitude": 39.9163,       // 起始站纬度
 *       "endStationId": 101,            // 终点站ID
 *       "endStationName": "天安门西",     // 终点站名称
 *       "endLongitude": 116.3972,       // 终点站经度
 *       "endLatitude": 39.9181,         // 终点站纬度
 *       "flowDate": "2024-01-15",       // 统计日期
 *       "hour": 8,                      // 小时（0-23）
 *       "timeRange": "08:00-08:59",     // 时间范围显示（如：08:00-08:59）
 *       "passengerCount": 1250,         // 客流量
 *       "trainCapacity": 1500,          // 列车总运力
 *       "loadRate": 83.33,              // 满载率（百分比）
 *       "lineType": "地铁"               // 线路类型
 *     }
 *   ],
 *   "total": 150,                       // 总记录数
 *   "size": 10,                         // 每页大小
 *   "current": 1,                       // 当前页码
 *   "pages": 15                         // 总页数
 * }
 * 
 * data字段说明（获取所有线路信息接口）：
 * [
 *   {
 *     "lineCode": "LINE001",            // 线路编码
 *     "lineName": "1号线",               // 线路名称
 *     "lineType": "地铁"                 // 线路类型
 *   },
 *   {
 *     "lineCode": "LINE002",            // 线路编码
 *     "lineName": "2号线",               // 线路名称
 *     "lineType": "地铁"                 // 线路类型
 *   }
 * ]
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
 * 获取线路断面满载率地图数据
 * @param {Object} params - 查询参数
 * @param {string} params.lineCode - 线路编码，用于筛选特定线路
 * @param {string} params.flowDate - 统计日期，格式：yyyy-MM-dd
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd，与endDate配合使用
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd，与startDate配合使用
 * @param {number} params.startHour - 开始小时，0-23
 * @param {number} params.endHour - 结束小时，0-23
 * @param {number} params.startStationId - 起始站ID，优先级高于startStationName
 * @param {number} params.endStationId - 终点站ID，优先级高于endStationName
 * @param {string} params.startStationName - 起始站名称，当未指定startStationId时使用
 * @param {string} params.endStationName - 终点站名称，当未指定endStationId时使用
 * @param {number} [params.page] - 页码，从1开始，默认值：1
 * @param {number} [params.size] - 每页大小，默认值：10
 * @returns {Promise}
 */
export const getLineSectionLoadRateMap = (params) => {
  console.log('调用获取线路断面满载率地图数据API，参数:', params);
  return get('/line-section-map/load-rate-map', params);
};

/**
 * 获取所有线路信息
 * @returns {Promise}
 */
export const getAllLines = () => {
  console.log('调用获取所有线路信息API');
  return get('/line-section-map/lines');
};