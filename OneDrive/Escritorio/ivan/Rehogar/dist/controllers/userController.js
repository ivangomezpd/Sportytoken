"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.createUser = exports.getUserById = exports.getUsers = void 0;
const User_1 = require("../models/User");
const logger_1 = require("../utils/logger");
const getUsers = async (req, res) => {
    try {
        const users = await User_1.User.find().select('-password');
        res.json({ success: true, data: users });
    }
    catch (error) {
        logger_1.logger.error('Error getting users:', error);
        res.status(500).json({ success: false, error: 'Error al obtener usuarios' });
    }
};
exports.getUsers = getUsers;
const getUserById = async (req, res) => {
    try {
        const user = await User_1.User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        }
        res.json({ success: true, data: user });
    }
    catch (error) {
        logger_1.logger.error('Error getting user:', error);
        res.status(500).json({ success: false, error: 'Error al obtener usuario' });
    }
};
exports.getUserById = getUserById;
const createUser = async (req, res) => {
    try {
        const user = new User_1.User(req.body);
        await user.save();
        // Método CORRECTO sin usar delete
        const userObject = user.toObject();
        // Creamos un nuevo objeto sin la propiedad password
        const { password, ...userData } = userObject;
        res.status(201).json({ success: true, data: userData });
    }
    catch (error) {
        logger_1.logger.error('Error creating user:', error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, error: 'El email ya está registrado' });
        }
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.createUser = createUser;
const updateUser = async (req, res) => {
    try {
        const user = await User_1.User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        }
        res.json({ success: true, data: user });
    }
    catch (error) {
        logger_1.logger.error('Error updating user:', error);
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    try {
        const user = await User_1.User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        }
        res.json({ success: true, message: 'Usuario eliminado' });
    }
    catch (error) {
        logger_1.logger.error('Error deleting user:', error);
        res.status(500).json({ success: false, error: 'Error al eliminar usuario' });
    }
};
exports.deleteUser = deleteUser;
