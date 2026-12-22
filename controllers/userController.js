import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if(!name || !email || !password){
            return res.json({success: false, message: 'اطلاعات ناقص است'});
        }
        const existingUser = await User.findOne({email});
        if(existingUser)
            return res.json({success: false, message: "این ایمیل قبلاً ثبت شده است"});
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password: hashedPassword});
        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});
        res.cookie('userToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/'
        });
        return res.json({success: true, user: {email: user.email, name: user.name}});
    }  catch (error) {
    console.error("❌ خطای ثبت‌نام:", error);
    res.json({success: false, message: "خطا در ثبت‌نام"});
 }
}

export const login = async (req, res) => {
    try {
        const {email, password} = req.body;
        if(!email || !password){
            return res.json({success: false, message: "ایمیل و رمز عبور الزامی است"});
        }
        const user = await User.findOne({email});
        if(!user){
            return res.json({success: false, message: "ایمیل یا رمز عبور اشتباه است"});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch)
            return res.json({success: false, message: "ایمیل یا رمز عبور اشتباه است"});
        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});
        res.cookie('userToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/'
        });
        return res.json({success: true, user: {email: user.email, name: user.name}});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در ورود"});
    }
}

export const isAuth = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");
        if (!user) {
            return res.json({ success: false, message: "کاربر پیدا نشد" });
        }
        res.json({success: true, user});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در بررسی احراز هویت"});
    }
}

export const logout = async (req, res) => {
    try {
        res.clearCookie('userToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            path: '/'
        });
        return res.json({success: true, message: 'با موفقیت خارج شدید'});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در خروج"});
    }
}