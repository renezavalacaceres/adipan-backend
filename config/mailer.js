const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // o tu proveedor de correo
  auth: {
    user: 'rene@gmail.com', // tu correo
    pass: '123456', // contraseña o app password
  },
});

module.exports = transporter;
