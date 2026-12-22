import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';

const MONGODB_URI = process.env.MONGODB_URI;

// نام فایل تصاویر (بدون مسیر) — در فرانت به assets نگاشت می‌شوند
const products = [
  {
    name: "شیر",
    category: "Dairy",
    price: 35000,
    offerPrice: 32000,
    images: ["amul_milk_image.png"],
    description: [
      "شیر تازه و خالص",
      "سرشار از کلسیم",
      "مناسب برای صبحانه و چای",
    ],
    quantity: 50,
    inStock: true,
  },
  {
    name: "پنیر",
    category: "Dairy",
    price: 65000,
    offerPrice: 60000,
    images: ["paneer_image.png"],
    description: [
      "پنیر تازه و نرم",
      "سرشار از پروتئین",
      "مناسب برای صبحانه",
    ],
    quantity: 40,
    inStock: true,
  },
  {
    name: "ماست",
    category: "Dairy",
    price: 45000,
    offerPrice: 42000,
    images: ["paneer_image_2.png"],
    description: [
      "ماست تازه و خنک",
      "مناسب برای وعده‌های غذایی",
      "حاوی پروبیوتیک مفید",
    ],
    quantity: 40,
    inStock: true,
  },
  {
    name: "کره",
    category: "Dairy",
    price: 55000,
    offerPrice: 50000,
    images: ["cheese_image.png"],
    description: [
      "کره تازه و خوش‌طعم",
      "مناسب برای صبحانه",
    ],
    quantity: 30,
    inStock: true,
  },
  {
    name: "تخم‌مرغ",
    category: "Dairy",
    price: 90000,
    offerPrice: 85000,
    images: ["eggs_image.png"],
    description: [
      "تخم‌مرغ تازه",
      "سرشار از پروتئین",
      "مناسب برای صبحانه",
    ],
    quantity: 60,
    inStock: true,
  },
  {
    name: "نان سنگک",
    category: "Bakery",
    price: 15000,
    offerPrice: 12000,
    images: ["brown_bread_image.png"],
    description: [
      "نان سنگک تازه",
      "مناسب برای وعده‌های روزانه",
    ],
    quantity: 100,
    inStock: true,
  },
  {
    name: "نان لواش",
    category: "Bakery",
    price: 10000,
    offerPrice: 8000,
    images: ["whole_wheat_bread_image.png"],
    description: [
      "نان لواش تازه و نرم",
      "مناسب برای صبحانه و ساندویچ",
    ],
    quantity: 100,
    inStock: true,
  },
  {
    name: "نان سبوس‌دار",
    category: "Bakery",
    price: 20000,
    offerPrice: 18000,
    images: ["whole_wheat_bread_image.png"],
    description: [
      "نان سبوس‌دار سالم",
      "مناسب برای گوارش",
    ],
    quantity: 80,
    inStock: true,
  },
  {
    name: "سیب",
    category: "Fruits",
    price: 120000,
    offerPrice: 110000,
    images: ["apple_image.png"],
    description: [
      "سیب تازه و آبدار",
      "غنی از فیبر",
      "مناسب برای میان‌وعده",
    ],
    quantity: 50,
    inStock: true,
  },
  {
    name: "پرتقال",
    category: "Fruits",
    price: 80000,
    offerPrice: 75000,
    images: ["orange_image.png"],
    description: [
      "پرتقال تازه و شیرین",
      "سرشار از ویتامین C",
    ],
    quantity: 50,
    inStock: true,
  },
  {
    name: "موز",
    category: "Fruits",
    price: 50000,
    offerPrice: 45000,
    images: ["banana_image_1.png"],
    description: [
      "موز تازه و رسیده",
      "سرشار از پتاسیم",
    ],
    quantity: 50,
    inStock: true,
  },
  {
    name: "انگور",
    category: "Fruits",
    price: 70000,
    offerPrice: 65000,
    images: ["grapes_image_1.png"],
    description: [
      "انگور تازه و آبدار",
      "مناسب برای میان‌وعده",
    ],
    quantity: 40,
    inStock: true,
  },
  {
    name: "سیب‌زمینی",
    category: "Vegetables",
    price: 25000,
    offerPrice: 20000,
    images: ["potato_image_1.png"],
    description: [
      "سیب‌زمینی تازه",
      "مناسب برای پخت‌وپز",
    ],
    quantity: 80,
    inStock: true,
  },
  {
    name: "گوجه‌فرنگی",
    category: "Vegetables",
    price: 40000,
    offerPrice: 35000,
    images: ["tomato_image.png"],
    description: [
      "گوجه‌فرنگی تازه و رسیده",
      "مناسب برای سالاد و سس",
    ],
    quantity: 70,
    inStock: true,
  },
  {
    name: "هویج",
    category: "Vegetables",
    price: 30000,
    offerPrice: 28000,
    images: ["carrot_image.png"],
    description: [
      "هویج تازه و ترد",
      "مفید برای بینایی",
    ],
    quantity: 60,
    inStock: true,
  },
  {
    name: "اسفناج",
    category: "Vegetables",
    price: 18000,
    offerPrice: 15000,
    images: ["spinach_image_1.png"],
    description: [
      "اسفناج تازه",
      "غنی از آهن",
    ],
    quantity: 40,
    inStock: true,
  },
  {
    name: "پیاز",
    category: "Vegetables",
    price: 22000,
    offerPrice: 19000,
    images: ["onion_image_1.png"],
    description: [
      "پیاز تازه",
      "از ملزومات آشپزخانه",
    ],
    quantity: 70,
    inStock: true,
  },
  {
    name: "برنج",
    category: "Grains",
    price: 550000,
    offerPrice: 520000,
    images: ["basmati_rice_image.png"],
    description: [
      "برنج باسماتی معطر",
      "مناسب برای وعده‌های اصلی",
    ],
    quantity: 30,
    inStock: true,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(`${MONGODB_URI}/greencart`);
    console.log("✅ اتصال به دیتابیس برقرار شد");

    await Product.deleteMany({});
    console.log("🗑️ محصولات قبلی پاک شدند");

    await Product.insertMany(products);
    console.log(`✅ ${products.length} محصول با موفقیت اضافه شد`);

    await mongoose.connection.close();
    console.log("🔒 اتصال بسته شد");
    process.exit(0);
  } catch (error) {
    console.error("❌ خطا در seed:", error.message);
    process.exit(1);
  }
};

seed();