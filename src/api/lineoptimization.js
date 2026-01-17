import { get, post, put } from './api.js';
console.log('线路优化API模块已加载');

/**
 * 线路优化相关API
 * 
 * 返回体数据格式说明:
 * 正常响应:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 20000,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": {},               // 响应数据
 *   "timestamp": "..."        // 时间戳
 * }
 * 
 * data对象字段说明（根据线路编码获取加车建议接口）：
 * {
 *   "records": [              // 当前页数据列表
 *     {
 *       "lineCode": "G1234",  // 线路编码
 *       "section": "北京-上海", // 区间（如"北京-上海"）
 *       "suggestedTrainNumber": "G5678", // 建议车次号
 *       "departureTime": "08:00:00", // 建议发车时间
 *       "arrivalTime": "12:00:00", // 建议到达时间
 *       "carriageCount": 8,    // 建议编组数量
 *       "trainType": "CR400AF", // 建议车型
 *       "reason": "该区间在8:00时段满载率高达85.20%，建议加开列车", // 建议原因
 *       "expectedLoadRate": 60.0, // 预计满载率
 *       "status": "PENDING", // 建议状态 (PENDING: 待处理, APPROVED: 已批准, REJECTED: 已拒绝)
 *       "createdBy": "SYSTEM" // 建议创建者类型 (SYSTEM: 系统生成, MANUAL: 人工添加)
 *     }
 *   ],
 *   "total": 25,              // 总记录数
 *   "size": 10,               // 每页大小
 *   "current": 1,             // 当前页码
 *   "pages": 3                // 总页数
 * }
 * 
 * data对象字段说明（添加人工增开建议接口）：
 * {
 *   "lineCode": "G1234",     // 线路编码
 *   "section": "北京-上海",    // 区间（如"北京-上海"）
 *   "suggestedTrainNumber": "G5678", // 建议车次号
 *   "departureTime": "08:00:00", // 建议发车时间
 *   "arrivalTime": "12:00:00", // 建议到达时间
 *   "carriageCount": 8,       // 建议编组数量
 *   "trainType": "CR400AF",   // 建议车型
 *   "reason": "春运高峰期客流激增，建议增开列车", // 建议原因
 *   "expectedLoadRate": 75.0,  // 预计满载率
 *   "status": "PENDING",      // 建议状态 (PENDING: 待处理, APPROVED: 已批准, REJECTED: 已拒绝)
 *   "createdBy": "MANUAL"     // 建议创建者类型 (SYSTEM: 系统生成, MANUAL: 人工添加)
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
 * 根据线路编码获取加车建议（分页）
 * @param {Object} params - 查询参数
 * @param {string} params.lineCode - 线路编码，用于过滤指定线路的建议
 * @param {number} params.current - 页码，从1开始，默认为1
 * @param {number} params.size - 每页大小，最大建议不超过100，默认为10
 * @returns {Promise}
 */
export const getAdditionSuggestionsByLine = (params) => {
  console.log('调用根据线路编码获取加车建议API，参数:', params);
  return get('/line-optimization/addition-suggestions-by-line', params);
};

/**
 * 添加人工增开建议
 * @param {Object} data - 请求体数据
 * @param {string} data.lineCode - 线路编码
 * @param {string} data.section - 区间（如"北京-上海"）
 * @param {string} data.suggestedTrainNumber - 建议车次号
 * @param {string} data.departureTime - 建议发车时间，格式：HH:mm:ss
 * @param {string} data.arrivalTime - 建议到达时间，格式：HH:mm:ss
 * @param {number} data.carriageCount - 建议编组数量
 * @param {string} data.trainType - 建议车型
 * @param {string} data.reason - 建议原因
 * @param {number} data.expectedLoadRate - 预计满载率
 * @returns {Promise}
 */
export const addManualAdditionSuggestion = (data) => {
  console.log('调用添加人工增开建议API，数据:', data);
  return post('/line-optimization/addition-suggestions', data);
};

/**
 * 生成调图草案
 * @param {Object} data - 请求体数据
 * @param {number} data.alertsCount - 过载告警数量
 * @param {string} data.date - 日期
 * @param {string} data.startStation - 起始站点
 * @param {string} data.endStation - 终点站点
 * @param {Array} data.suggestions - 建议列表
 * @returns {Promise}
 */
export const createDraftPlan = (data) => {
  console.log('调用生成调图草案API，数据:', data);
  return post('/line-optimization/draft-plan', data);
};

/**
 * 获取增车建议（系统生成）
 * @returns {Promise}
 */
export const getSystemAdditionSuggestions = () => {
  console.log('调用获取系统生成的增车建议API');
  return get('/line-optimization/addition-suggestions');
};

/**
 * 分页查询增车建议（组合条件查询）
 * @param {Object} params - 查询参数
 * @param {string} params.lineCode - 线路编码
 * @param {string} params.section - 区间
 * @param {string} params.status - 建议状态 (PENDING/APPROVED/REJECTED)
 * @param {string} params.createdBy - 建议创建者类型 (SYSTEM/MANUAL)
 * @param {number} params.current - 页码，从1开始，默认为1
 * @param {number} params.size - 每页大小，最大建议不超过100，默认为10
 * @returns {Promise}
 */
export const getAdditionSuggestionsPaging = (params) => {
  console.log('调用分页查询增车建议API，参数:', params);
  return get('/line-optimization/addition-suggestions/paging', params);
};

/**
 * 更新增车建议状态（审核功能）
 * @param {string} id - 建议ID
 * @param {string} status - 新状态 (APPROVED/REJECTED)
 * @returns {Promise}
 */
export const updateSuggestionStatus = (id, status) => {
  console.log('调用更新增车建议状态API，ID:', id, '状态:', status);
  return put(`/line-optimization/addition-suggestions/${id}/status?status=${status}`, {});
};

/**
 * 更新增车建议（修改建议内容）
 * @param {string} id - 建议ID
 * @param {Object} data - 请求体数据
 * @param {string} data.lineCode - 线路编码
 * @param {string} data.section - 区间（如"北京-上海"）
 * @param {string} data.suggestedTrainNumber - 建议车次号
 * @param {string} data.departureTime - 建议发车时间，格式：HH:mm:ss
 * @param {string} data.arrivalTime - 建议到达时间，格式：HH:mm:ss
 * @param {number} data.carriageCount - 建议编组数量
 * @param {string} data.trainType - 建议车型
 * @param {string} data.reason - 建议原因
 * @param {number} data.expectedLoadRate - 预计满载率
 * @returns {Promise}
 */
export const updateAdditionSuggestion = (id, data) => {
  console.log('调用更新增车建议API，ID:', id, '数据:', data);
  return put(`/line-optimization/addition-suggestions/${id}`, data);
};