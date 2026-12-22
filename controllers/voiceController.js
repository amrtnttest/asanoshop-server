import Product from '../models/Product.js';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

// تبدیل اعداد فارسی/عربی به انگلیسی
const persianToEnglishDigits = (str = '') =>
    String(str)
        .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));

// کلمات عددی فارسی
const WORD_NUMBERS = {
    'یک': 1, 'یه': 1, 'ی': 1, 'یکی': 1,
    'دو': 2, 'دوتا': 2, 'دو تا': 2,
    'سه': 3, 'سه‌تا': 3, 'سه تا': 3,
    'چهار': 4,
    'پنج': 5,
    'شش': 6, 'شیش': 6,
    'هفت': 7,
    'هشت': 8,
    'نه': 9,
    'ده': 10,
    'یازده': 11,
    'دوازده': 12,
    'نیم': 0.5, 'نصف': 0.5
};

// مترادف‌های رایج برای محصولات (کلیدها به صورت عبارت‌های نرمال‌شده)
const SYNONYMS = {
    'نون': 'نان',
    'نون بربری': 'نان بربری',
    'نون لواش': 'نان لواش',
    'سیب زمینی': 'سیب زمینی',
    'گوجه': 'گوجه فرنگی',
    'گوجه فرنگی': 'گوجه فرنگی',
    'تخم مرغ': 'تخم مرغ',
    'تخممرغ': 'تخم مرغ',
    'ماست چکیده': 'ماست چکیده',
    'خیار سبز': 'خیار',
    'پیاز زرد': 'پیاز',
    'پیاز قرمز': 'پیاز',
    'نوشابه': 'نوشابه',
    'آب معدنی': 'آب معدنی'
};

// کلمات پرکننده که در سفارش صوتی زیاد می‌آیند
const FILLER_WORDS = [
    'لطفا', 'لطفاً', 'برام', 'برای من', 'میخوام', 'می خواهم', 'بگیر', 'بفرست',
    'اضافه کن', 'بذار', 'بگذار', 'تا', 'عدد', 'دانه', 'قلم', 'کیلو', 'کیلوگرم',
    'بسته', 'گرم', 'لیتر', 'قوطی', 'شیشه'
];

// یکسان‌سازی حروف فارسی، نیم‌فاصله و علائم
const cleanPersianText = (text = '') =>
    persianToEnglishDigits(String(text))
        .replace(/ي/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/\u200c/g, ' ')
        .replace(/[.!?؟،,;؛:()«»"']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();

// اعمال مترادف‌ها با تطبیق کلمه‌ای امن‌تر
const applySynonyms = (text = '') => {
    let result = ` ${text} `;
    const entries = Object.entries(SYNONYMS).sort((a, b) => b[0].length - a[0].length);
    for (const [alias, canonical] of entries) {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        result = result.replace(new RegExp(`(?<=\\s)${escaped}(?=\\s)`, 'g'), canonical);
    }
    return result.replace(/\s+/g, ' ').trim();
};

// استخراج تعداد و واحد (در صورت وجود)
const extractQuantity = (segment = '') => {
    // حالت خاص مثل «یک و نیم» یا «۲ و نیم»
    const mixedMatch = segment.match(/(?:^|\s)(\d+(?:\.\d+)?|یک|دو|سه|چهار|پنج)\s+و\s+نیم(?=\s|$)/);
    if (mixedMatch) {
        const base = WORD_NUMBERS[mixedMatch[1]] ?? parseFloat(mixedMatch[1]);
        return base + 0.5;
    }

    const decimalMatch = segment.match(/(?:^|\s)(\d+(?:\.\d+)?)(?=\s|$)/);
    if (decimalMatch) {
        return parseFloat(decimalMatch[1]);
    }

    const sortedWords = Object.entries(WORD_NUMBERS).sort((a, b) => b[0].length - a[0].length);
    for (const [word, num] of sortedWords) {
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`(?:^|\\s)${escaped}(?=\\s|$)`).test(segment)) {
            return num;
        }
    }

    return 1;
};

