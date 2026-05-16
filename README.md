# 铁路智能分析系统 (Railway Intelligent Analysis System)

![Vue.js](https://img.shields.io/badge/Vue.js-3.5-4FC08D?logo=vue.js)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite)
![Element Plus](https://img.shields.io/badge/Element_Plus-2.12-409EFF?logo=element)
![ECharts](https://img.shields.io/badge/ECharts-6.0-AA344D?logo=apacheecharts)

## 📋 项目简介

铁路智能分析系统是一个面向铁路运输行业的数据分析与可视化管理平台，提供数据管理、客流分析、线路优化、站点评估等核心功能模块。系统采用现代化的前端技术栈，为用户提供直观、高效的数据分析和决策支持工具。

## ✨ 主要功能

### 🗂️ 数据管理
- CSV/Excel 数据导入与导出
- 数据清洗与验证
- 线路、站点、列车信息管理
- 综合查询与数据维护

### 📊 客流分析
- 多维度客流趋势分析
- OD（起讫点）分析与热力图展示
- 高峰时段客流统计
- 站点客流量排名
- 客流预测功能

### 🚄 线路优化
- 线路满载率监控与分析
- 过载预警机制
- 枢纽站点识别
- 增车建议生成
- 横断面地图可视化

### 🏢 站点评估
- 站点繁忙指数计算
- 站点角色分类（枢纽站、中间站等）
- 容量匹配度分析
- 换乘效率评估
- 站点等级评定

### ⚙️ 系统管理
- 用户权限管理
- 参数配置
- 日志审计
- 灵敏度配置

## 🛠️ 技术栈

- **前端框架**: Vue 3.5+ (Composition API)
- **构建工具**: Vite 7.2+
- **UI 组件库**: Element Plus 2.12+
- **图表库**: ECharts 6.0+
- **HTTP 客户端**: Axios 1.13+
- **路由管理**: Vue Router 4.6+
- **图标库**: @element-plus/icons-vue

## 📦 安装与运行

### 前置要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 开发环境运行

```bash
npm run dev
# 或
yarn dev
```

访问 http://localhost:5173 查看应用

### 生产环境构建

```bash
npm run build
# 或
yarn build
```

构建后的文件将输出到 `dist` 目录

### 预览生产构建

```bash
npm run preview
# 或
yarn preview
```

## 📁 项目结构

```
railwayproject-new/
├── public/                 # 静态资源
├── src/
│   ├── api/               # API 接口定义
│   ├── assets/            # 资源文件
│   ├── components/        # 组件
│   │   ├── datamanagement/    # 数据管理相关组件
│   │   ├── passengeranalysis/ # 客流分析相关组件
│   │   ├── routeoptimization/ # 线路优化相关组件
│   │   ├── stationevaluation/ # 站点评估相关组件
│   │   └── systemmanagement/  # 系统管理相关组件
│   ├── router/            # 路由配置
│   ├── utils/             # 工具函数
│   ├── views/             # 页面视图
│   ├── App.vue            # 根组件
│   └── main.js            # 入口文件
├── .env.development       # 开发环境变量
├── index.html             # HTML 模板
├── package.json           # 项目配置
├── vite.config.js         # Vite 配置
└── README.md              # 项目说明
```

## 🔌 API 配置

项目通过代理连接后端服务，默认配置如下：

- **后端地址**: http://localhost:9080
- **API 前缀**: /api

可在 `.env.development` 文件中修改配置：

```env
VITE_APP_TITLE = '成渝高铁 - 开发环境'
VITE_API_BASE_URL = '/api'
VITE_BACKEND_PORT = 9080
```

## 📝 开发规范

### 代码风格

- 使用 Vue 3 Composition API (`<script setup>`)
- 遵循 ESLint 和 Prettier 规范（如已配置）
- 组件命名采用 PascalCase
- 文件命名采用 kebab-case

### Git 提交规范

建议使用以下提交信息格式：

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具变动

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 👥 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件至：[your-email@example.com]

## 🙏 致谢

感谢以下开源项目的支持：

- [Vue.js](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [Element Plus](https://element-plus.org/)
- [ECharts](https://echarts.apache.org/)
- [Axios](https://axios-http.com/)

---

**注意**: 本项目需要配合后端服务使用，请确保后端服务已启动并正确配置 API 地址。