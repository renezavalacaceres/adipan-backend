const db = require('../config/config'); // conexión MySQL
const bcrypt = require('bcryptjs');

const User = {};

// 🔹 Buscar usuario por ID
// 🔹 Buscar usuario por ID
User.findById = (id, result) => {
  const sql = `
    SELECT
        id,
        name,
        dni,
        phone,
        direccion,
        region,
        provincia,
        distrito,
        email,
        password,
        credito,
        creditoActivo AS creditoActivo
    FROM
        registro
    WHERE
        id = ?
  `;
  db.query(sql, [id], (err, user) => {
    if (err) {
      console.log('Error:', err);
      result(err, null);
    } else {
      console.log('Usuario obtenido:', user[0]);
      result(null, user[0]);
    }
  });
};

// 🔹 Buscar usuario por email
User.findByEmail = (email, result) => {
  const sql = `
    SELECT
        id,
        name,
        dni,
        phone,
        direccion,
        region,
        provincia,
        distrito,
        email,
        password,
        credito,
        creditoActivo AS creditoActivo
    FROM
        registro
    WHERE
        email = ?
  `;
  db.query(sql, [email], (err, user) => {
    if (err) {
      console.log('Error:', err);
      result(err, null);
    } else {
      console.log('Usuario obtenido:', user[0]);
      result(null, user[0]);
    }
  });
};


// 🔹 Crear usuario
User.create = async (user, result) => {
  const hash = await bcrypt.hash(user.password, 10);
  const sql = `
    INSERT INTO registro(
        name,
        dni,
        phone,
        direccion,
        region,
        provincia,
        distrito,
        email,
        password,
        created_at,
        updated_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `;
  db.query(
    sql,
    [
      user.name,
      user.dni,
      user.phone,
      user.direccion,
      user.region,
      user.provincia,
      user.distrito,
      user.email,
      hash,
      new Date(),
      new Date()
    ],
    (err, res) => {
      if (err) {
        console.log('Error:', err);
        result(err, null);
      } else {
        console.log('Id del nuevo usuario:', res.insertId);
        result(null, res.insertId);
      }
    }
  );
};

// 🔹 Listar todos los usuarios
User.findAll = (callback) => {
  const query = `
    SELECT id, name, dni, phone, email, direccion, region, provincia, distrito, credito, creditoActivo
    FROM registro
  `;
  db.query(query, (err, results) => {
    callback(err, results);
  });
};


// 🔹 Actualizar estado de crédito
User.updateCredito = (id, credito, creditoActivo, callback) => {
  const query = `
    UPDATE registro 
    SET credito = ?, creditoActivo = ?
    WHERE id = ?
  `;
  db.query(query, [credito, creditoActivo, id], (err, results) => {
    callback(err, results);
  });
};
User.updatePassword = (id, hashedPassword, callback) => {
  const query = `
    UPDATE registro
    SET password = ?
    WHERE id = ?
  `;
  db.query(query, [hashedPassword, id], (err, results) => {
    callback(err, results);
  });
};
// 🔹 Actualizar datos generales del usuario
User.updateUser = (id, data, callback) => {
  const { nombre, direccion, telefono } = data;
  const sql = `
    UPDATE registro
    SET name = ?, direccion = ?, phone = ?, updated_at = ?
    WHERE id = ?
  `;
  db.query(sql, [nombre, direccion, telefono, new Date(), id], (err, res) => {
    if (err) {
      console.log('❌ Error al actualizar usuario:', err);
      callback(err, null);
    } else {
      console.log('✅ Usuario actualizado:', res);
      callback(null, res);
    }
  });
};



module.exports = User;
