import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const placeOrderCOD = async (req, res) => {
    try {
        const { userId, address, items } = req.body;
        if (!address || !items || items.length === 0) {
            return res.json({ success: false, message: "اطلاعات سفارش نامعتبر است" });
        }
        let amount = await items.reduce(async (acc, item) => {
            const product = await Product.findById(item.product);
            return (await acc) + product.offerPrice * item.quantity;
        }, 0);
        amount += Math.floor(amount * 0.02);
        await Order.create({
            userId,
            items,
            amount,
            address,
            paymentType: "COD",
            isPaid: false
        });
        return res.json({ success: true, message: "سفارش با موفقیت ثبت شد" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "خطا در ثبت سفارش" });
    }
}

export const getUserOrders = async (req, res) => {
    try {
        const userId = req.userId;
        const orders = await Order.find({ userId }).populate("items.product address").sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "خطا در دریافت سفارش‌ها" });
    }
}

export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate("items.product address").sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "خطا در دریافت سفارش‌ها" });
    }
}

// محاسبه تاریخ شروع بازه (هفته از شنبه شروع می‌شود)
const getRangeStartDate = (range) => {
    const now = new Date();
    if (range === "weekly") {
        const diffFromSaturday = (now.getDay() + 1) % 7;
        return new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffFromSaturday);
    }
    if (range === "monthly") {
        return new Date(now.getFullYear(), now.getMonth(), 1);
    }
    // پیش‌فرض: روزانه
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

// تسویه سفارش‌های تسویه‌نشده کاربر در بازه انتخاب‌شده : /api/order/settle
export const settleOrders = async (req, res) => {
    try {
        const userId = req.userId;
        const range = ["daily", "weekly", "monthly"].includes(req.body?.range)
            ? req.body.range
            : "daily";

        const startDate = getRangeStartDate(range);

        const result = await Order.updateMany(
            {
                userId,
                isPaid: false,
                createdAt: { $gte: startDate },
            },
            { $set: { isPaid: true } }
        );

        return res.json({
            success: true,
            message: "فاکتورهای این دوره با موفقیت تسویه شدند",
            modifiedCount: result.modifiedCount,
        });
    } catch (error) {
        console.log(error.message);
        return res.json({ success: false, message: "خطا در تسویه فاکتورها" });
    }
}