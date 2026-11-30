import { z } from "zod";

export const esquemaLogin = z.object({
  body: z.object({
    usuario: z.string()
      .min(3, { message: "El usuario debe tener al menos 3 caracteres" })
      .regex(/^[a-zA-Z0-9]+$/, { message: "El usuario solo puede contener letras y números" }),
    password: z.string()
      .min(4, { message: "La contraseña debe tener al menos 4 caracteres" })
      .regex(/^[a-zA-Z0-9\s!#]+$/, { message: "La contraseña solo puede contener letras, números y símbolos permitidos" })
  })
});

export const esquemaCita = z.object({
  body: z.object({
    nss: z.string()
      .min(5, { message: "El NSS es obligatorio" })
      .regex(/^[0-9]+$/, { message: "El NSS solo debe contener números" }),
    curp: z.string()
      .min(10, { message: "CURP inválido" })
      .regex(/^[a-zA-Z0-9]+$/, { message: "El CURP solo puede contener letras y números" }),
    nombre: z.string()
      .min(3, { message: "El nombre es obligatorio" })
      .regex(/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]+$/, { message: "El nombre solo puede contener letras y espacios" }),
    telefono: z.string()
      .min(10, { message: "Teléfono inválido" })
      .regex(/^[0-9]+$/, { message: "El teléfono solo debe contener números" }),
    sintomas: z.string()
      .min(3, { message: "Ingrese síntomas válidos" })
      .regex(/^[a-zA-Z0-9\s,.]+$/, { message: "Los síntomas contienen caracteres especiales no permitidos" }),
    idMedico: z.number({ message: "El ID del médico debe ser un número" })
  })
});