import { put } from './api.js';
console.log('站点等级管理API模块已加载');

/**
 * 站点等级管理相关API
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
 * 根据站点ID修改站点等级
 * @param {Object} params - 更新参数
 * @param {number} params.stationId - 站点ID
 * @param {string} params.newGrade - 新的站点等级
 * @returns {Promise}
 */
export const updateStationGrade = (params) => {
  console.log('调用修改站点等级API，参数:', params);
  return put(`/station-grade/update/${params.stationId}`, {
    newGrade: params.newGrade
  });
};

/**
 * 批量修改站点等级
 * @param {Array} stationGrades - 站点等级数组
 * @param {number} stationGrades[].stationId - 站点ID
 * @param {string} stationGrades[].newGrade - 新的站点等级
 * @returns {Promise}
 */
export const batchUpdateStationGrade = (stationGrades) => {
  console.log('调用批量修改站点等级API，参数:', stationGrades);
  return put('/station-grade/batch-update', stationGrades);
};