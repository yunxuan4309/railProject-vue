import { get, post, put, deleteRequest } from './api.js';
console.log('列车管理API模块已加载');

/**
 * 列车管理相关API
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
 * 分页查询响应data字段说明：
 * {
 *   "records": [              // 列车记录列表
 *     {
 *       "id": 1,              // 主键ID
 *       "trainCode": 148,     // 列车编码（唯一）
 *       "uplineCode": "G1",   // 上行线编码
 *       "transportModeCode": 1, // 运输方式编码
 *       "trainNumber": "G",   // 列车代码
 *       "trainId": "G1234",   // 车次（如G1234）
 *       "isOfficial": 1,      // 是否正图（0-非正图，1-正图）
 *       "trainCapacity": 1200, // 列车运量（座位数）
 *       "createTime": "2024-01-01T10:00:00", // 创建时间
 *       "updateTime": "2024-01-01T10:00:00", // 更新时间
 *       "createBy": null,      // 创建人
 *       "updateBy": null,      // 更新人
 *       "status": 1,           // 数据状态（1-有效，0-无效）
 *       "isDeleted": 0         // 是否删除（0-未删除，1-已删除）
 *     }
 *   ],
 *   "total": 1,               // 总记录数
 *   "size": 10,               // 每页大小
 *   "current": 1,             // 当前页码
 *   "pages": 1                // 总页数
 * }
 * 
 * 单个列车详情响应data字段说明：
 * {
 *   "id": 1,                  // 主键ID
 *   "trainCode": 148,         // 列车编码（唯一）
 *   "uplineCode": "G1",       // 上行线编码
 *   "transportModeCode": 1,   // 运输方式编码
 *   "trainNumber": "G",       // 列车代码
 *   "trainId": "G1234",       // 车次（如G1234）
 *   "isOfficial": 1,          // 是否正图（0-非正图，1-正图）
 *   "trainCapacity": 1200,    // 列车运量（座位数）
 *   "createTime": "2024-01-01T10:00:00", // 创建时间
 *   "updateTime": "2024-01-01T10:00:00", // 更新时间
 *   "createBy": null,         // 创建人
 *   "updateBy": null,         // 更新人
 *   "status": 1,              // 数据状态（1-有效，0-无效）
 *   "isDeleted": 0            // 是否删除（0-未删除，1-已删除）
 * }
 * 
 * 删除响应data字段说明：
 * true                        // 删除操作是否成功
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
 * 分页查询列车列表
 * @param {Object} params - 查询参数
 * @param {number} params.current - 页码，默认值：1
 * @param {number} params.size - 每页大小，默认值：10
 * @param {string} params.trainNumber - 列车代码（模糊查询）
 * @param {string} params.trainId - 车次（模糊查询）
 * @returns {Promise}
 */
export const getTrainPage = (params) => {
  console.log('调用分页查询列车列表API，参数:', params);
  return get('/train/page', params);
};

/**
 * 根据列车编码查询列车详情
 * @param {number} trainCode - 列车编码
 * @returns {Promise}
 */
export const getTrainByCode = (trainCode) => {
  console.log('调用根据列车编码查询列车详情API，列车编码:', trainCode);
  return get(`/train/${trainCode}`);
};

/**
 * 新增列车
 * @param {Object} trainData - 列车对象
 * @param {number} trainData.trainCode - 列车编码（唯一）
 * @param {string} trainData.uplineCode - 上行线编码
 * @param {number} trainData.transportModeCode - 运输方式编码
 * @param {string} trainData.trainNumber - 列车代码
 * @param {string} trainData.trainId - 车次（如G1234）
 * @param {number} trainData.isOfficial - 是否正图（0-非正图，1-正图）
 * @param {number} trainData.trainCapacity - 列车运量（座位数）
 * @returns {Promise}
 */
export const addTrain = (trainData) => {
  console.log('调用新增列车API，数据:', trainData);
  return post('/train', trainData);
};

/**
 * 修改列车信息
 * @param {Object} trainData - 列车对象，需要包含trainCode字段用于标识要修改的列车
 * @param {number} trainData.trainCode - 列车编码（唯一）
 * @param {string} trainData.uplineCode - 上行线编码
 * @param {number} trainData.transportModeCode - 运输方式编码
 * @param {string} trainData.trainNumber - 列车代码
 * @param {string} trainData.trainId - 车次（如G1234）
 * @param {number} trainData.isOfficial - 是否正图（0-非正图，1-正图）
 * @param {number} trainData.trainCapacity - 列车运量（座位数）
 * @returns {Promise}
 */
export const updateTrain = (trainData) => {
  console.log('调用修改列车信息API，数据:', trainData);
  return put('/train', trainData);
};

/**
 * 删除列车（逻辑删除）
 * @param {number} trainCode - 列车编码
 * @returns {Promise}
 */
export const deleteTrain = (trainCode) => {
  console.log('调用删除列车API，列车编码:', trainCode);
  return deleteRequest(`/train/${trainCode}`);
};