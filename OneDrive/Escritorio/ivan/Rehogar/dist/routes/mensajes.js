"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.visitasRouter = void 0;
const express_1 = require("express");
const init_1 = __importDefault(require("../db/init"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
router.get("/", (req, res) => {
    const msgs = init_1.default.prepare("SELECT CASE WHEN m.remitente_id=? THEN m.receptor_id ELSE m.remitente_id END as otro_id, u.nombre as otro_nombre, u.avatar as otro_avatar, MAX(m.created_at) as ultimo_fecha, m.contenido as ultimo_mensaje FROM mensajes m JOIN usuarios u ON u.id=CASE WHEN m.remitente_id=? THEN m.receptor_id ELSE m.remitente_id END WHERE m.remitente_id=? OR m.receptor_id=? GROUP BY otro_id ORDER BY ultimo_fecha DESC").all(req.user.id, req.user.id, req.user.id, req.user.id);
    return res.json(msgs);
});
router.get("/:userId", (req, res) => {
    const msgs = init_1.default.prepare("SELECT m.*,u.nombre as remitente_nombre FROM mensajes m JOIN usuarios u ON u.id=m.remitente_id WHERE (m.remitente_id=? AND m.receptor_id=?) OR (m.remitente_id=? AND m.receptor_id=?) ORDER BY m.created_at ASC LIMIT 100").all(req.user.id, req.params.userId, req.params.userId, req.user.id);
    init_1.default.prepare("UPDATE mensajes SET leido=1 WHERE receptor_id=? AND remitente_id=?").run(req.user.id, req.params.userId);
    return res.json(msgs);
});
router.post("/", (req, res) => {
    const { receptor_id, contenido, casa_id } = req.body;
    if (!receptor_id || !contenido?.trim())
        return res.status(400).json({ error: "receptor_id y contenido obligatorios" });
    const result = init_1.default.prepare("INSERT INTO mensajes (remitente_id,receptor_id,casa_id,contenido) VALUES (?,?,?,?)").run(req.user.id, receptor_id, casa_id || null, contenido.trim());
    return res.status(201).json({ id: result.lastInsertRowid, ok: true });
});
exports.visitasRouter = (0, express_1.Router)();
exports.visitasRouter.use(auth_1.authMiddleware);
exports.visitasRouter.get("/", (req, res) => {
    const v = init_1.default.prepare("SELECT v.*,s.nombre as solicitante_nombre,a.nombre as anfitrion_nombre,c.titulo as casa_titulo FROM visitas v JOIN usuarios s ON s.id=v.solicitante_id JOIN usuarios a ON a.id=v.anfitrion_id JOIN casas c ON c.id=v.casa_id WHERE v.solicitante_id=? OR v.anfitrion_id=? ORDER BY v.fecha DESC").all(req.user.id, req.user.id);
    return res.json(v);
});
exports.visitasRouter.post("/", (req, res) => {
    const { casa_id, fecha, hora, notas } = req.body;
    if (!casa_id || !fecha || !hora)
        return res.status(400).json({ error: "casa_id, fecha y hora obligatorios" });
    const casa = init_1.default.prepare("SELECT anfitrion_id FROM casas WHERE id=? AND activa=1").get(casa_id);
    if (!casa)
        return res.status(404).json({ error: "Casa no encontrada" });
    const result = init_1.default.prepare("INSERT INTO visitas (solicitante_id,anfitrion_id,casa_id,fecha,hora,notas) VALUES (?,?,?,?,?,?)").run(req.user.id, casa.anfitrion_id, casa_id, fecha, hora, notas || null);
    return res.status(201).json({ id: result.lastInsertRowid, ok: true });
});
exports.visitasRouter.patch("/:id", (req, res) => {
    const { estado } = req.body;
    if (!["pendiente", "confirmada", "cancelada", "completada"].includes(estado))
        return res.status(400).json({ error: "Estado invalido" });
    const v = init_1.default.prepare("SELECT * FROM visitas WHERE id=?").get(req.params.id);
    if (!v)
        return res.status(404).json({ error: "Visita no encontrada" });
    if (v.solicitante_id !== req.user.id && v.anfitrion_id !== req.user.id)
        return res.status(403).json({ error: "Sin permiso" });
    init_1.default.prepare("UPDATE visitas SET estado=? WHERE id=?").run(estado, req.params.id);
    return res.json({ ok: true });
});
exports.default = router;
