require('dotenv').config();
const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const logger = require('morgan');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');

// Importar rutas
const usersRoutes = require('./routes/userRoutes');

// Puerto
const port = process.env.PORT || 3001;

/* ===============================
   MIDDLEWARES
================================ */
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS para backend + app + panel
app.use(cors({
  origin: function (origin, callback) {
    const allowedOrigins = [
      "http://localhost:3000",       // Web local
      "http://localhost:19006",      // Expo local
      "https://api.adipanperu.com",  // Backend real
      "https://admin.adipanperu.com",// Panel web
      "https://adipanperu.com",      // Dominio principal
    ];

    // Permitir solicitudes SIN origin (Android/iOS nativos)
    if (!origin) return callback(null, true);

    // Permitir origins válidos
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Bloquear origins desconocidos
    return callback(new Error("CORS bloqueado: " + origin));
  },

  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
}));



// Passport
app.use(passport.initialize());
app.use(passport.session());
require('./config/passport')(passport);

app.disable('x-powered-by');

/* ===============================
   RUTAS
================================ */
usersRoutes(app);

// Si quieres comprobar que el backend está vivo
app.get("/", (req, res) => {
  res.json({ message: "API Adipan funcionando correctamente" });
});

/* ===============================
   INICIAR SERVIDOR
================================ */
server.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
});
