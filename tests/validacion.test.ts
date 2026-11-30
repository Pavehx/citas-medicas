import { describe, expect, test } from "@jest/globals";
import { esquemaCita, esquemaLogin } from "../src/schemes/esquema_auth";

describe("Pruebas unitarias de esquemas Zod", () => {
  test("esquemaLogin acepta credenciales válidas", () => {
    const resultado = esquemaLogin.safeParse({
      body: {
        usuario: "drjuan",
        password: "salud123!",
      },
    });

    expect(resultado.success).toBe(true);
  });

  test("esquemaLogin rechaza usuario muy corto", () => {
    const resultado = esquemaLogin.safeParse({
      body: {
        usuario: "a",
        password: "salud123!",
      },
    });

    expect(resultado.success).toBe(false);
  });

  test("esquemaCita rechaza un NSS con letras", () => {
    const resultado = esquemaCita.safeParse({
      body: {
        nss: "12345ABC",
        curp: "GAVM980101HMCRLN01",
        nombre: "Sofía Hernández López",
        telefono: "4431234567",
        sintomas: "Dolor de garganta leve",
        idMedico: 1,
      },
    });

    expect(resultado.success).toBe(false);
  });
});