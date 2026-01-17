import { get } from './api.js';
console.log('满载率统计API模块已加载');

/**
 * 满载率统计相关API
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
 * data数组元素字段说明（区间每小时满载率数据）：
 * [{
 *   "lineCode": "G1234",              // 线路编码
 *   "startStationId": 1,              // 起始站ID
 *   "endStationId": 2,                // 终点站ID
 *   "startStationName": "北京南",      // 起始站名称
 *   "endStationName": "上海虹桥",      // 终点站名称
 *   "flowDate": "2024-01-01",         // 统计日期
 *   "hour": 8,                        // 小时（0-23）
 *   "timeRange": "08:00-08:59",       // 时间范围，格式：HH:00-HH:59
 *   "passengerCount": 1200,           // 客流量
 *   "trainCapacity": 1000,            // 列车总运力
 *   "loadRate": 120.0,                // 满载率（百分比）
 *   "trainCode": 1234,                // 列车编码
 *   "trainType": "CR400AF",           // 列车类型
 *   "trainNumber": "G1234",           // 车次
 *   "boardingCount": 600,             // 上客量
 *   "alightingCount": 600             // 下客量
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
 * 区间每小时满载率分页查询接口
 * @param {Object} params - 查询参数
 * @param {string} params.flowDate - 统计日期，格式：yyyy-MM-dd (必填)
 * @param {string} [params.lineCode] - 线路编码，用于筛选特定线路的满载率数据
 * @param {number} [params.startHour] - 开始小时（0-23）
 * @param {number} [params.endHour] - 结束小时（0-23）
 * @param {number} [params.startStationId] - 起始站ID，用于筛选从指定站点出发的区间
 * @param {number} [params.endStationId] - 终点站ID，用于筛选到达指定站点的区间
 * @param {string} [params.startStationName] - 起始站名称，精确匹配
 * @param {string} [params.endStationName] - 终点站名称，精确匹配
 * @param {number} [params.page] - 页码，从1开始，默认值：1
 * @param {number} [params.size] - 每页大小，最大建议100，默认值：10
 * @returns {Promise}
 */
export const getHourlyLoadRate = (params) => {
  console.log('调用区间每小时满载率分页查询API，参数:', params);
  return get('/line-optimization/load-rate/hourly', params);
};