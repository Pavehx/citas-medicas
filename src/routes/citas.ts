import { Router, Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import db from "../db";
import { validate } from "../middlewares/validate";
import { esquemaCita } from "../schemes/esquema_auth";

const router = Router();

const verificarToken = (rolesPermitidos: string[]) => (req: any, res: Response, next: NextFunction) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "No hay token" });

  try {
    const verificado: any = jwt.verify(token, process.env.mi_secreta as string);
    if (!rolesPermitidos.includes(verificado.rol)) {
      return res.status(403).json({ error: "Rol no autorizado" });
    }
    req.usuario = verificado;
    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
};

router.post("/paciente/citas", validate(esquemaCita), (req: Request, res: Response) => {
  const { nss, curp, nombre, telefono, sintomas, idMedico } = req.body;

  db.get("SELECT * FROM medicos WHERE id = ?", [idMedico], (err, medico) => {
    if (!medico) return res.status(404).json({ error: "Médico no encontrado" });

    db.all("SELECT * FROM citas WHERE idMedico = ? AND estado = 'pendiente'", [idMedico], (err, citasDelMedico: any[]) => {
      const horaAsignada = 9 + citasDelMedico.length;
      if (horaAsignada > 18) {
        return res.status(400).json({ error: "Sin disponibilidad hoy" });
      }

      const horaFormateada = `${horaAsignada.toString().padStart(2, '0')}:00`;

      db.run(
        `INSERT INTO citas (nss, curp, nombre, telefono, sintomas, idMedico, hora, estado) VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
        [nss, curp, nombre, telefono, sintomas, idMedico, horaFormateada],
        function (err) {
          if (err) return res.status(500).json({ error: "Error al registrar cita" });
          res.json({ hora_asignada: horaFormateada, id_cita: this.lastID });
        }
      );
    });
  });
});

router.get("/medico/citas", verificarToken(["medico"]), (req: any, res: Response) => {
  const idMedicoLogueado = req.usuario.id;
  db.all("SELECT * FROM citas WHERE idMedico = ? AND estado = 'pendiente'", [idMedicoLogueado], (err, misCitas) => {
    res.json({ mis_citas_pendientes: misCitas });
  });
});

router.put("/medico/citas/:id/liberar", verificarToken(["medico"]), (req: any, res: Response) => {
  const idCita = req.params.id;
  db.run("UPDATE citas SET estado = 'liberada' WHERE id = ? AND idMedico = ?", [idCita, req.usuario.id], function (err) {
    if (this.changes === 0) return res.status(404).json({ error: "Cita no encontrada" });
    res.json({ mensaje: "Cita liberada exitosamente" });
  });
});

router.post("/admin/medicos", verificarToken(["admin"]), (req: Request, res: Response) => {
  const { nombre, usuario, password } = req.body;
  db.run("INSERT INTO medicos (nombre, usuario, password) VALUES (?, ?, ?)", [nombre, usuario, password], function (err) {
    if (err) return res.status(400).json({ error: "El usuario ya existe o datos inválidos" });
    res.json({ mensaje: "Médico agregado", id_medico: this.lastID });
  });
});

router.get("/admin/citas", verificarToken(["admin"]), (req: Request, res: Response) => {
  db.all("SELECT * FROM citas", [], (err, citas) => {
    res.json({ citas });
  });
});

router.delete("/admin/citas/:id", verificarToken(["admin"]), (req: Request, res: Response) => {
  db.run("DELETE FROM citas WHERE id = ?", [req.params.id], function (err) {
    if (this.changes === 0) return res.status(404).json({ error: "Cita no encontrada" });
    res.json({ mensaje: "Cita eliminada" });
  });
});

export default router;