import "dotenv/config";
import express from "express";
import cookie_parser from "cookie-parser";
import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import authRoutes from "./routes/auth";
import citasRoutes from "./routes/citas";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "script-src": [
          "'self'",
          "'unsafe-inline'",
          "https://cdn.tailwindcss.com",
        ],
        "script-src-attr": ["'unsafe-inline'"],
      },
    },
  })
);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Bloqueado por política CORS: Solo se permite tráfico desde Localhost."));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(cookie_parser());

const limiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  message: { error: "Demasiadas solicitudes desde esta IP, por favor intente nuevamente en 5 minutos." },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use((req, res, next) => {
  req.setTimeout(5000, () => {
    if (!res.headersSent) {
      res.status(408).json({ error: "Timeout: La solicitud ha tardado más de 5 segundos en responder." });
    }
  });
  next();
});

const puerto = process.env.PORT || process.env.puerto || 3000;

app.use(express.static("public"));
app.use("/", authRoutes);
app.use("/", citasRoutes);

if (process.env.NODE_ENV !== "test") {
  app.listen(puerto, () => {
    console.log(`Servidor TypeScript corriendo en http://localhost:${puerto}`);
  });
}

export default app;