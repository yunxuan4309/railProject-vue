import { get } from './api.js';
console.log('枢纽分析API模块已加载');

/**
 * 枢纽分析相关API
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
 * data数组元素字段说明（获取TOP枢纽接口）：
 * [{
 *   "siteId": 1037,                        // 站点ID
 *   "stationName": "重庆北    ",            // 站点名称
 *   "stationLevel": "三等",                 // 站点等级
 *   "degreeCentrality": 78541,             // 度中心性值
 *   "betweennessCentrality": 0.8000000000, // 介数中心性值
 *   "hubLevel": "特级枢纽",                 // 枢纽级别
 *   "trainType": "普速"                    // 网别类型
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
 * 获取TOP枢纽（基于度中心性和介数中心性）
 * @param {Object} params - 查询参数
 * @param {string} params.trainType - 网别筛选参数，可选值：高铁、城际、普速
 * @param {number} params.topN - 返回TOP N个枢纽数量，默认为10
 * @returns {Promise}
 */
export const getTopHubs = (params) => {
  console.log('调用获取TOP枢纽API，参数:', params);
  return get('/hub/top', params);
};