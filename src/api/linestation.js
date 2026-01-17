import { get, post, put, deleteRequest } from './api.js';
console.log('线路站点关系管理API模块已加载');

/**
 * 线路站点关系管理相关API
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
 *   "records": [              // 线路站点关系记录列表
 *     {
 *       "id": 1,                          // 主键ID
 *       "lineCode": "G1",                // 运营线路编码
 *       "siteId": 1001,                  // 站点ID
 *       "lineSiteId": 1,                 // 线路站点ID（线路内序号）
 *       "previousSiteId": null,          // 上一站ID
 *       "lineDistance": 0.00,            // 运营线路站间距离（公里）
 *       "nextSiteId": 1002,              // 下一站ID
 *       "isStartStation": 1,             // 是否起始站点（0-否，1-是）
 *       "isEndStation": 0,               // 是否终点站点（0-否，1-是）
 *       "transportDistance": 0.00,       // 运输距离（公里）
 *       "lineNumber": "G1",              // 线路代码
 *       "needStop": 1,                   // 是否要停靠（0-不停靠，1-停靠）
 *       "createTime": "2024-01-01T10:00:00", // 创建时间
 *       "updateTime": "2024-01-01T10:00:00", // 更新时间
 *       "createBy": null,                 // 创建人
 *       "updateBy": null,                 // 更新人
 *       "status": 1,                      // 数据状态（1-有效，0-无效）
 *       "isDeleted": 0                    // 是否删除（0-未删除，1-已删除）
 *     }
 *   ],
 *   "total": 1,               // 总记录数
 *   "size": 10,               // 每页大小
 *   "current": 1,             // 当前页码
 *   "pages": 1                // 总页数
 * }
 * 
 * 单个线路站点关系详情响应data字段说明：
 * {
 *   "id": 1,                          // 主键ID
 *   "lineCode": "G1",                // 运营线路编码
 *   "siteId": 1001,                  // 站点ID
 *   "lineSiteId": 1,                 // 线路站点ID（线路内序号）
 *   "previousSiteId": null,          // 上一站ID
 *   "lineDistance": 0.00,            // 运营线路站间距离（公里）
 *   "nextSiteId": 1002,              // 下一站ID
 *   "isStartStation": 1,             // 是否起始站点（0-否，1-是）
 *   "isEndStation": 0,               // 是否终点站点（0-否，1-是）
 *   "transportDistance": 0.00,       // 运输距离（公里）
 *   "lineNumber": "G1",              // 线路代码
 *   "needStop": 1,                   // 是否要停靠（0-不停靠，1-停靠）
 *   "createTime": "2024-01-01T10:00:00", // 创建时间
 *   "updateTime": "2024-01-01T10:00:00", // 更新时间
 *   "createBy": null,                 // 创建人
 *   "updateBy": null,                 // 更新人
 *   "status": 1,                      // 数据状态（1-有效，0-无效）
 *   "isDeleted": 0                    // 是否删除（0-未删除，1-已删除）
 * }
 * 
 * 删除响应data字段说明：
 * true                              // 删除操作是否成功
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
 * 分页查询线路站点关系列表
 * @param {Object} params - 查询参数
 * @param {number} params.current - 页码，默认值：1
 * @param {number} params.size - 每页大小，默认值：10
 * @param {string} params.lineCode - 线路编码（精确查询）
 * @param {number} params.siteId - 站点ID（精确查询）
 * @returns {Promise}
 */
export const getLineStationPage = (params) => {
  console.log('调用分页查询线路站点关系列表API，参数:', params);
  return get('/line-station/page', params);
};

/**
 * 根据ID查询线路站点关系详情
 * @param {number} id - ID
 * @returns {Promise}
 */
export const getLineStationById = (id) => {
  console.log('调用根据ID查询线路站点关系详情API，ID:', id);
  return get(`/line-station/${id}`);
};

/**
 * 新增线路站点关系
 * @param {Object} lineStationData - 线路站点关系对象
 * @param {string} lineStationData.lineCode - 运营线路编码
 * @param {number} lineStationData.siteId - 站点ID
 * @param {number} lineStationData.lineSiteId - 线路站点ID（线路内序号）
 * @param {number} lineStationData.previousSiteId - 上一站ID
 * @param {number} lineStationData.lineDistance - 运营线路站间距离（公里）
 * @param {number} lineStationData.nextSiteId - 下一站ID
 * @param {number} lineStationData.isStartStation - 是否起始站点（0-否，1-是）
 * @param {number} lineStationData.isEndStation - 是否终点站点（0-否，1-是）
 * @param {number} lineStationData.transportDistance - 运输距离（公里）
 * @param {string} lineStationData.lineNumber - 线路代码
 * @param {number} lineStationData.needStop - 是否要停靠（0-不停靠，1-停靠）
 * @returns {Promise}
 */
export const addLineStation = (lineStationData) => {
  console.log('调用新增线路站点关系API，数据:', lineStationData);
  return post('/line-station', lineStationData);
};

/**
 * 修改线路站点关系信息
 * @param {Object} lineStationData - 线路站点关系对象，需要包含id字段用于标识要修改的线路站点关系
 * @param {number} lineStationData.id - 主键ID
 * @param {string} lineStationData.lineCode - 运营线路编码
 * @param {number} lineStationData.siteId - 站点ID
 * @param {number} lineStationData.lineSiteId - 线路站点ID（线路内序号）
 * @param {number} lineStationData.previousSiteId - 上一站ID
 * @param {number} lineStationData.lineDistance - 运营线路站间距离（公里）
 * @param {number} lineStationData.nextSiteId - 下一站ID
 * @param {number} lineStationData.isStartStation - 是否起始站点（0-否，1-是）
 * @param {number} lineStationData.isEndStation - 是否终点站点（0-否，1-是）
 * @param {number} lineStationData.transportDistance - 运输距离（公里）
 * @param {string} lineStationData.lineNumber - 线路代码
 * @param {number} lineStationData.needStop - 是否要停靠（0-不停靠，1-停靠）
 * @returns {Promise}
 */
export const updateLineStation = (lineStationData) => {
  console.log('调用修改线路站点关系信息API，数据:', lineStationData);
  return put('/line-station', lineStationData);
};

/**
 * 删除线路站点关系（逻辑删除）
 * @param {number} id - ID
 * @returns {Promise}
 */
export const deleteLineStation = (id) => {
  console.log('调用删除线路站点关系API，ID:', id);
  return deleteRequest(`/line-station/${id}`);
};