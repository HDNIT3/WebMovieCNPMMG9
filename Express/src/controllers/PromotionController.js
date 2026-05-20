const PromotionService = require('../services/PromotionService');
const PromotionResponseDto = require('../dtos/response/PromotionResponseDto');

const PromotionController = {
    getPromotions: async (req, res) => {
        try {
            const data = await PromotionService.getPromotions(req.query);
            return res.status(200).json(PromotionResponseDto.ok(data, 'Lấy danh sách khuyến mãi thành công!'));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                PromotionResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },

    getPromotionById: async (req, res) => {
        try {
            const data = await PromotionService.getPromotionById(req.params.id);
            return res.status(200).json(PromotionResponseDto.ok(data, 'Lấy khuyến mãi thành công!'));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                PromotionResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },

    createPromotion: async (req, res) => {
        try {
            const data = await PromotionService.createPromotion(req.dto);
            return res.status(201).json(PromotionResponseDto.ok(data, 'Tạo khuyến mãi thành công!'));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                PromotionResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },

    updatePromotion: async (req, res) => {
        try {
            const data = await PromotionService.updatePromotion(req.params.id, req.dto);
            return res.status(200).json(PromotionResponseDto.ok(data, 'Cập nhật khuyến mãi thành công!'));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                PromotionResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },

    deletePromotion: async (req, res) => {
        try {
            await PromotionService.deletePromotion(req.params.id);
            return res.status(200).json(PromotionResponseDto.ok(null, 'Xóa khuyến mãi thành công!'));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                PromotionResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },
};

module.exports = PromotionController;

