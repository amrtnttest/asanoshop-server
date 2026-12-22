import User from '../models/User.js';

export const updateCart = async (req, res) => {
    try {
        const { cartItems } = req.body;
        const userId = req.userId;
        await User.findByIdAndUpdate(userId, {cartItems});
        res.json({success: true, message: "سبد خرید به‌روزرسانی شد"});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در به‌روزرسانی سبد خرید"});
    }
}