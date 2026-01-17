import { post, get } from './api.js';
console.log('票务查询API模块已加载');

/**
 * 票务组合查询相关API
 * 
 * 返回体数据格式说明:
 * 正常响应:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": {},               // 响应数据（分页数据或选项列表）
 *   "timestamp": "..."        // 时间戳
 * }
 * 
 * data字段说明（组合查询分页数据）：
 * {
 *   "records": [              // 票务数据列表
 *     {
 *       "ticketId": "string",        // 车票唯一ID
 *       "trainCode": "integer",      // 列车编码
 *       "trainNumber": "string",     // 车次
 *       "originStation": "string",   // 起点站名称
 *       "destStation": "string",     // 终到站名称
 *       "departTime": "string",      // 出发时间，格式：HH:mm:ss
 *       "ticketType": "integer",     // 车票类型
 *       "seatTypeCode": "string",    // 座位类型码
 *       "trainCompanyCode": "string", // 列车公司码
 *       "ticketPrice": "number"      // 车票价格
 *     }
 *   ],
 *   "total": "long",           // 总记录数
 *   "size": "integer",         // 每页记录数
 *   "current": "integer",      // 当前页码
 *   "pages": "integer"         // 总页数
 * }
 * 
 * data字段说明（选项列表数据）：
 * - 车票类型列表：[1, 2, 3, 4, 5] (整数数组)
 * - 座位类型列表：["一等座", "二等座", "商务座", "特等座", "硬座", "软座", "硬卧", "软卧"] (字符串数组)
 * - 列车类型列表：["高铁", "城际", "普速"] (字符串数组)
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
 * 票务数据组合查询API - 支持多条件筛选和分页查询
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @param {string} params.trainNumber - 列车车次，如"G1234"
 * @param {string} params.originStation - 起点站名称，模糊匹配
 * @param {string} params.destStation - 终到站名称，模糊匹配
 * @param {number} params.ticketType - 车票类型
 * @param {string} params.trainType - 列车类型（高铁/城际/普速）
 * @param {string} params.trainTypeCode - 列车类型码
 * @param {string} params.seatTypeCode - 座位类型码
 * @param {number} params.current - 当前页码，默认1
 * @param {number} params.size - 每页记录数，默认10
 * @returns {Promise} 返回分页的票务数据
 */
export const queryTicketData = (params) => {
  console.log('调用票务数据组合查询API，参数:', params);
  return post('/ticket/query', params);
};

/**
 * 查询所有票务数据（分页）
 * @param {Object} params - 分页参数
 * @param {number} params.current - 当前页码，默认1
 * @param {number} params.size - 每页记录数，默认10
 * @returns {Promise} 返回分页的票务数据
 */
export const getAllTicketData = (params = { current: 1, size: 10 }) => {
  console.log('调用查询所有票务数据API，参数:', params);
  return post('/ticket/query', params);
};

/**
 * 按日期范围查询票务数据
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @param {number} params.current - 当前页码，默认1
 * @param {number} params.size - 每页记录数，默认10
 * @returns {Promise} 返回分页的票务数据
 */
export const getTicketDataByDateRange = (params) => {
  console.log('调用按日期范围查询票务数据API，参数:', params);
  return post('/ticket/query', params);
};

/**
 * 按车次和路线查询票务数据
 * @param {Object} params - 查询参数
 * @param {string} params.trainNumber - 车次
 * @param {string} params.originStation - 起点站名称
 * @param {string} params.destStation - 终到站名称
 * @param {number} params.current - 当前页码，默认1
 * @param {number} params.size - 每页记录数，默认10
 * @returns {Promise} 返回分页的票务数据
 */
export const getTicketDataByTrainRoute = (params) => {
  console.log('调用按车次和路线查询票务数据API，参数:', params);
  return post('/ticket/query', params);
};

/**
 * 查询所有车票类型
 * @returns {Promise} 返回车票类型列表
 */
export const getTicketTypes = () => {
  console.log('调用车票类型查询API');
  return get('/ticket/ticket-types');
};

/**
 * 查询所有座位类型
 * @returns {Promise} 返回座位类型列表
 */
export const getSeatTypes = () => {
  console.log('调用座位类型查询API');
  return get('/ticket/seat-types');
};

/**
 * 查询所有列车类型
 * @returns {Promise} 返回列车类型列表
 */
export const getTrainTypes = () => {
  console.log('调用列车类型查询API');
  return get('/ticket/train-types');
};