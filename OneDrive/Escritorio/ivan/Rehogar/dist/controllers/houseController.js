"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteHouse = exports.updateHouse = exports.createHouse = exports.getHouseById = exports.getHouses = void 0;
const House_1 = require("../models/House");
const logger_1 = require("../utils/logger");
const getHouses = async (req, res) => {
    try {
        const { city, minPrice, maxPrice, amenities } = req.query;
        let query = {};
        if (city)
            query.city = city;
        if (minPrice)
            query.price = { $gte: Number(minPrice) };
        if (maxPrice)
            query.price = { ...query.price, $lte: Number(maxPrice) };
        if (amenities)
            query.amenities = { $all: amenities.split(',') };
        const houses = await House_1.House.find(query).populate('hostId', 'name email');
        res.json({ success: true, data: houses });
    }
    catch (error) {
        logger_1.logger.error('Error getting houses:', error);
        res.status(500).json({ success: false, error: 'Error al obtener propiedades' });
    }
};
exports.getHouses = getHouses;
const getHouseById = async (req, res) => {
    try {
        const house = await House_1.House.findById(req.params.id).populate('hostId', 'name email');
        if (!house) {
            return res.status(404).json({ success: false, error: 'Propiedad no encontrada' });
        }
        res.json({ success: true, data: house });
    }
    catch (error) {
        logger_1.logger.error('Error getting house:', error);
        res.status(500).json({ success: false, error: 'Error al obtener propiedad' });
    }
};
exports.getHouseById = getHouseById;
const createHouse = async (req, res) => {
    try {
        const house = new House_1.House(req.body);
        await house.save();
        res.status(201).json({ success: true, data: house });
    }
    catch (error) {
        logger_1.logger.error('Error creating house:', error);
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.createHouse = createHouse;
const updateHouse = async (req, res) => {
    try {
        const house = await House_1.House.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!house) {
            return res.status(404).json({ success: false, error: 'Propiedad no encontrada' });
        }
        res.json({ success: true, data: house });
    }
    catch (error) {
        logger_1.logger.error('Error updating house:', error);
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.updateHouse = updateHouse;
const deleteHouse = async (req, res) => {
    try {
        const house = await House_1.House.findByIdAndDelete(req.params.id);
        if (!house) {
            return res.status(404).json({ success: false, error: 'Propiedad no encontrada' });
        }
        res.json({ success: true, message: 'Propiedad eliminada' });
    }
    catch (error) {
        logger_1.logger.error('Error deleting house:', error);
        res.status(500).json({ success: false, error: 'Error al eliminar propiedad' });
    }
};
exports.deleteHouse = deleteHouse;
