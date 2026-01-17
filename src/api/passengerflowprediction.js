import { get } from './api.js';
console.log('客流预测API模块已加载');

/**
 * 客流预测相关API
 * 
 * 返回体数据格式说明:
 * 正常响应:
 * {
 *   "success": true,           // 响应是否成功
 *   "code": 200,              // 响应状态码
 *   "message": "操作成功",     // 响应消息
 *   "data": [],               // 响应数据（数组）
 *   "timestamp": "..."        // 时间戳
 * }
 * 
 * data数组元素字段说明（移动平均算法预测）：
 * [{
 *   "siteId": 1037,                      // 站点ID
 *   "siteName": "北京南站",               // 站点名称
 *   "predictionDate": "2015-01-08",      // 预测日期
 *   "predictionTime": "08:00:00",        // 预测时段开始时间
 *   "predictedBoardingCount": 125,       // 预测的上客量
 *   "predictedAlightingCount": 110,      // 预测的下客量
 *   "predictedTotalFlow": 235,           // 预测的总客流量
 *   "predictionMethod": "移动平均算法",    // 预测方法
 *   "accuracy": 0.7                      // 预测准确度评估（0-1之间的数值）
 * }]
 * 
 * data数组元素字段说明（周期性分析算法预测）：
 * [{
 *   "siteId": 1037,                      // 站点ID
 *   "siteName": "北京南站",               // 站点名称
 *   "predictionDate": "2015-01-08",      // 预测日期
 *   "predictionTime": "08:00:00",        // 预测时段开始时间
 *   "predictedBoardingCount": 130,       // 预测的上客量
 *   "predictedAlightingCount": 115,      // 预测的下客量
 *   "predictedTotalFlow": 245,           // 预测的总客流量
 *   "predictionMethod": "周期性分析算法",  // 预测方法
 *   "accuracy": 0.75                     // 预测准确度评估（0-1之间的数值）
 * }]
 * 
 * data数组元素字段说明（查询日期范围内预测结果）：
 * [{
 *   "predictionId": 1,                   // 预测ID
 *   "siteId": 1037,                      // 站点ID
 *   "siteName": "北京南站",               // 站点名称
 *   "predictionDate": "2015-01-08",      // 预测日期
 *   "predictionTime": "08:00:00",        // 预测时段开始时间
 *   "predictedBoardingCount": 125,       // 预测的上客量
 *   "predictedAlightingCount": 110,      // 预测的下客量
 *   "predictedTotalFlow": 235,           // 预测的总客流量
 *   "predictionMethod": "移动平均算法",    // 预测方法
 *   "accuracy": 0.7,                     // 预测准确度评估（0-1之间的数值）
 *   "createTime": "2026-01-01T10:00:00"  // 创建时间
 * }]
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
 * 使用移动平均算法进行短期客流预测
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {string} params.predictionDate - 预测日期，格式：yyyy-MM-dd
 * @param {number} params.daysForPrediction - 用于预测的历史天数，默认为7
 * @returns {Promise}
 */
export const predictByMovingAverage = (params) => {
  console.log('调用移动平均算法客流预测API，参数:', params);
  return get('/passenger-flow-prediction/predict-by-moving-average', params);
};

/**
 * 使用周期性分析算法进行短期客流预测
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {string} params.predictionDate - 预测日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const predictByPeriodicity = (params) => {
  console.log('调用周期性分析算法客流预测API，参数:', params);
  return get('/passenger-flow-prediction/predict-by-periodicity', params);
};

/**
 * 获取指定站点和日期范围内的客流预测结果
 * @param {Object} params - 查询参数
 * @param {number} params.siteId - 站点ID
 * @param {string} params.startDate - 开始日期，格式：yyyy-MM-dd
 * @param {string} params.endDate - 结束日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getPredictionsByDateRange = (params) => {
  console.log('调用查询指定日期范围内客流预测API，参数:', params);
  return get('/passenger-flow-prediction/predictions-by-date-range', params);
};

/**
 * 获取指定日期的客流预测结果
 * @param {Object} params - 查询参数
 * @param {string} params.predictionDate - 预测日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getPredictionsByDate = (params) => {
  console.log('调用查询指定日期客流预测API，参数:', params);
  return get('/passenger-flow-prediction/predictions-by-date', params);
};