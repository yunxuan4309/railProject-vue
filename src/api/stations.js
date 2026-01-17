import { get, post, put, deleteRequest } from './api.js';
console.log('站点管理API模块已加载');

/**
 * 站点管理相关API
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
 *   "records": [              // 站点记录列表
 *     {
 *       "id": 1,              // 主键ID
 *       "siteId": 1001,       // 站点ID（唯一）
 *       "typeId": 1,          // 类型ID
 *       "transportModeCode": 1, // 运输方式编码
 *       "stationName": "北京南站", // 站点名称
 *       "isDisabled": 0,      // 是否停用（0-启用，1-停用）
 *       "siteCode": "BJN",    // 站点代码
 *       "stationTelecode": "VNP", // 站点电报码
 *       "stationAlias": "京南", // 站点小名
 *       "longitude": 116.378248, // 经度
 *       "latitude": 39.865212, // 纬度
 *       "stationLevel": "特等", // 站点等级
 *       "platformCount": 13,  // 站台数量
 *       "gateCount": 24,      // 检票口数量
 *       "city": "北京",        // 所属城市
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
 * 单个站点详情响应data字段说明：
 * {
 *   "id": 1,                  // 主键ID
 *   "siteId": 1001,           // 站点ID（唯一）
 *   "typeId": 1,              // 类型ID
 *   "transportModeCode": 1,   // 运输方式编码
 *   "stationName": "北京南站",  // 站点名称
 *   "isDisabled": 0,          // 是否停用（0-启用，1-停用）
 *   "siteCode": "BJN",        // 站点代码
 *   "stationTelecode": "VNP", // 站点电报码
 *   "stationAlias": "京南",    // 站点小名
 *   "longitude": 116.378248,  // 经度
 *   "latitude": 39.865212,    // 纬度
 *   "stationLevel": "特等",    // 站点等级
 *   "platformCount": 13,      // 站台数量
 *   "gateCount": 24,          // 检票口数量
 *   "city": "北京",            // 所属城市
 *   "createTime": "2024-01-01T10:00:00", // 创建时间
 *   "updateTime": "2024-01-01T10:00:00", // 更新时间
 *   "createBy": null,         // 创建人
 *   "updateBy": null,         // 更新人
 *   "status": 1,              // 数据状态（1-有效，0-无效）
 *   "isDeleted": 0            // 是否删除（0-未删除，1-已删除）
 * }
 * 
 * 站点等级统计响应data字段说明：
 * {
 *   "totalStations": 100,     // 总站点数
 *   "levelDistribution": {    // 等级分布
 *     "特等": 5,
 *     "一等": 15,
 *     "二等": 25,
 *     "三等": 35,
 *     "四等": 20
 *   }
 * }
 * 
 * 站点等级验证响应data字段说明：
 * {
 *   "siteId": 1001,           // 站点ID
 *   "stationName": "北京南站",  // 站点名称
 *   "stationLevel": "特等",    // 站点等级
 *   "isValid": true,          // 是否有效
 *   "message": "站点等级格式正确" // 验证消息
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
 * 分页查询站点列表
 * @param {Object} params - 查询参数
 * @param {number} params.current - 页码，默认值：1
 * @param {number} params.size - 每页大小，默认值：10
 * @param {string} params.stationName - 站点名称（模糊查询）
 * @param {string} params.city - 所属城市（模糊查询）
 * @returns {Promise}
 */
export const getStationPage = (params) => {
  console.log('调用分页查询站点列表API，参数:', params);
  return get('/station/page', params);
};

/**
 * 根据站点ID查询站点详情
 * @param {number} siteId - 站点ID
 * @returns {Promise}
 */
export const getStationById = (siteId) => {
  console.log('调用根据站点ID查询站点详情API，站点ID:', siteId);
  return get(`/station/${siteId}`);
};

/**
 * 新增站点
 * @param {Object} stationData - 站点对象
 * @param {number} stationData.siteId - 站点ID（唯一）
 * @param {string} stationData.stationName - 站点名称
 * @param {number} stationData.typeId - 类型ID
 * @param {number} stationData.transportModeCode - 运输方式编码
 * @param {number} stationData.isDisabled - 是否停用（0-启用，1-停用）
 * @param {string} stationData.siteCode - 站点代码
 * @param {string} stationData.stationTelecode - 站点电报码
 * @param {string} stationData.stationAlias - 站点小名
 * @param {number} stationData.longitude - 经度
 * @param {number} stationData.latitude - 纬度
 * @param {string} stationData.stationLevel - 站点等级
 * @param {number} stationData.platformCount - 站台数量
 * @param {number} stationData.gateCount - 检票口数量
 * @param {string} stationData.city - 所属城市
 * @returns {Promise}
 */
export const addStation = (stationData) => {
  console.log('调用新增站点API，数据:', stationData);
  return post('/station', stationData);
};

/**
 * 修改站点信息
 * @param {Object} stationData - 站点对象，需要包含siteId字段用于标识要修改的站点
 * @param {number} stationData.siteId - 站点ID（唯一）
 * @param {string} stationData.stationName - 站点名称
 * @param {number} stationData.typeId - 类型ID
 * @param {number} stationData.transportModeCode - 运输方式编码
 * @param {number} stationData.isDisabled - 是否停用（0-启用，1-停用）
 * @param {string} stationData.siteCode - 站点代码
 * @param {string} stationData.stationTelecode - 站点电报码
 * @param {string} stationData.stationAlias - 站点小名
 * @param {number} stationData.longitude - 经度
 * @param {number} stationData.latitude - 纬度
 * @param {string} stationData.stationLevel - 站点等级
 * @param {number} stationData.platformCount - 站台数量
 * @param {number} stationData.gateCount - 检票口数量
 * @param {string} stationData.city - 所属城市
 * @returns {Promise}
 */
export const updateStation = (stationData) => {
  console.log('调用修改站点信息API，数据:', stationData);
  return put('/station', stationData);
};

/**
 * 删除站点（逻辑删除）
 * @param {number} siteId - 站点ID
 * @returns {Promise}
 */
export const deleteStation = (siteId) => {
  console.log('调用删除站点API，站点ID:', siteId);
  return deleteRequest(`/station/${siteId}`);
};

/**
 * 查询站点等级统计
 * @returns {Promise}
 */
export const getStationLevelStat = () => {
  console.log('调用查询站点等级统计API');
  return get('/station/levelStat');
};

/**
 * 验证站点等级格式（POST方式）
 * @param {Object} validateData - 验证对象
 * @param {number} validateData.siteId - 站点ID
 * @param {string} validateData.stationLevel - 站点等级
 * @returns {Promise}
 */
export const validateStationLevel = (validateData) => {
  console.log('调用验证站点等级格式API（POST方式），数据:', validateData);
  return post('/station/validateLevel', validateData);
};

/**
 * 验证站点等级格式（GET方式）
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {string} params.stationLevel - 站点等级
 * @returns {Promise}
 */
export const validateStationLevelGet = (params) => {
  console.log('调用验证站点等级格式API（GET方式），参数:', params);
  return get('/station/validateLevel', params);
};