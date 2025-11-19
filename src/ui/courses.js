// src/ui/courses.js
// Renders course cards and exposes helpers to populate course-related selects.

const catalogEl = document.getElementById('catalog');
const statusEl = document.getElementById('status');

/**
 * Convert price string like "$50" -> number 50
 */
function parsePrice(price) {
  return Number(String(price).replace(/[^\d.]/g, '')) || 0;
}

/**
 * Convert duration like "10 hours" -> numeric hours (10)
 */
function parseDuration(duration) {
  const m = String(duration).match(/([\d.]+)/);
  return m ? Number(m[1]) : 0;
}

/**
 * Render course cards for an array of course objects.
 * @param {Array} list
 */
export function renderCourses(list) {
  catalogEl.innerHTML = '';
  if (!list.length) {
    catalogEl.innerHTML = `<div class="status">No courses match the current filters.</div>`;
    return;
  }

  for (const c of list) {
    const card = document.createElement('article');
    card.className = 'card';
    card.setAttribute('tabindex','0');
    card.innerHTML = `
      <div class="row">
        <div>
          <h3 class="title">${escapeHtml(c.title)}</h3>
          <div class="meta">${escapeHtml(c.instructor)} • ${escapeHtml(c.category)}</div>
        </div>
        <div class="meta">${escapeHtml(c.price)}</div>
      </div>

      <div class="row">
        <div class="meta">
          <span class="stars" aria-hidden="true">${starIcons(c.rating)}</span>
          <strong>${c.rating.toFixed(1)}</strong>
        </div>
        <div class="meta">${escapeHtml(c.duration)}</div>
      </div>

      <div class="row" style="margin-top:auto">
        <div class="meta">${Number(c.enrolled).toLocaleString()} enrolled</div>
        <div><button class="btn register-btn" data-id="${escapeHtml(c.courseId)}">Register</button></div>
      </div>
    `;
    catalogEl.appendChild(card);
  }

  // attach register handlers
  catalogEl.querySelectorAll('.register-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      // dispatch a custom event so main logic can open the form
      window.dispatchEvent(new CustomEvent('open-register', { detail: { courseId: id } }));
      // move focus to signup section for accessibility
      document.getElementById('signup').scrollIntoView({ behavior: 'smooth' });
      document.getElementById('selectedCourse').focus();
    });
  });
}

/**
 * Populate <select> elements that list courses (for the signup dropdown).
 * @param {Array} list
 */
export function populateCourseSelect(list) {
  const sel = document.getElementById('selectedCourse');
  sel.innerHTML = `<option value="">Choose a course</option>`;
  list.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.courseId;
    opt.textContent = `${c.title} — ${c.instructor}`;
    sel.appendChild(opt);
  });
}

/**
 * Populate category dropdown from course data.
 * Adds an "All" option.
 */
export function populateCategoryFilter(list) {
  const cat = document.getElementById('categoryFilter');
  const cats = Array.from(new Set(list.map(c => c.category))).sort();
  cat.innerHTML = `<option value="all">All categories</option>`;
  for (const v of cats) {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = v;
    cat.appendChild(o);
  }
}

/* Helpers */

// produce simple star icons (★)
function starIcons(rating) {
  const full = Math.round(Math.max(0, Math.min(5, rating || 0)));
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

// escape HTML text to avoid injection
function escapeHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
