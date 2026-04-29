"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const fs_1 = __importDefault(require("fs"));
require("./db/init");
const auth_1 = __importDefault(require("./routes/auth"));
const casas_1 = __importDefault(require("./routes/casas"));
const favoritos_1 = __importDefault(require("./routes/favoritos"));
const mensajes_1 = __importStar(require("./routes/mensajes"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
const isDev = process.env.NODE_ENV !== "production";
app.use((0, helmet_1.default)({ contentSecurityPolicy: false }));
app.use((0, cors_1.default)({ origin: process.env.CORS_ORIGIN || "http://localhost:3000", credentials: true }));
app.use((0, express_rate_limit_1.default)({ windowMs: 15 * 60 * 1000, max: isDev ? 10000 : 100, skip: () => isDev }));
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
if (isDev)
    app.use((req, _res, next) => { console.log(`${new Date().toISOString().slice(11, 19)} ${req.method} ${req.path}`); next(); });
app.use("/nav.js", express_1.default.static(path_1.default.join(__dirname, "..", "public", "nav.js")));
app.use("/uploads", express_1.default.static(path_1.default.join(__dirname, "..", "public", "uploads")));
app.use(express_1.default.static(path_1.default.join(__dirname, "..", "public")));
const screensDir = path_1.default.join(__dirname, "..", "Rehogar", "screens");
app.use("/screens-static", express_1.default.static(fs_1.default.existsSync(screensDir) ? screensDir : path_1.default.join(__dirname, "..", "screens")));
app.use("/api/auth", auth_1.default);
app.use("/api/casas", casas_1.default);
app.use("/api/favoritos", favoritos_1.default);
app.use("/api/mensajes", mensajes_1.default);
app.use("/api/visitas", mensajes_1.visitasRouter);
app.get("/health", (_req, res) => res.json({ status: "ok", env: process.env.NODE_ENV, ts: new Date().toISOString() }));
app.get("/gallery", (_req, res) => { const p = path_1.default.join(__dirname, "..", "public", "gallery.html"); fs_1.default.existsSync(p) ? res.sendFile(p) : res.status(404).send("Galeria no encontrada"); });
app.get("/", (_req, res) => { const p = path_1.default.join(__dirname, "..", "index.html"); fs_1.default.existsSync(p) ? res.sendFile(p) : res.redirect("/gallery"); });
app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada" }));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: isDev ? err.message : "Error interno" }); });
app.listen(PORT, () => {
    console.log(`\n Rehogar en http://localhost:${PORT}`);
    console.log(` Galeria:  http://localhost:${PORT}/gallery`);
    console.log(` API:      http://localhost:${PORT}/api`);
    console.log(` Health:   http://localhost:${PORT}/health\n`);
});
exports.default = app;
