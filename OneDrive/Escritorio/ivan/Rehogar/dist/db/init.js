"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const DB_PATH = process.env.DB_PATH || "./data/rehogar.db";
const dbDir = path_1.default.dirname(DB_PATH);
if (!fs_1.default.existsSync(dbDir))
    fs_1.default.mkdirSync(dbDir, { recursive: true });
exports.db = new better_sqlite3_1.default(DB_PATH);
exports.db.pragma("journal_mode = WAL");
exports.db.pragma("foreign_keys = ON");
exports.db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    rol TEXT NOT NULL DEFAULT "buscador" CHECK (rol IN ("buscador","anfitrion","ambos")),
    avatar TEXT, bio TEXT, verificado INTEGER NOT NULL DEFAULT 0,
    plan TEXT NOT NULL DEFAULT "free" CHECK (plan IN ("free","basic","premium")),
    created_at TEXT NOT NULL DEFAULT (datetime("now")),
    updated_at TEXT NOT NULL DEFAULT (datetime("now"))
  );
  CREATE TABLE IF NOT EXISTS perfiles (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    custodia TEXT, hijos_edades TEXT, genero TEXT, estilo_vida TEXT,
    preferencias TEXT, ciudad TEXT, lat REAL, lng REAL,
    updated_at TEXT NOT NULL DEFAULT (datetime("now"))
  );
  CREATE TABLE IF NOT EXISTS casas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anfitrion_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL, descripcion TEXT, ciudad TEXT NOT NULL,
    direccion TEXT, lat REAL, lng REAL, precio REAL NOT NULL,
    habitaciones INTEGER NOT NULL DEFAULT 1, banos INTEGER NOT NULL DEFAULT 1,
    m2 REAL, tipo TEXT, custodia_ok TEXT, genero_ok TEXT,
    mascotas INTEGER NOT NULL DEFAULT 0, amenities TEXT, fotos TEXT,
    activa INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime("now")),
    updated_at TEXT NOT NULL DEFAULT (datetime("now"))
  );
  CREATE TABLE IF NOT EXISTS favoritos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    casa_id INTEGER NOT NULL REFERENCES casas(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime("now")),
    UNIQUE (usuario_id, casa_id)
  );
  CREATE TABLE IF NOT EXISTS mensajes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    remitente_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    receptor_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    casa_id INTEGER REFERENCES casas(id) ON DELETE SET NULL,
    contenido TEXT NOT NULL, leido INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime("now"))
  );
  CREATE TABLE IF NOT EXISTS visitas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    solicitante_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    anfitrion_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    casa_id INTEGER NOT NULL REFERENCES casas(id) ON DELETE CASCADE,
    fecha TEXT NOT NULL, hora TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT "pendiente",
    notas TEXT, created_at TEXT NOT NULL DEFAULT (datetime("now"))
  );
  CREATE INDEX IF NOT EXISTS idx_casas_ciudad ON casas(ciudad);
  CREATE INDEX IF NOT EXISTS idx_casas_precio ON casas(precio);
  CREATE INDEX IF NOT EXISTS idx_casas_activa ON casas(activa);
`);
const count = exports.db.prepare("SELECT COUNT(*) as n FROM usuarios").get().n;
if (count === 0 && process.env.NODE_ENV === "development") {
    const bcrypt = require("bcryptjs");
    const hash = bcrypt.hashSync("password123", 10);
    exports.db.prepare("INSERT INTO usuarios (nombre,email,password,rol,verificado,plan) VALUES (?,?,?,?,?,?)").run("Ana Garcia", "ana@rehogar.com", hash, "buscador", 1, "premium");
    exports.db.prepare("INSERT INTO usuarios (nombre,email,password,rol,verificado,plan) VALUES (?,?,?,?,?,?)").run("Carlos Martin", "carlos@rehogar.com", hash, "anfitrion", 1, "basic");
    exports.db.prepare("INSERT INTO perfiles (usuario_id) VALUES (?)").run(1);
    exports.db.prepare("INSERT INTO perfiles (usuario_id) VALUES (?)").run(2);
    exports.db.prepare("INSERT INTO casas (anfitrion_id,titulo,descripcion,ciudad,precio,habitaciones,banos,tipo,genero_ok,mascotas) VALUES (?,?,?,?,?,?,?,?,?,?)").run(2, "Piso luminoso en Malasana", "Piso amplio en el corazon de Malasana. Ideal para persona organizada.", "Madrid", 750, 2, 1, "apartamento", "mixto", 0);
    exports.db.prepare("INSERT INTO casas (anfitrion_id,titulo,descripcion,ciudad,precio,habitaciones,banos,tipo,genero_ok,mascotas) VALUES (?,?,?,?,?,?,?,?,?,?)").run(2, "Estudio cerca del mar", "Estudio acogedor a 5 minutos de la playa.", "Barcelona", 620, 1, 1, "estudio", "mujeres", 1);
    console.log("Datos de prueba insertados");
}
console.log("Base de datos lista en:", DB_PATH);
exports.default = exports.db;
