// src/lib/db.js
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'C372_republic',
  database: 'kaia',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default pool;
