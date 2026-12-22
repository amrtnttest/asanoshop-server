import Address from '../models/Address.js';

export const addAddress = async (req, res) => {
    try {
        const { userId, address } = req.body;
        await Address.create({...address, userId});
        res.json({success: true, message: "آدرس با موفقیت اضافه شد"});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در افزودن آدرس"});
    }
}

export const getAddress = async (req, res) => {
    try {
        const userId = req.userId;
        const addresses = await Address.find({userId});
        res.json({success: true, addresses});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در دریافت آدرس‌ها"});
    }
}