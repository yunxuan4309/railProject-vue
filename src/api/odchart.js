import { get } from './api.js';
console.log('OD图表API模块已加载');

/**
 * OD图表相关API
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
 * data字段说明（获取OD矩阵数据接口）：
 * {
 *   "origins": ["北京南站", "上海虹桥", "广州南站"],  // 起始站点列表，按字母顺序排序
 *   "destinations": ["上海虹桥", "广州南站", "深圳北站"], // 目标站点列表，按字母顺序排序
 *   "matrix": [               // 二维数组，表示从起始站点到目标站点的客流量矩阵
 *     [0, 1500, 800],
 *     [1500, 0, 1200],
 *     [800, 1200, 0]
 *   ],
 *   "date": "2024-01-01"      // 查询的日期
 * }
 * 
 * data字段说明（获取OD桑基图数据接口）：
 * {
 *   "nodes": [                // 节点列表，包含所有涉及的站点
 *     {"name": "北京南站"},
 *     {"name": "上海虹桥"},
 *     {"name": "广州南站"}
 *   ],
 *   "links": [                // 连接列表，表示站点间的客流流向及数量
 *     {"source": "北京南站", "target": "上海虹桥", "value": 1500},
 *     {"source": "上海虹桥", "target": "广州南站", "value": 1200}
 *   ],
 *   "date": "2024-01-01"      // 查询的日期
 * }
 * 
 * data字段说明（获取OD关系图数据接口）：
 * {
 *   "nodes": [                // 节点列表，包含站点ID、名称和显示大小
 *     {"id": "北京南站", "name": "北京南站", "symbolSize": 10},
 *     {"id": "上海虹桥", "name": "上海虹桥", "symbolSize": 10},
 *     {"id": "广州南站", "name": "广州南站", "symbolSize": 10}
 *   ],
 *   "edges": [                // 边列表，表示站点间的连接关系
 *     {
 *       "source": "北京南站", 
 *       "target": "上海虹桥", 
 *       "value": 1500,
 *       "lineStyle": {"width": 15}
 *     },
 *     {
 *       "source": "上海虹桥", 
 *       "target": "广州南站", 
 *       "value": 1200,
 *       "lineStyle": {"width": 12}
 *     }
 *   ],
 *   "date": "2024-01-01"      // 查询的日期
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
 * 获取OD矩阵数据（用于热力图表格）
 * @param {Object} params - 查询参数
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODMatrix = (params) => {
  console.log('调用获取OD矩阵数据API，参数:', params);
  return get('/od-chart/matrix', params);
};

/**
 * 获取OD桑基图数据
 * @param {Object} params - 查询参数
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODSankey = (params) => {
  console.log('调用获取OD桑基图数据API，参数:', params);
  return get('/od-chart/sankey', params);
};

/**
 * 获取OD关系图数据
 * @param {Object} params - 查询参数
 * @param {string} params.date - 指定日期，格式：yyyy-MM-dd
 * @returns {Promise}
 */
export const getODRelation = (params) => {
  console.log('调用获取OD关系图数据API，参数:', params);
  return get('/od-chart/relation', params);
};