import sqlite3 from "sqlite3";

const db = new sqlite3.Database("./citas.db", (err) => {
  if (err) {
    console.error("Error al conectar con SQLite:", err);
  } else {
    console.log("Conectado exitosamente a la base de datos SQLite.");
  }
});

// Crear tablas iniciales si no existen
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS medicos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    usuario TEXT UNIQUE,
    password TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS citas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nss TEXT,
    curp TEXT,
    nombre TEXT,
    telefono TEXT,
    sintomas TEXT,
    idMedico INTEGER,
    hora TEXT,
    estado TEXT
  )`);
});

export default db;