import jwt from 'jsonwebtoken';

const authSeller = async (req, res, next) => {
    const {sellerToken} = req.cookies;
    if(!sellerToken){
        return res.json({success: false, message: "دسترسی غیرمجاز"});
    }
    try {
        const tokenDecode = jwt.verify(sellerToken, process.env.JWT_SECRET);
        if(tokenDecode.email === process.env.SELLER_EMAIL){
            next();
        }else{
            return res.json({success: false, message: "دسترسی غیرمجاز"});
        }
    } catch (error) {
        res.json({success: false, message: "نشست منقضی شده است"});
    }
}

export default authSeller;