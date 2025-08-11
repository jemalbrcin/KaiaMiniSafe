import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'C207_Republic',
  database: process.env.DB_NAME || 'kaiasafe',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function query(sql, params) {
  const connection = await pool.getConnection();
  try {
    const [results] = await connection.execute(sql, params);
    return results;
  } finally {
    connection.release();
  }
}

// Get user by address (from cookie)
export async function getUserByAddress(address) {
  if (!address) return null;
  try{
  const userRows = await query('SELECT * FROM users WHERE address = ?', [address]);
  if (!userRows || userRows.length === 0) return null;
  return userRows[0];
} catch (error) {
  console.error('Error getting user by address:' , error);
  return null;
}
}

