// src/ui/filters.js
// Exposes functions to transform the full dataset (filter, sort, paginate).
// All functions are pure (do not modify the original array).

/**
 * Apply search (title + instructor), category and minRating filters.
 * @param {Array} data - original array
 * @param {Object} opts - { search, category, minRating }
 */
export function applyFilters(data, opts) {
  const s = (opts.search || '').trim().toLowerCase();
  const category = opts.category === 'all' ? null : opts.category;
  const minRating = Number(opts.minRating || 0);

  return data.filter(item => {
    if (category && item.category !== category) return false;
    if (minRating && (Number(item.rating) < minRating)) return false;
    if (s) {
      const hay = `${item.title} ${item.instructor}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    return true;
  });
}

/**
 * Stable sort function for the list.
 * Supports sorting by: title (asc), rating (desc), price (asc), duration (asc), enrolled (desc)
 * @param {Array} arr - array to sort (do not mutate original)
 * @param {string} sortKey - like "title:asc" or "rating:desc"
 */
export function sortList(arr, sortKey) {
  const [field, dir] = (sortKey || 'title:asc').split(':');
  // map each item to [index, item] to enforce stability
  const indexed = arr.map((item, i) => ({ item, i }));

  const comparator = (a, b) => {
    let va = getValue(a.item, field);
    let vb = getValue(b.item, field);

    if (va < vb) return dir === 'asc' ? -1 : 1;
    if (va > vb) return dir === 'asc' ? 1 : -1;
    // tie-breaker: original index
    return a.i - b.i;
  };

  indexed.sort(comparator);
  return indexed.map(x => x.item);
}

function getValue(item, field) {
  if (field === 'title') return String(item.title || '').toLowerCase();
  if (field === 'rating') return Number(item.rating || 0);
  if (field === 'price') return Number(String(item.price||'').replace(/[^\d.]/g,'')||0);
  if (field === 'duration') {
    const m = String(item.duration||'').match(/([\d.]+)/);
    return m ? Number(m[1]) : 0;
  }
  if (field === 'enrolled') return Number(String(item.enrolled||'').replace(/[^\d]/g,'')||0);
  return item[field];
}

/**
 * Paginate the array
 * @param {Array} arr
 * @param {number} page - 1-based
 * @param {number} pageSize
 */
export function paginate(arr, page=1, pageSize=6) {
  const total = arr.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * pageSize;
  const items = arr.slice(start, start + pageSize);
  return { items, total, pages, current };
}