// تقسیم متن با جداکننده‌های واقعی (نه داخل کلمات)
const splitSegments = (text = '') =>
    persianToEnglishDigits(String(text))
        .replace(/ي/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/\u200c/g, ' ')
        .replace(/[.!?؟،,;؛]/g, ' | ')
        .replace(/\s+و\s+/g, ' | ')
        .split('|')
        .map((s) => applySynonyms(cleanPersianText(s)))
        .filter((s) => s.length > 0);

// حذف کلمات پرکننده برای مقایسه نام محصول
const stripFillers = (text = '') => {
    let out = ` ${text} `;
    for (const word of FILLER_WORDS) {
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(`(?<=\\s)${escaped}(?=\\s)`, 'g'), ' ');
    }
    return out.replace(/\s+/g, ' ').trim();
};

// امتیازدهی تطبیق محصول با بخش متن
const scoreProductMatch = (segmentCore, productNorm) => {
    if (!segmentCore || !productNorm) return 0;

    if (segmentCore === productNorm) return 300 + productNorm.length;
    if (segmentCore.includes(productNorm)) return 200 + productNorm.length;
    if (productNorm.includes(segmentCore) && segmentCore.length >= 3) {
        return 120 + segmentCore.length;
    }

    const segTokens = segmentCore.split(' ').filter((t) => t.length >= 2);
    const prodTokens = productNorm.split(' ').filter((t) => t.length >= 2);
    if (segTokens.length === 0 || prodTokens.length === 0) return 0;

    let score = 0;
    for (const st of segTokens) {
        if (prodTokens.includes(st)) {
            score += 40 + st.length;
        } else if (prodTokens.some((pt) => pt.startsWith(st) || st.startsWith(pt))) {
            score += 20;
        }
    }
    return score;
};

// تشخیص محصولات از متن: /api/voice/parse
export const parseVoiceOrder = async (req, res) => {
    try {
        const { text } = req.body || {};
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return res.status(400).json({ success: false, message: 'متنی دریافت نشد' });
        }

        const products = await Product.find({ inStock: true }).lean();
        if (!products.length) {
            return res.json({ success: false, message: 'هیچ محصولی در فروشگاه موجود نیست' });
        }

        const preparedProducts = products.map((p) => ({
            raw: p,
            normName: applySynonyms(cleanPersianText(p.name || '')),
            normCategory: applySynonyms(cleanPersianText(p.category || ''))
        }));

        const segments = splitSegments(text);
        const matchedMap = new Map();
        const unmatchedSegments = [];

        for (const segment of segments) {
            const quantity = extractQuantity(segment);
            const segmentCore = stripFillers(segment);

            let bestEntry = null;
            let bestScore = 0;

            for (const item of preparedProducts) {
                let score = scoreProductMatch(segmentCore, item.normName);
                // کمی امتیاز جزئی اگر نام دسته هم در جمله آمده باشد
                if (score > 0 && item.normCategory && segmentCore.includes(item.normCategory)) {
                    score += 15;
                }
                if (score > bestScore) {
                    bestScore = score;
                    bestEntry = item;
                }
            }

            // آستانه حداقل برای جلوگیری از تطبیق‌های تصادفی
            if (bestEntry && bestScore >= 25) {
                const product = bestEntry.raw;
                const key = String(product._id);
                const prev = matchedMap.get(key);

                if (prev) {
                    prev.quantity += quantity;
                } else {
                    matchedMap.set(key, {
                        productId: key,
                        name: product.name,
                        quantity,
                        offerPrice: product.offerPrice,
                        image: product.images?.[0] || null
                    });
                }
            } else if (segmentCore.length > 0) {
                unmatchedSegments.push(segment);
            }
        }

        const matchedItems = Array.from(matchedMap.values());

        return res.json({
            success: true,
            originalText: text,
            matchedItems,
            unmatchedSegments,
            message: matchedItems.length > 0
                ? `${matchedItems.length} محصول شناسایی شد`
                : 'هیچ محصولی شناسایی نشد. لطفاً نام محصول را واضح‌تر بگویید.'
        });
    } catch (error) {
        console.error('خطا در پردازش صدا:', error.message);
        return res.status(500).json({ success: false, message: 'خطا در پردازش درخواست صوتی' });
    }
};
