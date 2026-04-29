"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Token requerido" });
    }
    try {
        const payload = jsonwebtoken_1.default.verify(header.split(" ")[1], process.env.JWT_SECRET || "secret");
        req.user = { id: payload.id, email: payload.email, rol: payload.rol, plan: payload.plan };
        next();
    }
    catch {
        return res.status(401).json({ error: "Token invalido o expirado" });
    }
}
