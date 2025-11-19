// main.js
// Entry point: fetch courses, initialize UI, wire event handlers.

import { fetchCourses } from './api.js';
import { renderCourses, populateCourseSelect, populateCategoryFilter } from './ui/courses.js';
import { applyFilters, sortList, paginate } from './ui/filters.js';
import { renderPagination } from './ui/pagination.js';
import { initSignup } from './ui/signup.js';

// ---- CONFIG: set this to your raw GitHub URL for data/courses.json ----
// After you push to GitHub, replace the placeholder with your raw URL:
// e.g. https://raw.githubusercontent.com/<username>/<repo>/main/data/courses.json
const RAW_URL = 'https://raw.githubusercontent.com/<YOUR-USER>/<YOUR-REPO>/main/data/courses.json';

const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
const catEl = document.getElementById('categoryFilter');
const ratingEl = document.getElementById('minRating');
const sortEl = document.getElementById('sortBy');
const sizeEl = document.getElementById('pageSize');
const searchBtn = document.getElementById('searchBtn');
if (searchBtn) {
  searchBtn.addEventListener('click', () => {
    state.search = (searchEl.value || '').trim();
    state.page = 1;
    applyAndRender();
    // For accessibility, move focus back to results
    document.getElementById('catalog')?.focus();
  });
}

let allCourses = [];
let state = {
  search: '',
  category: 'all',
  minRating: 0,
  sortBy: 'title:asc',
  page: 1,
  pageSize: Number(sizeEl.value || 6)
};

// debounce utility
function debounce(fn, wait = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(()=>fn(...args), wait); };
}

// load data and initialize UI
async function init() {
  statusEl.textContent = 'Loading courses...';
  try {
    const data = await fetchCourses(RAW_URL);
    allCourses = data.map(c => ({
      ...c,
      rating: Number(c.rating),
      enrolled: Number(String(c.enrolled).replace(/[^\d]/g,'')),
      priceNum: Number(String(c.price||'').replace(/[^\d.]/g,'')||0),
      durationNum: (String(c.duration||'').match(/([\d.]+)/) || [0,0])[1] ? Number(String(c.duration||'').match(/([\d.]+)/)[1]) : 0
    }));

    // initialize selects and signup
    populateCategoryFilter(allCourses);
    populateCourseSelect(allCourses);
    initSignup(allCourses);

    statusEl.textContent = '';
    applyAndRender();
  } catch (err) {
    statusEl.textContent = `Failed to load courses. ${err.message}`;
    const retry = document.createElement('button');
    retry.textContent = 'Retry';
    retry.className = 'btn';
    retry.addEventListener('click', () => { statusEl.textContent = 'Retrying...'; init(); });
    statusEl.appendChild(document.createTextNode(' '));
    statusEl.appendChild(retry);
  }

  // attach event listeners
  searchEl.addEventListener('input', debounce((e)=> {
    state.search = e.target.value;
    state.page = 1;
    applyAndRender();
  }, 300));

  catEl.addEventListener('change', (e) => { state.category = e.target.value; state.page = 1; applyAndRender(); });
  ratingEl.addEventListener('change', (e) => { state.minRating = e.target.value; state.page = 1; applyAndRender(); });
  sortEl.addEventListener('change', (e) => { state.sortBy = e.target.value; state.page = 1; applyAndRender(); });
  sizeEl.addEventListener('change', (e) => { state.pageSize = Number(e.target.value); state.page = 1; applyAndRender(); });

  // allow external event to open register (from course card)
  window.addEventListener('open-register', (e) => {
    // scroll was handled in card code; optionally preselect course - that is done in signup module
  });
}

// compute the filtered, sorted list and render page
function applyAndRender() {
  const filtered = applyFilters(allCourses, {
    search: state.search,
    category: state.category,
    minRating: state.minRating
  });

  const sorted = sortList(filtered, state.sortBy);
  const { items, total, pages, current } = paginate(sorted, state.page, state.pageSize);

  renderCourses(items);
  renderPagination({ current, pages }, (newPage) => {
    state.page = newPage;
    applyAndRender();
  });

  // update status
  statusEl.textContent = `${total} courses — page ${current} of ${pages}`;
}

// Kick off
init();
