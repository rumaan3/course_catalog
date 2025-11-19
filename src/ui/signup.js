// src/ui/signup.js
// Handles sign-up form behavior: validation, saving (localStorage), feedback and export.

const FORM_KEY = 'course_registrations_v1';
const form = document.getElementById('signupForm');
const submitBtn = document.getElementById('submitBtn');
const statusEl = document.getElementById('formStatus');
const exportBtn = document.getElementById('exportBtn');

// simple validators
function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
function isNumeric(v) {
  return /^[0-9]+$/.test(String(v).trim());
}

/** Load registrations array from localStorage */
export function loadRegistrations() {
  try {
    const raw = localStorage.getItem(FORM_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/** Save a registration */
function saveRegistration(obj) {
  const all = loadRegistrations();
  all.push(obj);
  localStorage.setItem(FORM_KEY, JSON.stringify(all));
}

/** Export registrations as CSV */
export function exportRegistrations() {
  const rows = loadRegistrations();
  if (!rows.length) {
    alert('No registrations to export');
    return;
  }
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => JSON.stringify(r[h] ?? '')).join(','))).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'registrations.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function initSignup(courseList) {
  // populate selectedCourse options using a list
  const sel = document.getElementById('selectedCourse');
  sel.innerHTML = `<option value="">Choose a course</option>`;
  courseList.forEach(c => {
    const o = document.createElement('option');
    o.value = c.courseId;
    o.textContent = `${c.title} — ${c.instructor}`;
    sel.appendChild(o);
  });

  // allow external handlers to pre-select a course (listen for event)
  window.addEventListener('open-register', (e) => {
    const id = e.detail?.courseId;
    if (id) {
      sel.value = id;
      sel.focus();
    }
  });

  // attach submit handler
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    statusEl.textContent = '';
    const data = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      courseId: form.selectedCourse.value,
      agreed: form.agree.checked ? 'yes' : 'no',
      timestamp: new Date().toISOString()
    };

    // client-side validations
    let ok = true;
    // Full name
    if (!data.fullName) {
      document.getElementById('nameHelp').textContent = 'Name is required';
      ok = false;
    } else document.getElementById('nameHelp').textContent = '';

    // Email
    if (!data.email || !validateEmail(data.email)) {
      document.getElementById('emailHelp').textContent = 'Enter a valid email';
      ok = false;
    } else document.getElementById('emailHelp').textContent = '';

    // Phone optional but numeric
    if (data.phone && !isNumeric(data.phone)) {
      document.getElementById('phoneHelp').textContent = 'Phone must be digits only';
      ok = false;
    } else document.getElementById('phoneHelp').textContent = '';

    // Course selected
    if (!data.courseId) {
      document.getElementById('courseHelp').textContent = 'Please choose a course';
      ok = false;
    } else document.getElementById('courseHelp').textContent = '';

    if (!form.agree.checked) {
      document.getElementById('agreeHelp').textContent = 'You must agree to the terms';
      ok = false;
    } else document.getElementById('agreeHelp').textContent = '';

    if (!ok) {
      statusEl.textContent = 'Fix errors and try again.';
      return;
    }

    // disable button to prevent double submit
    submitBtn.disabled = true;
    statusEl.textContent = 'Saving registration...';

    try {
      // Simulate async saving (could be a fetch to an API)
      await new Promise(r => setTimeout(r, 400));
      saveRegistration(data);
      statusEl.textContent = 'Registration saved. Thank you!';
      form.reset();
    } catch (err) {
      statusEl.textContent = 'Failed to save registration.';
      console.error(err);
    } finally {
      submitBtn.disabled = false;
    }
  });

  exportBtn.addEventListener('click', exportRegistrations);
}
