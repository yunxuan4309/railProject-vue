import { get, post, put, deleteRequest } from './api.js';
console.log('线路管理API模块已加载');

/**
 * 线路管理相关API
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
 *   "records": [              // 线路记录列表
 *     {
 *       "id": 1,              // 主键ID
 *       "lineCode": "BJSH",   // 线路编码
 *       "lineName": "京沪高铁", // 线路名称
 *       "lineType": "高铁",    // 线路类型
 *       "startStationId": 1001, // 起始站ID
 *       "endStationId": 1002,   // 终点站ID
 *       "totalMileage": 1318.00, // 总里程（公里）
 *       "operationStatus": "运营中", // 运营状态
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
 * 单个线路详情响应data字段说明：
 * {
 *   "id": 1,                  // 主键ID
 *   "lineCode": "BJSH",       // 线路编码
 *   "lineName": "京沪高铁",    // 线路名称
 *   "lineType": "高铁",       // 线路类型
 *   "startStationId": 1001,   // 起始站ID
 *   "endStationId": 1002,     // 终点站ID
 *   "totalMileage": 1318.00,  // 总里程（公里）
 *   "operationStatus": "运营中", // 运营状态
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
 * 分页查询线路列表
 * @param {Object} params - 查询参数
 * @param {number} params.current - 页码，默认值：1
 * @param {number} params.size - 每页大小，默认值：10
 * @param {string} params.lineName - 线路名称（模糊查询）
 * @param {string} params.lineType - 线路类型（模糊查询）
 * @returns {Promise}
 */
export const getLinePage = (params) => {
  console.log('调用分页查询线路列表API，参数:', params);
  return get('/line/page', params);
};

/**
 * 根据线路编码查询线路详情
 * @param {string} lineCode - 线路编码
 * @returns {Promise}
 */
export const getLineByCode = (lineCode) => {
  console.log('调用根据线路编码查询线路详情API，线路编码:', lineCode);
  return get(`/line/${lineCode}`);
};

/**
 * 新增线路
 * @param {Object} lineData - 线路对象
 * @param {string} lineData.lineCode - 线路编码
 * @param {string} lineData.lineName - 线路名称
 * @param {string} lineData.lineType - 线路类型
 * @param {number} lineData.startStationId - 起始站ID
 * @param {number} lineData.endStationId - 终点站ID
 * @param {number} lineData.totalMileage - 总里程
 * @param {string} lineData.operationStatus - 运营状态
 * @returns {Promise}
 */
export const addLine = (lineData) => {
  console.log('调用新增线路API，数据:', lineData);
  return post('/line', lineData);
};

/**
 * 修改线路信息
 * @param {Object} lineData - 线路对象，需要包含id或lineCode字段用于标识要修改的线路
 * @param {number} lineData.id - 主键ID
 * @param {string} lineData.lineCode - 线路编码
 * @param {string} lineData.lineName - 线路名称
 * @param {string} lineData.lineType - 线路类型
 * @param {number} lineData.startStationId - 起始站ID
 * @param {number} lineData.endStationId - 终点站ID
 * @param {number} lineData.totalMileage - 总里程
 * @param {string} lineData.operationStatus - 运营状态
 * @returns {Promise}
 */
export const updateLine = (lineData) => {
  console.log('调用修改线路信息API，数据:', lineData);
  return put('/line', lineData);
};

/**
 * 删除线路（逻辑删除）
 * @param {string} lineCode - 线路编码
 * @returns {Promise}
 */
export const deleteLine = (lineCode) => {
  console.log('调用删除线路API，线路编码:', lineCode);
  return deleteRequest(`/line/${lineCode}`);
};