import { get } from './api.js';
console.log('清洗数据API模块已加载');

/**
 * 清洗数据统计相关API
 * 
 * 返回体数据格式说明:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": {},              // 响应数据
 *   "timestamp": "..."       // 时间戳
 * }
 * 
 * 具体数据格式请参考接口文档
 */

/**
 * 获取清洗数据统计详情
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export const fetchCleanDataStatistics = (params) => {
  console.log('调用清洗数据统计详情API，参数:', params);
  return get('/data-sum/clean-data-statistics', params);
};