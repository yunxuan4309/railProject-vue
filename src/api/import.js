import { get, post } from './api.js';
console.log('数据导入API模块已加载');

/**
 * 数据导入相关API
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
 * data对象字段说明（同步导入高铁客运CSV数据接口）：
 * {
 *   "successCount": 1000,     // 成功导入的记录数
 *   "failedCount": 5          // 导入失败的记录数
 * }
 * 
 * data对象字段说明（手动触发数据清洗接口）：
 * {
 *   "totalProcessed": 2000,    // 总处理的原始数据条数（状态为0的未清洗数据）
 *   "successCount": 1995,      // 成功清洗并插入清洗表的数据条数
 *   "failedCount": 2,          // 清洗过程中失败的数据条数
 *   "skippedCount": 3,         // 跳过的数据条数（状态为3的重复数据）
 *   "incompleteBatches": 5,    // 不完整批次的数量（剩余1-3条记录的组）
 *   "message": "清洗完成..."   // 处理结果的详细描述信息
 * }
 * 
 * data字段说明（异步导入高铁客运CSV数据接口）：
 * "task-uuid-string"          // 任务唯一标识符
 * 
 * data对象字段说明（查询导入任务进度接口）：
 * {
 *   "taskId": "task-uuid",             // 任务唯一标识符
 *   "status": "RUNNING",               // 任务状态（PENDING-等待中，RUNNING-运行中，COMPLETED-已完成，FAILED-失败）
 *   "totalRecords": 10000,             // 总记录数
 *   "processedRecords": 5000,          // 已处理记录数
 *   "successCount": 4950,              // 成功处理记录数
 *   "failedCount": 50,                 // 失败记录数
 *   "message": "正在处理数据...",      // 任务执行过程中的消息
 *   "progressPercentage": 50.0         // 进度百分比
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
 * 同步导入高铁客运CSV数据
 * @param {FormData} formData - 包含文件的表单数据
 * @returns {Promise}
 */
export const importHighSpeedPassengerSync = (formData) => {
  console.log('调用同步导入高铁客运CSV数据API');
  return post('/import/high-speed-passenger', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

/**
 * 手动触发数据清洗
 * @param {Object} params - 清洗参数
 * @param {string} params.filename - 原始数据文件名，用于生成数据版本号
 * @returns {Promise}
 */
export const triggerDataClean = (params) => {
  console.log('调用手动触发数据清洗API，参数:', params);
  return post('/import/high-speed-passenger/clean', null, {
    params: params
  });
};

/**
 * 异步导入高铁客运CSV数据
 * @param {FormData} formData - 包含文件的表单数据
 * @returns {Promise}
 */
export const importHighSpeedPassengerAsync = (formData) => {
  console.log('调用异步导入高铁客运CSV数据API');
  return post('/import/high-speed-passenger/async', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

/**
 * 查询导入任务进度
 * @param {Object} params - 查询参数
 * @param {string} params.taskId - 任务ID
 * @returns {Promise}
 */
export const getImportProgress = (params) => {
  console.log('调用查询导入任务进度API，参数:', params);
  return get('/import/progress', params);
};