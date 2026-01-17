import { get } from './api.js';
console.log('数据统计API模块已加载');

/**
 * 数据统计相关API
 * 
 * 返回体数据格式说明:
 * 正常响应:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": {},              // 响应数据
 *   "timestamp": "..."       // 时间戳
 * }
 * 
 * 后端新格式响应 (如线路数量接口):
 * 正常:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 转换后的状态码
 *   "message": "响应消息",     // 响应消息
 *   "data": {                 // 响应数据
 *     "type": "line_count",  // 统计类型
 *     "count": 42,            // 统计数量
 *     "description": "线路总数量" // 统计描述信息
 *   },
 *   "timestamp": "..."       // 时间戳
 * }
 * 
 * 错误响应:
 * {
 *   "success": false,          // 响应是否成功
 *   "code": 99999,            // 响应状态码
 *   "message": "错误信息",     // 响应消息
 *   "data": null,             // 响应数据
 *   "timestamp": "..."       // 时间戳
 * }
 * 
 * 具体数据格式请参考接口文档
 */

/**
 * 统计清洗表数据量接口
 * @returns {Promise}
 */
export const getCleanDataCount = () => {
  console.log('调用清洗数据量统计API');
  return get('/data-sum/clean-data-count');
};

/**
 * 统计站点数量接口
 * @returns {Promise}
 */
export const getStationCount = () => {
  console.log('调用站点数量统计API');
  return get('/data-sum/station-count');
};

/**
 * 查询线路数量接口
 * @returns {Promise}
 */
export const getAllLines = () => {
  console.log('调用线路数量查询API（现返回线路计数）');
  return get('/data-sum/lines');
};