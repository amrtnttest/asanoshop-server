import jwt from 'jsonwebtoken';

export const sellerLogin = async (req, res) => {
    try{
        const { email, password } = req.body;
        if(password === process.env.SELLER_PASSWORD && email === process.env.SELLER_EMAIL){
            const token = jwt.sign({email}, process.env.JWT_SECRET, {expiresIn: '7d'});
            res.cookie('sellerToken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            return res.json({success: true, message: "با موفقیت وارد شدید"});
        }
        else{
            return res.json({success: false, message: "اطلاعات ورود نادرست است"});
        }
    }catch(error){
        console.log(error.message);
        res.json({success: false, message: "خطا در ورود"});
    }
}

export const isSellerAuth = async (req, res) => {
    try {
        return res.json({success: true});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در بررسی احراز هویت"});
    }
}

export const sellerLogout = async (req, res) => {
    try {
        res.clearCookie('sellerToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
        });
        return res.json({success: true, message: 'با موفقیت خارج شدید'});
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: "خطا در خروج"});
    }
}