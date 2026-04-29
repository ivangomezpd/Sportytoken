"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const init_1 = __importDefault(require("../db/init"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
router.get("/", (req, res) => {
    const favs = init_1.default.prepare("SELECT c.*,u.nombre as anfitrion_nombre,f.created_at as guardado_en FROM favoritos f JOIN casas c ON c.id=f.casa_id JOIN usuarios u ON u.id=c.anfitrion_id WHERE f.usuario_id=? ORDER BY f.created_at DESC").all(req.user.id);
    favs.forEach(c => { if (c.fotos)
        c.fotos = JSON.parse(c.fotos); });
    return res.json(favs);
});
router.post("/:casaId", (req, res) => {
    if (!init_1.default.prepare("SELECT id FROM casas WHERE id=? AND activa=1").get(req.params.casaId))
        return res.status(404).json({ error: "Casa no encontrada" });
    try {
        init_1.default.prepare("INSERT INTO favoritos (usuario_id,casa_id) VALUES (?,?)").run(req.user.id, req.params.casaId);
        return res.status(201).json({ ok: true });
    }
    catch {
        return res.status(409).json({ error: "Ya esta en favoritos" });
    }
});
router.delete("/:casaId", (req, res) => {
    init_1.default.prepare("DELETE FROM favoritos WHERE usuario_id=? AND casa_id=?").run(req.user.id, req.params.casaId);
    return res.json({ ok: true });
});
exports.default = router;
