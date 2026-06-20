import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing data
  await prisma.setting.deleteMany({});
  await prisma.blogPost.deleteMany({});
  await prisma.coupon.deleteMany({});
  await prisma.inventoryAllocation.deleteMany({});
  await prisma.warehouse.deleteMany({});
  await prisma.shipment.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.productImage.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.address.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Warehouses
  const centralWarehouse = await prisma.warehouse.create({
    data: {
      name: 'Central Luxury Distribution Center',
      location: 'New York, NY',
      capacity: 10000,
    },
  });

  // 3. Create Settings
  await prisma.setting.createMany({
    data: [
      { key: 'store_name', value: 'AURA' },
      { key: 'contact_email', value: 'contact@aura.com' },
      { key: 'contact_phone', value: '+1 (800) 555-AURA' },
      { key: 'shipping_flat_rate', value: '15' },
      { key: 'tax_percentage', value: '8.25' },
    ],
  });

  // 4. Create Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: 'AURA10',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minOrderValue: 200,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        isActive: true,
      },
      {
        code: 'GOLDEN200',
        discountType: 'FIXED',
        discountValue: 200,
        minOrderValue: 1500,
        expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
        isActive: true,
      },
    ],
  });

  // 5. Create Users (Admin & Customer)
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@aura.com',
      passwordHash: hashedAdminPassword,
      role: Role.ADMIN,
      isVerified: true,
      referralCode: 'AURA-ADM-001',
      profile: {
        create: {
          firstName: 'Aura',
          lastName: 'Director',
          phone: '+1 (800) 555-0199',
        },
      },
    },
  });

  const hashedUserPassword = await bcrypt.hash('user123', 10);
  const regularUser = await prisma.user.create({
    data: {
      email: 'customer@aura.com',
      passwordHash: hashedUserPassword,
      role: Role.USER,
      isVerified: true,
      walletBalance: 250.00,
      rewardPoints: 120,
      referralCode: 'AURA-CUST-88',
      profile: {
        create: {
          firstName: 'Helena',
          lastName: 'Vanderbilt',
          phone: '+1 (212) 555-4321',
        },
      },
    },
  });

  // Create default address for customer
  const customerAddress = await prisma.address.create({
    data: {
      userId: regularUser.id,
      type: 'SHIPPING',
      name: 'Primary Residence',
      firstName: 'Helena',
      lastName: 'Vanderbilt',
      street: '740 Park Avenue, Apt 12B',
      city: 'New York',
      state: 'NY',
      postalCode: '10021',
      country: 'United States',
      phone: '+1 (212) 555-4321',
      isDefault: true,
    },
  });

  // 6. Create Categories
  const jewelry = await prisma.category.create({
    data: {
      name: 'Fine Jewelry',
      slug: 'jewelry',
      description: 'Handcrafted engagement rings, necklaces, and premium diamond pieces.',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80',
    },
  });

  const dresses = await prisma.category.create({
    data: {
      name: 'Designer Dresses',
      slug: 'dresses',
      description: 'Elegant evening gowns, cocktail dresses, and premium velvet kaftans.',
      image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80',
    },
  });

  const accessories = await prisma.category.create({
    data: {
      name: 'Fashion Accessories',
      slug: 'accessories',
      description: 'Matte gold bags, shawls, and premium belts for structural luxury.',
      image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80',
    },
  });

  // 7. Create Products & Variants & Images & Inventory Allocation

  // Product 1: Royal Diamond Emerald Ring
  const emeraldRing = await prisma.product.create({
    data: {
      name: 'Royal Diamond Emerald Ring',
      slug: 'royal-diamond-emerald-ring',
      description: 'An exquisite band of 18k solid gold featuring a centered 2.5-carat Zambian emerald, surrounded by micro-pave brilliant cut diamonds.',
      price: 2499.00,
      sku: 'JW-R-EME-001',
      categoryId: jewelry.id,
      isFeatured: true,
      rating: 4.9,
      ratingCount: 18,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
          { url: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&auto=format&fit=crop&q=80', isPrimary: false, sortOrder: 2 },
        ],
      },
      variants: {
        create: [
          { name: 'Ring Size 6', sku: 'JW-R-EME-001-S6', inventoryCount: 5, size: '6' },
          { name: 'Ring Size 7', sku: 'JW-R-EME-001-S7', inventoryCount: 8, size: '7' },
          { name: 'Ring Size 8', sku: 'JW-R-EME-001-S8', inventoryCount: 4, size: '8' },
        ],
      },
    },
  });

  // Product 2: Antique Gold Filigree Necklace
  const filigreeNecklace = await prisma.product.create({
    data: {
      name: 'Antique Gold Filigree Necklace',
      slug: 'antique-gold-filigree-necklace',
      description: 'Handcrafted lace-like gold mesh necklace with drop-down baroque pearls, representing classic vintage royal design.',
      price: 4200.00,
      sku: 'JW-N-FIL-002',
      categoryId: jewelry.id,
      isFeatured: true,
      rating: 4.8,
      ratingCount: 12,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Standard length 18"', sku: 'JW-N-FIL-002-ST', inventoryCount: 3, size: '18 Inch' },
        ],
      },
    },
  });

  // Product 3: Crimson Ruby Chandelier Earrings
  const rubyEarrings = await prisma.product.create({
    data: {
      name: 'Crimson Ruby Chandelier Earrings',
      slug: 'crimson-ruby-chandelier-earrings',
      description: 'Cascading droplets of natural blood-red rubies set in custom filigreed rose gold settings. Made to frame the face with luxury accents.',
      price: 1850.00,
      sku: 'JW-E-RUB-003',
      categoryId: jewelry.id,
      isFeatured: false,
      rating: 4.7,
      ratingCount: 6,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Default Ruby Earring Pair', sku: 'JW-E-RUB-003-DEF', inventoryCount: 7 },
        ],
      },
    },
  });

  // Product 4: Palace Silk Maroon Evening Gown
  const silkGown = await prisma.product.create({
    data: {
      name: 'Palace Silk Maroon Evening Gown',
      slug: 'palace-silk-maroon-evening-gown',
      description: 'A structural, heavy mulberry silk evening gown in deep Royal Crimson Maroon. Features a structured waistline, off-shoulder neckline, and a sweeping train.',
      price: 890.00,
      sku: 'DR-G-SLK-001',
      categoryId: dresses.id,
      isFeatured: true,
      rating: 5.0,
      ratingCount: 22,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Maroon Gown Size S', sku: 'DR-G-SLK-001-S', inventoryCount: 10, size: 'S', color: 'Maroon' },
          { name: 'Maroon Gown Size M', sku: 'DR-G-SLK-001-M', inventoryCount: 15, size: 'M', color: 'Maroon' },
          { name: 'Maroon Gown Size L', sku: 'DR-G-SLK-001-L', inventoryCount: 8, size: 'L', color: 'Maroon' },
        ],
      },
    },
  });

  // Product 5: Heritage Ivory Lace Cocktail Dress
  const laceDress = await prisma.product.create({
    data: {
      name: 'Heritage Ivory Lace Cocktail Dress',
      slug: 'heritage-ivory-lace-cocktail-dress',
      description: 'Chantilly lace overlaying structured crepe lining in Heritage Ivory. Designed with high neckline and elegant long sleeves.',
      price: 650.00,
      sku: 'DR-D-LAC-002',
      categoryId: dresses.id,
      isFeatured: false,
      rating: 4.6,
      ratingCount: 15,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Ivory Lace Size S', sku: 'DR-D-LAC-002-S', inventoryCount: 6, size: 'S', color: 'Ivory' },
          { name: 'Ivory Lace Size M', sku: 'DR-D-LAC-002-M', inventoryCount: 12, size: 'M', color: 'Ivory' },
          { name: 'Ivory Lace Size L', sku: 'DR-D-LAC-002-L', inventoryCount: 5, size: 'L', color: 'Ivory' },
        ],
      },
    },
  });

  // Product 6: Emerald Velvet Premium Kaftan
  const velvetKaftan = await prisma.product.create({
    data: {
      name: 'Emerald Velvet Premium Kaftan',
      slug: 'emerald-velvet-premium-kaftan',
      description: 'A luxurious flowing kaftan made of heavyweight silk velvet in Deep Palace Emerald, adorned with antique matte gold embroidery on cuffs and neckline.',
      price: 720.00,
      sku: 'DR-K-VEL-003',
      categoryId: dresses.id,
      isFeatured: true,
      rating: 4.9,
      ratingCount: 31,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Emerald Kaftan Size S', sku: 'DR-K-VEL-003-S', inventoryCount: 5, size: 'S', color: 'Emerald' },
          { name: 'Emerald Kaftan Size M', sku: 'DR-K-VEL-003-M', inventoryCount: 10, size: 'M', color: 'Emerald' },
          { name: 'Emerald Kaftan Size L', sku: 'DR-K-VEL-003-L', inventoryCount: 6, size: 'L', color: 'Emerald' },
        ],
      },
    },
  });

  // Product 7: Antique Matte Gold Clasp Bag
  const goldBag = await prisma.product.create({
    data: {
      name: 'Antique Matte Gold Clasp Bag',
      slug: 'antique-matte-gold-clasp-bag',
      description: 'A structured brass clutch with a brushed Antique Matte Gold finish and a delicate chain strap. Lined with smooth silk.',
      price: 340.00,
      sku: 'AC-B-GLD-001',
      categoryId: accessories.id,
      isFeatured: true,
      rating: 4.5,
      ratingCount: 9,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Standard Clutch Size', sku: 'AC-B-GLD-001-ST', inventoryCount: 20, size: 'O/S' },
        ],
      },
    },
  });

  // Product 8: Silk Brocade Pattern Shawl
  const shawl = await prisma.product.create({
    data: {
      name: 'Silk Brocade Pattern Shawl',
      slug: 'silk-brocade-pattern-shawl',
      description: 'Woven with gold threads in standard floral brocade layout, this fine silk shawl provides unmatched layering options.',
      price: 180.00,
      sku: 'AC-S-SHA-002',
      categoryId: accessories.id,
      isFeatured: false,
      rating: 4.8,
      ratingCount: 14,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Standard Shawl Size', sku: 'AC-S-SHA-002-ST', inventoryCount: 15, size: 'O/S' },
        ],
      },
    },
  });

  // Product 9: Royal Maroon Velvet Waist Belt
  const waistBelt = await prisma.product.create({
    data: {
      name: 'Royal Maroon Velvet Waist Belt',
      slug: 'royal-maroon-velvet-waist-belt',
      description: 'A structural belt lined with Crimson Maroon velvet, completed with a beautiful custom filigreed Antique Gold buckle.',
      price: 120.00,
      sku: 'AC-W-BEL-003',
      categoryId: accessories.id,
      isFeatured: false,
      rating: 4.4,
      ratingCount: 7,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1624222247344-550fb8ec5519?w=800&auto=format&fit=crop&q=80', isPrimary: true, sortOrder: 1 },
        ],
      },
      variants: {
        create: [
          { name: 'Waist Belt S', sku: 'AC-W-BEL-003-S', inventoryCount: 8, size: 'S', color: 'Maroon' },
          { name: 'Waist Belt M', sku: 'AC-W-BEL-003-M', inventoryCount: 12, size: 'M', color: 'Maroon' },
          { name: 'Waist Belt L', sku: 'AC-W-BEL-003-L', inventoryCount: 10, size: 'L', color: 'Maroon' },
        ],
      },
    },
  });

  // 8. Allocate Inventory
  const ringVariants = await prisma.productVariant.findMany({ where: { productId: emeraldRing.id } });
  for (const variant of ringVariants) {
    await prisma.inventoryAllocation.create({
      data: {
        productId: emeraldRing.id,
        variantId: variant.id,
        warehouseId: centralWarehouse.id,
        quantity: variant.inventoryCount,
        status: 'ALLOCATED',
      },
    });
  }

  // 9. Seeding Reviews
  await prisma.review.createMany({
    data: [
      {
        productId: emeraldRing.id,
        userId: regularUser.id,
        rating: 5,
        comment: 'This ring is breathtaking. The emerald is incredibly vibrant and catches light beautifully. A true work of art!',
        verifiedPurchase: true,
        isModerated: true,
        helpfulVotes: 5,
      },
      {
        productId: silkGown.id,
        userId: regularUser.id,
        rating: 5,
        comment: 'Absolutely stunning. The silk has an incredible weight to it and drapes like a dream. Highly recommend for any formal affair.',
        verifiedPurchase: true,
        isModerated: true,
        helpfulVotes: 12,
      },
    ],
  });

  // 10. Seeding Blog Posts
  await prisma.blogPost.createMany({
    data: [
      {
        title: 'The Art of Layering Fine Jewelry',
        slug: 'the-art-of-layering-fine-jewelry',
        content: 'Layering necklaces and styling rings has become an essential form of personal expression. In this comprehensive guide, we explain how to blend contemporary diamonds with vintage baroque pieces. Discover rules of length, stone weights, and matching metal highlights like Antique Gold with Royal Silver.',
        image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80',
        tags: 'Jewelry, Styling, Luxury',
        isPublished: true,
      },
      {
        title: 'Choosing Gowns for Galas: A Velvet & Silk Story',
        slug: 'choosing-gowns-for-galas-a-velvet-and-silk-story',
        content: 'When attending prestigious gala events, the texture of your attire speaks before you do. We explore the structural majesty of heavy mulberry silk evening gowns in maroon and compare them with the fluid, shimmering presence of deep velvet emerald kaftans. Learn when to opt for clean silhouettes versus ornate gold embroidery.',
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80',
        tags: 'Fashion, Gowns, Evening Wear',
        isPublished: true,
      },
    ],
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
