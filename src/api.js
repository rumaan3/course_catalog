// api.js
// Responsible for fetching the courses JSON and providing a cached copy.
// The rawUrl should point to the raw GitHub URL for your data/courses.json file.

const cache = { courses: null };

/**
 * Fetch courses JSON from the given raw URL.
 * Uses simple in-memory caching to avoid repeated network calls.
 * @param {string} rawUrl - raw GitHub URL to data/courses.json
 */
export async function fetchCourses(rawUrl) {
  if (cache.courses) return cache.courses;

  const res = await fetch(rawUrl, { cache: 'no-store' });
  if (!res.ok) {
    const text = await res.text().catch(()=>'' );
    throw new Error(`Fetch failed (${res.status}): ${text}`);
  }
  const data = await res.json();
  cache.courses = data;
  return data;
}
