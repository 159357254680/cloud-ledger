require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function main() {
  const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  };

  try {
    const conn = await mysql.createConnection(config);
    console.log('✅ MySQL 连接成功');

    const schema = fs.readFileSync(path.join(__dirname, '../../sql/schema.sql'), 'utf8');
    await conn.query(schema);
    console.log('✅ 数据库表结构已就绪');
    await conn.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ 数据库初始化失败:', err.message);
    process.exit(1);
  }
}

main();
