const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./server/models/db');
const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'server/uploads')));

// 路由
const authRoutes = require('./server/routes/auth');
const documentRoutes = require('./server/routes/documents');

app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);

// 端口配置
const PORT = process.env.PORT || 5000;

// 初始化数据库并启动服务器
async function startServer() {
  try {
    await initDB();
    console.log('Database initialized successfully');
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
}

startServer();
