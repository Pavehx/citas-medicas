import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import db from "../db";
import { validate } from "../middlewares/validate";
import { esquemaLogin } from "../schemes/esquema_auth";

const router = Router();

router.post("/login/admin", validate(esquemaLogin), (req: Request, res: Response) => {
  const { usuario, password } = req.body;
  if (usuario === process.env.usuario_valido && password === process.env.password_valido) {
    const token = jwt.sign({ usuario: usuario, rol: "admin" }, process.env.mi_secreta as string, { expiresIn: "30m" });
    res.cookie("token", token, { httpOnly: true, secure: false });
    return res.json({ message: "Inicio de sesión Admin exitoso" });
  }
  res.status(401).json({ error: "Error de autenticación" });
});

router.post("/login/medico", validate(esquemaLogin), (req: Request, res: Response) => {
  const { usuario, password } = req.body;
  
  db.get("SELECT * FROM medicos WHERE usuario = ? AND password = ?", [usuario, password], (err, medico: any) => {
    if (err) return res.status(500).json({ error: "Error en el servidor" });
    if (!medico) return res.status(401).json({ error: "Error de autenticación" });

    const token = jwt.sign({ id: medico.id, usuario: medico.usuario, rol: "medico" }, process.env.mi_secreta as string, { expiresIn: "30m" });
    res.cookie("token", token, { httpOnly: true, secure: false });
    return res.json({ message: "Inicio de sesión Médico exitoso" });
  });
});

router.post("/logout", (req: Request, res: Response) => {
  res.clearCookie("token");
  res.json({ message: "Cierre de sesión exitoso" });
});

export default router;