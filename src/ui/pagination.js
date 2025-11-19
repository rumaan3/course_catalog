// src/ui/pagination.js
// Renders pagination controls into the #pagination element.

const paginationEl = document.getElementById('pagination');

/**
 * Render pagination controls and attach click callbacks.
 * @param {Object} info - { current, pages }
 * @param {function} onChange - callback(page)
 */
export function renderPagination(info, onChange) {
  paginationEl.innerHTML = '';

  const { current, pages } = info;
  if (pages <= 1) return;

  // prev
  const prev = btn('Prev', current > 1, () => onChange(current - 1));
  paginationEl.appendChild(prev);

  // page numbers (show up to 7 buttons with ellipses)
  const visible = pageWindow(current, pages, 7);
  visible.forEach(p => {
    if (p === '...') {
      const span = document.createElement('span');
      span.textContent = '...';
      span.className = 'meta';
      paginationEl.appendChild(span);
    } else {
      const b = btn(String(p), p !== current, () => onChange(p));
      if (p === current) b.setAttribute('aria-current','page');
      paginationEl.appendChild(b);
    }
  });

  // next
  const next = btn('Next', current < pages, () => onChange(current + 1));
  paginationEl.appendChild(next);
}

function btn(text, enabled=true, onClick=()=>{}) {
  const b = document.createElement('button');
  b.className = 'btn btn-ghost';
  b.textContent = text;
  if (!enabled) {
    b.disabled = true;
  } else {
    b.addEventListener('click', onClick);
  }
  return b;
}

/**
 * Provide a small window of page numbers (with ellipses)
 */
function pageWindow(current, pages, maxButtons=7) {
  const out = [];
  if (pages <= maxButtons) {
    for (let i=1;i<=pages;i++) out.push(i);
    return out;
  }
  const left = Math.max(1, current - 2);
  const right = Math.min(pages, current + 2);

  if (left > 1) {
    out.push(1);
    if (left > 2) out.push('...');
  }

  for (let i=left;i<=right;i++) out.push(i);

  if (right < pages) {
    if (right < pages - 1) out.push('...');
    out.push(pages);
  }
  return out;
}
