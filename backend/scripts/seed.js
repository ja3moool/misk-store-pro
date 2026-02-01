require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Product, Category, Admin, BlogPost, Setting } = require('../models');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/miskstore');
    console.log('Database connected');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Seed Categories
const seedCategories = async () => {
  const categories = [
    { name: 'عناية بالبشرة', description: 'منتجات العناية بالبشرة الطبيعية', order: 1 },
    { name: 'عناية بالشعر', description: 'منتجات العناية بالشعر', order: 2 },
    { name: 'قهوة عربية', description: 'قهوة عربية فاخرة', order: 3 },
    { name: 'زيوت طبيعية', description: 'زيوت طبيعية نقية', order: 4 },
    { name: 'صابون طبيعي', description: 'صابون يدوي طبيعي', order: 5 }
  ];

  await Category.deleteMany();
  const createdCategories = await Category.insertMany(categories);
  console.log(`${createdCategories.length} categories created`);
  return createdCategories;
};

// Seed Products
const seedProducts = async (categories) => {
  const skinCareCategory = categories.find(c => c.name === 'عناية بالبشرة');
  const hairCareCategory = categories.find(c => c.name === 'عناية بالشعر');
  const coffeeCategory = categories.find(c => c.name === 'قهوة عربية');
  const oilsCategory = categories.find(c => c.name === 'زيوت طبيعية');

  const products = [
    {
      name: 'كريم مرطب Nouve Life',
      description: 'كريم مرطب غني للبشرة يحتوي على حمض الهيالورونيك وفيتامين E. يوفر ترطيباً عميقاً يدوم طوال اليوم ويحافظ على نضارة البشرة.',
      price: 35000,
      comparePrice: 45000,
      category: skinCareCategory._id,
      brand: 'Nouve Life',
      images: [
        { url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600', isMain: true }
      ],
      stock: 50,
      featured: true,
      tags: ['مرطب', 'بشرة', 'عناية'],
      attributes: [
        { name: 'الحجم', value: '50ml' },
        { name: 'نوع البشرة', value: 'جميع أنواع البشرة' }
      ]
    },
    {
      name: 'سيروم فيتامين C Nouve Life',
      description: 'سيروم مركز بفيتامين C يفتح البشرة ويوحد لونها. يحتوي على مضادات أكسدة قوية تحمي البشرة من التلف.',
      price: 42000,
      category: skinCareCategory._id,
      brand: 'Nouve Life',
      images: [
        { url: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=600', isMain: true }
      ],
      stock: 35,
      featured: true,
      tags: ['سيروم', 'فيتامين C', 'تفتيح'],
      attributes: [
        { name: 'الحجم', value: '30ml' },
        { name: 'التركيز', value: '20%' }
      ]
    },
    {
      name: 'شامبو طبيعي Nouve Life',
      description: 'شامبو خالٍ من السلفات يحتوي على زيوت طبيعية تنظف الشعر بلطف وتحافظ على زيوته الطبيعية.',
      price: 28000,
      category: hairCareCategory._id,
      brand: 'Nouve Life',
      images: [
        { url: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600', isMain: true }
      ],
      stock: 40,
      featured: false,
      tags: ['شامبو', 'شعر', 'طبيعي'],
      attributes: [
        { name: 'الحجم', value: '300ml' },
        { name: 'نوع الشعر', value: 'جميع أنواع الشعر' }
      ]
    },
    {
      name: 'ماسك للشعر Nouve Life',
      description: 'ماسك مغذٍ للشعر يحتوي على زيت الأرغان والكيراتين. يعالج التلف ويعيد اللمعان للشعر الجاف.',
      price: 32000,
      category: hairCareCategory._id,
      brand: 'Nouve Life',
      images: [
        { url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600', isMain: true }
      ],
      stock: 30,
      featured: true,
      tags: ['ماسك', 'شعر', 'أرغان'],
      attributes: [
        { name: 'الحجم', value: '200ml' },
        { name: 'الاستخدام', value: 'مرتين أسبوعياً' }
      ]
    },
    {
      name: 'قهوة عربية فاخرة KABOORA',
      description: 'قهوة عربية فاخرة محمصة بعناية. نكهة غنية ورائحة مميزة تجمع بين الأصالة والجودة.',
      price: 45000,
      comparePrice: 55000,
      category: coffeeCategory._id,
      brand: 'KABOORA',
      images: [
        { url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600', isMain: true }
      ],
      stock: 100,
      featured: true,
      tags: ['قهوة', 'عربية', 'فاخرة'],
      attributes: [
        { name: 'الوزن', value: '500g' },
        { name: 'التحميص', value: 'متوسط' }
      ]
    },
    {
      name: 'قهوة بالهيل KABOORA',
      description: 'قهوة عربية ممزوجة بهيل عالي الجودة. مذاق أصيل يناسب جميع الأذواق.',
      price: 38000,
      category: coffeeCategory._id,
      brand: 'KABOORA',
      images: [
        { url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600', isMain: true }
      ],
      stock: 80,
      featured: false,
      tags: ['قهوة', 'هيل', 'عربية'],
      attributes: [
        { name: 'الوزن', value: '500g' },
        { name: 'نسبة الهيل', value: '10%' }
      ]
    },
    {
      name: 'زيت أرغان نقي Nouve Life',
      description: 'زيت أرغان مغربي نقي 100%. ممتاز للبشرة والشعر، غني بفيتامين E ومضادات الأكسدة.',
      price: 55000,
      category: oilsCategory._id,
      brand: 'Nouve Life',
      images: [
        { url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600', isMain: true }
      ],
      stock: 25,
      featured: true,
      tags: ['زيت أرغان', 'مغربي', 'طبيعي'],
      attributes: [
        { name: 'الحجم', value: '100ml' },
        { name: 'النقاء', value: '100%' }
      ]
    },
    {
      name: 'زيت جوز الهند العضوي Nouve Life',
      description: 'زيت جوز الهند البكر العضوي. مثالي للطهي والعناية بالبشرة والشعر.',
      price: 25000,
      category: oilsCategory._id,
      brand: 'Nouve Life',
      images: [
        { url: 'https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?w=600', isMain: true }
      ],
      stock: 45,
      featured: false,
      tags: ['زيت جوز الهند', 'عضوي', 'بكر'],
      attributes: [
        { name: 'الحجم', value: '250ml' },
        { name: 'الاستخدام', value: 'متعدد الاستخدامات' }
      ]
    }
  ];

  await Product.deleteMany();
  const createdProducts = await Product.insertMany(products);
  console.log(`${createdProducts.length} products created`);
  return createdProducts;
};

// Seed Admin
const seedAdmin = async () => {
  await Admin.deleteMany();
  
  const admin = await Admin.create({
    username: 'admin',
    password: 'admin123',
    name: 'المشرف',
    role: 'admin',
    permissions: ['products', 'orders', 'blog', 'settings', 'users', 'analytics']
  });

  console.log('Admin created:', admin.username);
  return admin;
};

// Seed Blog Posts
const seedBlogPosts = async () => {
  const posts = [
    {
      title: '5 نصائح للعناية بالبشرة في فصل الشتاء',
      excerpt: 'تعرفي على أفضل الطرق للحفاظ على بشرتك نضرة ورطبة خلال فصل الشتاء البارد.',
      content: `فصل الشتاء يمكن أن يكون قاسياً على البشرة، مع الهواء الجاف والبرد القارص. إليك 5 نصائح أساسية:

1. الترطيب المنتظم: استخدمي مرطباً غنياً مرتين يومياً.

2. شرب الماء: حافظي على ترطيب جسمك من الداخل.

3. تجنبي الماء الساخن: استخدمي ماء فاتر عند الاستحمام.

4. وقاية من الشمس: استمراري في استخدام واقي الشمس.

5. تقشير لطيف: قشري بشرتك مرة أسبوعياً لإزالة الخلايا الميتة.`,
      category: 'نصائح',
      author: 'فريق مسك',
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800',
      published: true,
      publishedAt: new Date()
    },
    {
      title: 'فوائد القهوة العربية الصحية',
      excerpt: 'اكتشف الفوائد الصحية المذهلة للقهوة العربية الأصيلة.',
      content: `القهوة العربية ليست مجرد مشروب لذيذ، بل تحمل العديد من الفوائد الصحية:

1. غنية بمضادات الأكسدة: تحمي الجسم من الجذور الحرة.

2. تحسين التركيز: الكافيين يساعد على اليقظة الذهنية.

3. دعم صحة القلب: الاستهلاك المعتدل مفيد للقلب.

4. تقليل خطر السكري: الدراسات تظهر فوائد وقائية.

5. تحسين المزاج: القهوة تساعد على الشعور بالسعادة.`,
      category: 'قهوة',
      author: 'فريق مسك',
      image: 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?w=800',
      published: true,
      publishedAt: new Date()
    },
    {
      title: 'دليل اختيار المنتجات المناسبة لنوع بشرتك',
      excerpt: 'تعرفي على نوع بشرتك واختيار المنتجات المناسبة لها.',
      content: `اختيار المنتجات المناسبة لنوع بشرتك أمر أساسي للحصول على أفضل النتائج:

البشرة الدهنية:
- منتجات خالية من الزيوت
- حمض الساليسيليك
- الجل بدلاً من الكريم

البشرة الجافة:
- منتجات غنية ومرطبة
- حمض الهيالورونيك
- زيوت طبيعية

البشرة المختلطة:
- منتجات متوازنة
- ترطيب مناطق مختلفة
- تجنب المنتجات القاسية

البشرة الحساسة:
- منتجات خالية من العطور
- مكونات طبيعية
- اختبار قبل الاستخدام`,
      category: 'عناية',
      author: 'فريق مسك',
      image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800',
      published: true,
      publishedAt: new Date()
    }
  ];

  await BlogPost.deleteMany();
  const createdPosts = await BlogPost.insertMany(posts);
  console.log(`${createdPosts.length} blog posts created`);
  return createdPosts;
};

// Seed Settings
const seedSettings = async () => {
  const settings = [
    { key: 'storeName', value: 'Misk Store', group: 'general' },
    { key: 'storePhone', value: '0770 123 4567', group: 'store' },
    { key: 'storeEmail', value: 'info@miskstore.com', group: 'store' },
    { key: 'workHours', value: '9 صباحاً - 9 مساءً', group: 'store' },
    { key: 'deliveryFee', value: 5000, group: 'shipping' },
    { key: 'freeDeliveryThreshold', value: 100000, group: 'shipping' },
    { key: 'instagramUrl', value: 'https://www.instagram.com/_9lolo9/', group: 'social' },
    { key: 'happyCustomers', value: 5000, group: 'general' },
    { key: 'customerRating', value: 4.8, group: 'general' }
  ];

  await Setting.deleteMany();
  const createdSettings = await Setting.insertMany(settings);
  console.log(`${createdSettings.length} settings created`);
  return createdSettings;
};

// Run seed
const runSeed = async () => {
  try {
    await connectDB();
    
    console.log('Starting seed...\n');
    
    const categories = await seedCategories();
    await seedProducts(categories);
    await seedAdmin();
    await seedBlogPosts();
    await seedSettings();
    
    console.log('\n✅ Seed completed successfully!');
    console.log('\nAdmin credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

runSeed();
