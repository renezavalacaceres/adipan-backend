const mysql = require('mysql2');

// ✅ Crea un pool de conexiones reutilizables
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root123',
  database: 'adipan_app',
  waitForConnections: true,
  connectionLimit: 10,   // máximo 10 conexiones simultáneas
  queueLimit: 0
});

// ✅ Verificar conexión inicial
db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Error al conectar con la base de datos:', err.message);
  } else {
    console.log('✅ DATABASE CONNECTED (pool activo)');
    connection.release(); // liberar de inmediato
  }
});

module.exports = db;

