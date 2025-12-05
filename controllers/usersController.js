const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/user');
const keys = require('../config/keys');
const db = require("../config/config"); // <-- Asegúrate que la ruta es correcta


const usersController = {

  // 🔹 Login de usuario
  login(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email y contraseña son obligatorios",
      });
    }

    User.findByEmail(email, async (err, myUser) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error buscando usuario", error: err });
      }

      if (!myUser) {
        return res.status(401).json({ success: false, message: "El email no fue encontrado" });
      }

      const isPasswordValid = await bcrypt.compare(password, myUser.password);
      if (!isPasswordValid) {
        return res.status(401).json({ success: false, message: "Contraseña incorrecta" });
      }

      const token = jwt.sign({ id: myUser.id, email: myUser.email }, keys.secretOrKey);
      const data = {
        id: myUser.id,
        name: myUser.name,
        dni: myUser.dni,
        phone: myUser.phone,
        direccion: myUser.direccion,
        region: myUser.region,
        provincia: myUser.provincia,
        distrito: myUser.distrito,
        email: myUser.email,
        credito: myUser.credito || 0,
        creditoActivo: myUser.creditoActivo || false,
        session_token: `JWT ${token}`,
      };

      return res.status(200).json({ success: true, message: "Usuario autenticado", data });
    });
  },

  // 🔹 Registrar usuario
  register(req, res) {
    const user = req.body;
    if (!user.password || !user.email) {
      return res.status(400).json({ success: false, message: "Email y contraseña son obligatorios" });
    }

    User.create(user, (err, insertId) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error al registrar usuario", error: err });
      }
      return res.status(201).json({ success: true, message: "Registro exitoso", data: { id: insertId } });
    });
  },

  // 🔹 Listar todos los usuarios
  getAllRegistro(req, res) {
    User.findAll((err, results) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error al obtener registros", error: err });
      }

      const fullRegistro = results.map(r => ({
        id: r.id,
        name: r.name,
        dni: r.dni,
        phone: r.phone,
        direccion: r.direccion,
        region: r.region,
        provincia: r.provincia,
        distrito: r.distrito,
        email: r.email,
        credito: r.credito || 0,
        creditoActivo: r.creditoActivo || false
      }));

      return res.status(200).json({ success: true, data: fullRegistro });
    });
  },

  // 🔹 Actualizar crédito
  updateCredito(req, res) {
    const userId = req.params.id;
    const { credito, creditoActivo } = req.body;

    User.updateCredito(userId, credito || 0, creditoActivo || false, (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error al actualizar crédito", error: err });
      }
      return res.status(200).json({ success: true, message: "Crédito actualizado correctamente", data: { id: userId, credito, creditoActivo } });
    });
  },

  // 🔹 Recuperar contraseña (forgotPassword)
  forgotPassword(req, res) {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "El email es obligatorio" });
    }

    User.findByEmail(email, async (err, user) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error buscando usuario", error: err });
      }

      if (!user) {
        return res.status(404).json({ success: false, message: "No existe un usuario con ese correo" });
      }

      try {
        // Generar contraseña temporal
        const tempPassword = "ADIPAN" + crypto.randomInt(1000, 9999);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        // Guardar nueva contraseña
        User.updatePassword(user.id, hashedPassword, (err2) => {
          if (err2) {
            return res.status(500).json({ success: false, message: "No se pudo actualizar la contraseña", error: err2 });
          }

          return res.status(200).json({
            success: true,
            message: "Contraseña temporal generada. Usa esta contraseña para ingresar y cámbiala luego.",
            tempPassword
          });
        });
      } catch (error) {
        console.error("Error en forgotPassword:", error);
        return res.status(500).json({ success: false, message: "Error interno del servidor" });
      }
    });
  },

  // 🔹 Obtener información de usuario por ID
  getById(req, res) {
    const userId = req.params.id;

    User.findById(userId, (err, user) => {
      if (err) return res.status(500).json({ success: false, message: "Error al obtener usuario", error: err });
      if (!user) return res.status(404).json({ success: false, message: "Usuario no encontrado" });
      return res.status(200).json({ success: true, data: user });
    });
  },
  // 🟢 Actualizar datos generales
// 🟢 Actualizar datos generales del usuario
async updateUser(req, res) {
  const { id } = req.params;
  const { name, direccion, phone } = req.body;

  // Validar campos obligatorios
  if (!name || !direccion || !phone) {
    return res.status(400).json({
      success: false,
      message: "Todos los campos (nombre, dirección, teléfono) son obligatorios",
    });
  }

  try {
    const sql = `
      UPDATE registro
      SET name = ?, direccion = ?, phone = ?, updated_at = ?
      WHERE id = ?
    `;
    const values = [name.trim(), direccion.trim(), phone.trim(), new Date(), id];

    db.query(sql, values, (err, result) => {
      if (err) {
        console.error("❌ Error al actualizar usuario:", err);
        return res.status(500).json({ success: false, message: "Error al actualizar usuario", error: err });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: "Usuario no encontrado" });
      }

      return res.status(200).json({ success: true, message: "Datos actualizados correctamente ✅" });
    });
  } catch (error) {
    console.error("❌ Error interno al actualizar usuario:", error);
    res.status(500).json({ success: false, message: "Error interno del servidor", error });
  }
},
// 🟢 Cambiar contraseña
async changePassword(req, res) {
  const id = req.params.id;
  const { actualPassword, nuevaPassword } = req.body;

  User.findById(id, async (err, user) => {
    if (err) return res.status(500).json({ success: false, message: 'Error al obtener usuario', error: err });
    if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

    const isMatch = await bcrypt.compare(actualPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Contraseña actual incorrecta' });
    }

    const hashedPassword = await bcrypt.hash(nuevaPassword, 10);
    User.updatePassword(id, hashedPassword, (err2) => {
      if (err2) return res.status(500).json({ success: false, message: 'Error al cambiar contraseña', error: err2 });
      return res.status(200).json({ success: true, message: 'Contraseña actualizada correctamente' });
    });
  });
}


}

module.exports = usersController;
