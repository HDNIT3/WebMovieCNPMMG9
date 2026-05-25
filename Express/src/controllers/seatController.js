const Seat = require('../models/seat');
const Auditorium = require('../models/auditorium');
const SeatType = require('../models/seatType');

const generateSeatsForAuditorium = async (req, res) => {
    try {
        const { auditoriumId } = req.params;
        const auditorium = await Auditorium.findById(auditoriumId);
        if (!auditorium) {
            return res.status(404).json({ success: false, message: 'Auditorium not found' });
        }

        // Get a default seat type or the one passed in body
        let seatTypeId = req.body.seatTypeId;
        if (!seatTypeId) {
            const defaultType = await SeatType.findOne();
            if (!defaultType) {
                return res.status(400).json({ success: false, message: 'No SeatType found. Please create one first.' });
            }
            seatTypeId = defaultType._id;
        }

        // Check if seats already exist
        const existingSeats = await Seat.countDocuments({ auditorium: auditoriumId });
        if (existingSeats > 0) {
            return res.status(400).json({ success: false, message: 'Seats already generated for this auditorium' });
        }

        const seats = [];
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

        for (let r = 1; r <= auditorium.totalRows; r++) {
            const rowLetter = alphabet[r - 1] || `R${r}`;
            for (let c = 1; c <= auditorium.totalColumns; c++) {
                seats.push({
                    name: `${rowLetter}${c}`,
                    rowIndex: r,
                    columnIndex: c,
                    auditorium: auditoriumId,
                    status: 'AVAILABLE',
                    seatType: seatTypeId
                });
            }
        }

        const createdSeats = await Seat.insertMany(seats);
        return res.status(201).json({ success: true, message: 'Seats generated successfully', data: createdSeats });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAllSeats = async (req, res) => {
    try {
        const seats = await Seat.find().populate('auditorium', 'name').populate('seatType', 'name surchargeAmount');
        return res.status(200).json({ success: true, data: seats });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getSeatsByAuditorium = async (req, res) => {
    try {
        const { auditoriumId } = req.params;
        const seats = await Seat.find({ auditorium: auditoriumId }).sort({ rowIndex: 1, columnIndex: 1 }).populate('seatType', 'name surchargeAmount');
        return res.status(200).json({ success: true, data: seats });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getSeatById = async (req, res) => {
    try {
        const seat = await Seat.findById(req.params.id).populate('auditorium', 'name').populate('seatType', 'name surchargeAmount');
        if (!seat) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }
        return res.status(200).json({ success: true, data: seat });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateSeat = async (req, res) => {
    try {
        const { status, seatType } = req.body;
        const seat = await Seat.findByIdAndUpdate(req.params.id, { status, seatType }, { new: true });
        if (!seat) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }
        return res.status(200).json({ success: true, message: 'Seat updated successfully', data: seat });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteSeat = async (req, res) => {
    try {
        const seat = await Seat.findByIdAndDelete(req.params.id);
        if (!seat) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }
        return res.status(200).json({ success: true, message: 'Seat deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    generateSeatsForAuditorium,
    getAllSeats,
    getSeatsByAuditorium,
    getSeatById,
    updateSeat,
    deleteSeat
};
