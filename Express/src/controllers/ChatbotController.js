const ChatbotService = require('../services/ChatbotService');

const ChatbotController = {
    handleMessage: async (req, res) => {
        try {
            const { messages } = req.body;

            if (!messages || !Array.isArray(messages) || messages.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Thiếu dữ liệu tin nhắn.',
                });
            }

            // Sanitize input
            const sanitizedMessages = messages.map(m => ({
                role: m.role === 'assistant' ? 'assistant' : 'user',
                content: String(m.content || '').substring(0, 1000),
            }));

            const result = await ChatbotService.handleMessage(sanitizedMessages);

            return res.status(200).json({
                success: true,
                message: 'Phản hồi chatbot thành công!',
                data: result,
            });
        } catch (error) {
            console.error('[ChatbotController] Lỗi:', error.message);
            return res.status(500).json({
                success: false,
                message: 'Đã xảy ra lỗi. Vui lòng thử lại.',
            });
        }
    },
};

module.exports = ChatbotController;
