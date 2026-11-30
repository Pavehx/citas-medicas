import { afterAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/index";
import db from "../src/db";

const secreta = process.env.mi_secreta || "secreta_prueba";

afterAll((done) => {
  db.close(() => {
    done();
  });
});

describe("Pruebas con Supertest en CitasMedicas", () => {
  test("POST /paciente/citas devuelve 400 cuando faltan campos", async () => {
    const res = await request(app)
      .post("/paciente/citas")
      .send({ nombre: "SoloNombre" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("POST /paciente/citas devuelve 400 con caracteres especiales inválidos", async () => {
    const res = await request(app)
      .post("/paciente/citas")
      .send({
        nss: "12345abc",
        curp: "GAVM980101HMCRLN01",
        nombre: "Ana López",
        telefono: "4431234567",
        sintomas: "Dolor <script>alert(1)</script>",
        idMedico: 1,
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("GET /medico/citas devuelve 401 si no se manda cookie de token", async () => {
    const res = await request(app).get("/medico/citas");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "No hay token" });
  });

  test("GET /admin/citas devuelve 403 si entra con rol de médico en la cookie", async () => {
    const tokenMedico = jwt.sign({ id: 1, usuario: "drjuan", rol: "medico" }, secreta, {
      expiresIn: "30m",
    });

    const res = await request(app)
      .get("/admin/citas")
      .set("Cookie", `token=${tokenMedico}`);

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "Rol no autorizado" });
  });

  test("POST /login/admin devuelve 401 con credenciales incorrectas", async () => {
    const res = await request(app)
      .post("/login/admin")
      .send({ usuario: "adminfalso", password: "password123" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Error de autenticación" });
  });

  test("POST /logout limpia la cookie y responde 200", async () => {
    const res = await request(app).post("/logout");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Cierre de sesión exitoso" });
  });

  test("Rate limit devuelve 429 si se superan las 20 peticiones", async () => {
    let ultimoStatus = 200;

    for (let i = 0; i < 22; i++) {
      const res = await request(app).get("/medico/citas");
      ultimoStatus = res.status;
    }

    expect(ultimoStatus).toBe(429);
  });
});