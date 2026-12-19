import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { FoodItem } from '../models/FoodItem.js';
import { Table } from '../models/Table.js';
import { Coupon } from '../models/Coupon.js';
import { CafeSettings } from '../models/CafeSettings.js';

// Single source of truth: reuse exact frontend verified catalog (107 items, Indore details)
import {
  CAFE_SETTINGS,
  CATEGORIES,
  MENU_ITEMS,
  TABLES,
  COUPONS,
} from '../../../client/src/data/cafeData.js';

async function seed() {
  await connectDB();

  // 1. Admin account (idempotent)
  const adminEmail = env.adminSeed.email.toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);
    await User.create({
      name: env.adminSeed.name,
      email: adminEmail,
      phone: env.adminSeed.phone,
      passwordHash,
      role: 'admin',
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // 2. Cafe settings singleton
  await CafeSettings.findOneAndUpdate(
    { key: 'singleton' },
    {
      $set: {
        key: 'singleton',
        name: CAFE_SETTINGS.name,
        suffix: CAFE_SETTINGS.suffix,
        tagline: CAFE_SETTINGS.tagline,
        address: CAFE_SETTINGS.address,
        shortAddress: CAFE_SETTINGS.shortAddress,
        phone: CAFE_SETTINGS.phone,
        email: CAFE_SETTINGS.email,
        hours: CAFE_SETTINGS.hours,
        taxPercent: CAFE_SETTINGS.taxPercent,
        deliveryFee: CAFE_SETTINGS.deliveryFee,
        freeDeliveryAbove: CAFE_SETTINGS.freeDeliveryAbove,
        minOrderAmount: CAFE_SETTINGS.minOrderAmount,
        isPureVeg: CAFE_SETTINGS.isPureVeg,
        lunchSlots: CAFE_SETTINGS.lunchSlots,
        dinnerSlots: CAFE_SETTINGS.dinnerSlots,
      },
    },
    { upsert: true, new: true }
  );
  console.log('Seeded CafeSettings (Vijay Nagar, Indore)');

  // 3. Categories (skip virtual 'bestsellers' chip)
  const realCategories = CATEGORIES.filter((c) => c.id !== 'bestsellers');
  const categoryMap = new Map();
  for (let i = 0; i < realCategories.length; i++) {
    const c = realCategories[i];
    const doc = await Category.findOneAndUpdate(
      { slug: c.id },
      {
        $set: {
          name: c.name,
          slug: c.id,
          shortLabel: c.shortLabel,
          icon: c.icon,
          description: c.description,
          displayOrder: i + 1,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    categoryMap.set(c.id, doc._id);
  }
  console.log(`Seeded ${realCategories.length} categories`);

  // 4. Food Items (all 107 unique Veg & Non-Veg dishes)
  let itemCount = 0;
  for (const item of MENU_ITEMS) {
    const categoryId = categoryMap.get(item.category);
    if (!categoryId) {
      console.warn(`Skipping ${item.name}: unknown category ${item.category}`);
      continue;
    }
    await FoodItem.findOneAndUpdate(
      { slug: item.id },
      {
        $set: {
          name: item.name,
          slug: item.id,
          description: item.description,
          fullDescription: item.fullDescription || item.description,
          category: categoryId,
          categorySlug: item.category,
          price: item.price,
          image: { url: item.image, publicId: '' },
          isVeg: item.isVeg,
          tags: item.tags || [],
          spiceLevel: item.spiceLevel || 0,
          prepTimeMins: item.prepTimeMins || 12,
          isAvailable: item.isAvailable ?? true,
          isBestseller: item.isBestseller ?? false,
          isFeatured: item.isFeatured ?? false,
          avgRating: item.rating ?? 4.8,
          reviewCount: item.reviewCount ?? 0,
          isDeleted: false,
        },
      },
      { upsert: true, new: true }
    );
    itemCount++;
  }
  console.log(`Seeded ${itemCount} menu items`);

  // 5. Dining Tables
  for (const t of TABLES) {
    await Table.findOneAndUpdate(
      { tableNumber: t.tableNumber },
      {
        $set: {
          tableNumber: t.tableNumber,
          name: t.name,
          minCapacity: t.minCapacity,
          maxCapacity: t.maxCapacity,
          zone: t.zone,
          isActive: t.isActive,
        },
      },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${TABLES.length} cafe tables`);

  // 6. Coupons
  for (const c of COUPONS) {
    await Coupon.findOneAndUpdate(
      { code: c.code.toUpperCase() },
      {
        $set: {
          code: c.code.toUpperCase(),
          title: c.title,
          description: c.description,
          discountType: c.discountType,
          discountValue: c.discountValue,
          minOrderAmount: c.minOrderAmount,
          maxDiscountAmount: c.maxDiscountAmount,
          validUntil: new Date(c.validUntil),
          applicableFulfillment: c.applicableFulfillment || 'ALL',
          isActive: c.isActive,
          isPublic: true,
        },
      },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${COUPONS.length} coupons`);

  await disconnectDB();
  console.log('Seed completed cleanly.');
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
