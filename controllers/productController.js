import { v2 as cloudinary } from 'cloudinary';
import Product from '../models/Product.js';

export const addProduct = async (req, res) => {
    try {
        let productData = JSON.parse(req.body.productData);
        const images = req.files;
        let imagesUrl = await Promise.all(images.map(async (item) =>{
            let result = await cloudinary.uploader.upload(item.path, {resource_type: 'image'});
            return result.secure_url;
        }));
        await Product.create({...productData, images: imagesUrl});
        res.json({success: true, message: "محصول با موفقیت اضافه شد"});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در افزودن محصول"});
    }
}

export const productList = async (req, res) => {
    try {
        const products = await Product.find({});
        res.json({success: true, products});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در دریافت محصولات"});
    }
}

export const productById = async (req, res) => {
    try {
        const { id } = req.body;
        const product = await Product.findById(id);
        res.json({success: true, product});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در دریافت محصول"});
    }
}

export const changeStock = async (req, res) => {
    try {
        const { id, quantity } = req.body;
        if (quantity < 0) {
            return res.json({ success: false, message: "موجودی نمی‌تواند منفی باشد" });
        }
        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            { quantity, inStock: quantity > 0 },
            { new: true }
        );
        res.json({ success: true, message: "موجودی به‌روزرسانی شد", product: updatedProduct });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "خطا در به‌روزرسانی موجودی" });
    }
}