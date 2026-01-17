import { get } from './api.js';
console.log('站点角色分类API模块已加载');

/**
 * 站点角色分类相关API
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
 * data字段说明（获取站点角色分类接口）：
 * "DEPARTURE_STATION"          // 始发站 - 主要用于发送旅客的站点
 * "ARRIVAL_STATION"            // 终到站 - 主要用于到达旅客的站点
 * "TRANSFER_STATION"           // 中转站 - 主要用于旅客换乘的站点
 * "PASS_THROUGH_STATION"       // 通过站 - 普通站点
 * 
 * 站点角色判断规则:
 * - 始发站: 发送比例 ≥ 60% (发送人数 / 总客流量)
 * - 终到站: 到达比例 ≥ 60% (到达人数 / 总客流量)
 * - 中转站: 中转比例 ≥ 40% (中转人数 / 总客流量)
 * - 通过站: 不符合以上条件的普通站点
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
 * 根据指定日期的客流数据分析站点角色
 * @param {Object} params - 查询参数
 * @param {number} params.stationId - 站点ID
 * @param {string} params.analysisDate - 分析日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const classifyStationRole = (params) => {
  console.log('调用站点角色分类API，参数:', params);
  return get('/station-role/classify', params);
};