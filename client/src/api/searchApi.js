import { catalogApi } from './index';

/**
 * Queries the backend GET /api/v1/search endpoint via axiosClient.
 * Falls back cleanly to local in-memory search when the backend isn't running yet.
 */
export async function searchMenuCatalog({
  query,
  diet = 'all',
  limit = 8,
  localItems = [],
  localCategories = [],
  signal,
}) {
  const trimmed = (query || '').trim();

  if (import.meta.env.VITE_API_BASE_URL) {
    try {
      const { data } = await catalogApi.search({ q: trimmed, diet, limit }, signal);
      if (data?.success && data?.data) {
        return {
          source: 'api',
          items: data.data.items.map((item) => ({
            ...item,
            id: item.slug || item._id || item.id,
            image: typeof item.image === 'string' ? item.image : item.image?.url || '',
            rating: item.avgRating ?? item.rating ?? 4.8,
            categoryName: item.category?.name || item.categoryName || '',
            category: item.category?.slug || item.categorySlug || item.category,
          })),
          categories: data.data.categories.map((c) => ({
            ...c,
            id: c.slug || c.id,
          })),
          totalItems: data.data.totalItems ?? data.data.items.length,
        };
      }
    } catch {
      // Gracefully fall back to local catalog if backend is offline
    }
  }

  return localSearchFallback({ query: trimmed, diet, limit, localItems, localCategories });
}

function localSearchFallback({ query, diet, limit, localItems, localCategories }) {
  if (!query) {
    const trending = localItems
      .filter((i) => i.isAvailable && i.isBestseller && (diet === 'all' || (diet === 'veg' ? i.isVeg : !i.isVeg)))
      .slice(0, limit);
    return {
      source: 'local',
      items: trending,
      categories: localCategories.filter((c) => c.id !== 'bestsellers').slice(0, 6),
      totalItems: trending.length,
    };
  }

  const q = query.toLowerCase();
  const matched = localItems.filter((item) => {
    if (diet === 'veg' && !item.isVeg) return false;
    if (diet === 'non-veg' && item.isVeg) return false;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.categoryName || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  matched.sort((a, b) => {
    const aScore = a.name.toLowerCase() === q ? 2 : a.name.toLowerCase().startsWith(q) ? 1 : 0;
    const bScore = b.name.toLowerCase() === q ? 2 : b.name.toLowerCase().startsWith(q) ? 1 : 0;
    if (bScore !== aScore) return bScore - aScore;
    if (b.isBestseller !== a.isBestseller) return b.isBestseller ? 1 : -1;
    return (b.rating || 0) - (a.rating || 0);
  });

  const matchedCats = localCategories.filter(
    (c) =>
      c.id !== 'bestsellers' &&
      (c.name.toLowerCase().includes(q) ||
        (c.shortLabel || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q))
  );

  return {
    source: 'local',
    items: matched.slice(0, limit),
    categories: matchedCats.slice(0, 5),
    totalItems: matched.length,
  };
}
