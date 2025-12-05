const usersController = require('../controllers/usersController');

module.exports = (app) => {
  // Rutas principales del usuario
  app.post('/api/registro/create', usersController.register);
  app.post('/api/registro/login', usersController.login);
  app.get('/api/registro', usersController.getAllRegistro);
  app.put('/api/registro/:id/credito', usersController.updateCredito);
  app.get('/api/registro/:id', usersController.getById);
  app.post('/api/registro/forgotPassword', usersController.forgotPassword);

  // 🟢 Rutas nuevas que faltaban
  app.put('/api/registro/:id', usersController.updateUser);
  app.put('/api/registro/:id/password', usersController.changePassword);
};






