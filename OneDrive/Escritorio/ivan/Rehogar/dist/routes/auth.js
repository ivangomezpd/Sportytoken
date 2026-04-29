"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const init_1 = __importDefault(require("../db/init"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
function signToken(user) {
    return jsonwebtoken_1.default.sign({ id: user.id, email: user.email, rol: user.rol, plan: user.plan }, process.env.JWT_SECRET || "secret", { expiresIn: "7d" });
}
router.post("/register", (req, res) => {
    const { nombre, email, password, rol = "buscador" } = req.body;
    if (!nombre || !email || !password)
        return res.status(400).json({ error: "nombre, email y password son obligatorios" });
    if (password.length < 8)
        return res.status(400).json({ error: "La contrasena debe tener al menos 8 caracteres" });
    if (init_1.default.prepare("SELECT id FROM usuarios WHERE email = ?").get(email))
        return res.status(409).json({ error: "Ya existe una cuenta con ese email" });
    const hash = bcryptjs_1.default.hashSync(password, 10);
    const result = init_1.default.prepare("INSERT INTO usuarios (nombre,email,password,rol) VALUES (?,?,?,?)").run(nombre, email, hash, rol);
    init_1.default.prepare("INSERT INTO perfiles (usuario_id) VALUES (?)").run(result.lastInsertRowid);
    const user = init_1.default.prepare("SELECT id,email,rol,plan FROM usuarios WHERE id=?").get(result.lastInsertRowid);
    return res.status(201).json({ token: signToken(user), user: { id: user.id, nombre, email, rol, plan: user.plan } });
});
router.post("/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ error: "Email y password obligatorios" });
    const user = init_1.default.prepare("SELECT id,nombre,email,password,rol,plan,verificado FROM usuarios WHERE email=?").get(email);
    if (!user || !bcryptjs_1.default.compareSync(password, user.password))
        return res.status(401).json({ error: "Email o contrasena incorrectos" });
    const { password: _, ...safeUser } = user;
    return res.json({ token: signToken(safeUser), user: safeUser });
});
router.get("/me", auth_1.authMiddleware, (req, res) => {
    const user = init_1.default.prepare("SELECT u.id,u.nombre,u.email,u.rol,u.plan,u.avatar,u.bio,u.verificado,p.ciudad,p.custodia FROM usuarios u LEFT JOIN perfiles p ON p.usuario_id=u.id WHERE u.id=?").get(req.user.id);
    if (!user)
        return res.status(404).json({ error: "Usuario no encontrado" });
    return res.json(user);
});
router.put("/me", auth_1.authMiddleware, (req, res) => {
    const { nombre, bio, ciudad, custodia } = req.body;
    if (nombre)
        init_1.default.prepare("UPDATE usuarios SET nombre=?,updated_at=datetime('now') WHERE id=?").run(nombre, req.user.id);
    if (bio !== undefined)
        init_1.default.prepare("UPDATE usuarios SET bio=? WHERE id=?").run(bio, req.user.id);
    init_1.default.prepare("UPDATE perfiles SET ciudad=COALESCE(?,ciudad),custodia=COALESCE(?,custodia),updated_at=datetime('now') WHERE usuario_id=?").run(ciudad || null, custodia || null, req.user.id);
    return res.json({ ok: true });
});
exports.default = router;
