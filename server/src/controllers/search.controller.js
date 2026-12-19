import { FoodItem } from '../models/FoodItem.js';
import { Category } from '../models/Category.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

// Escapes special regex chars so user search text cannot cause ReDoS or syntax errors
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const searchCatalog = asyncHandler(async (req, res) => {
  const rawQuery = (req.query.q || '').trim();
  const diet = req.query.diet || 'all';
  const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 24);

  if (!rawQuery) {
    // When query is empty, return quick trending bestsellers + active categories
    const [items, categories] = await Promise.all([
      FoodItem.find({ isDeleted: false, isAvailable: true, isBestseller: true })
        .populate('category', 'name slug shortLabel')
        .sort({ avgRating: -1, reviewCount: -1 })
        .limit(limit)
        .lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).limit(6).lean(),
    ]);
    return sendSuccess(res, 200, 'Trending suggestions fetched', {
      query: '',
      items,
      categories,
      totalItems: items.length,
    });
  }

  const safe = escapeRegex(rawQuery);
  const regex = new RegExp(safe, 'i');
  const startsWith = new RegExp(`^${safe}`, 'i');

  const itemFilter = {
    isDeleted: false,
    $or: [
      { name: regex },
      { description: regex },
      { categorySlug: regex },
      { tags: { $elemMatch: { $regex: safe, $options: 'i' } } },
    ],
  };

  if (diet === 'veg') itemFilter.isVeg = true;
  if (diet === 'non-veg') itemFilter.isVeg = false;

  const [rawItems, totalItems, categories] = await Promise.all([
    FoodItem.find(itemFilter)
      .populate('category', 'name slug shortLabel')
      .sort({ isAvailable: -1, isBestseller: -1, avgRating: -1 })
      .limit(limit * 2) // over-fetch slightly for exact/starts-with re-ranking
      .lean(),
    FoodItem.countDocuments(itemFilter),
    Category.find({
      isActive: true,
      $or: [{ name: regex }, { shortLabel: regex }, { description: regex }],
    })
      .sort({ displayOrder: 1 })
      .limit(5)
      .lean(),
  ]);

  // Rank exact / prefix dish name matches highest
  const rankedItems = rawItems
    .sort((a, b) => {
      const aExact = a.name.toLowerCase() === rawQuery.toLowerCase() ? 2 : startsWith.test(a.name) ? 1 : 0;
      const bExact = b.name.toLowerCase() === rawQuery.toLowerCase() ? 2 : startsWith.test(b.name) ? 1 : 0;
      if (bExact !== aExact) return bExact - aExact;
      if (b.isBestseller !== a.isBestseller) return b.isBestseller ? 1 : -1;
      return (b.avgRating || 0) - (a.avgRating || 0);
    })
    .slice(0, limit);

  return sendSuccess(res, 200, 'Search results fetched', {
    query: rawQuery,
    items: rankedItems,
    categories,
    totalItems,
  });
});
