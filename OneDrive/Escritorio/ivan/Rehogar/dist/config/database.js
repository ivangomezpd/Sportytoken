"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = require("../utils/logger");
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rehogar';
const connectDB = async () => {
    try {
        await mongoose_1.default.connect(MONGODB_URI);
        logger_1.logger.info(`✅ MongoDB conectado exitosamente: ${MONGODB_URI}`);
        console.log('✅ Base de datos conectada');
    }
    catch (error) {
        logger_1.logger.error('❌ Error conectando a MongoDB:', error);
        console.error('Error conectando a base de datos:', error);
        // process.exit(1); // No salir para permitir auditoría estática
    }
};
exports.connectDB = connectDB;
// Manejar desconexión
mongoose_1.default.connection.on('disconnected', () => {
    logger_1.logger.warn('⚠️ MongoDB desconectado');
});
mongoose_1.default.connection.on('error', (err) => {
    logger_1.logger.error('❌ Error en MongoDB:', err);
});
