// ===========================
//  search.js — Donor Search
//  Connects to: POST /webhook/search-donor
// ===========================

const SEARCH_URL = 'http://localhost:5678/webhook/search-donor';

async function handleSearch(e) {
  e.preventDefault();

  const blood = document.getElementById('searchBlood').value.trim();
  const city  = document.getElementById('searchCity').value.trim();
  const loc   = document.getElementById('searchLocation').value.trim();

  if (!blood && !city && !loc) {
    toast('Please enter at least Blood Group or City.', 'warning');
    return;
  }

  const btn = document.getElementById('searchBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Searching...';

  showSkeletons();

  try {
    const res = await fetch(SEARCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blood, city, location: loc })
    });

    const data = await res.json();

    // Handle { success, count, donors: [] } shape from Code node
    // or plain array fallback
    let donors;
    if (data && typeof data === 'object' && Array.isArray(data.donors)) {
      donors = data.donors;
    } else if (Array.isArray(data)) {
      donors = data;
    } else {
      donors = [];
    }

    renderResults(donors, blood, city);

  } catch (err) {
    console.error(err);
    document.getElementById('resultsArea').innerHTML = `
      <div class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <h3>Connection Error</h3>
        <p>Could not reach the server. Please ensure n8n is running.</p>
      </div>`;
    toast('Could not connect to server.', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg> Search Donors';
  }
}

function showSkeletons() {
  const area = document.getElementById('resultsArea');
  area.innerHTML = Array(3).fill('').map(() => `
    <div class="donor-card" style="gap:16px">
      <div class="skeleton" style="width:52px;height:52px;border-radius:50%;flex-shrink:0"></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:10px">
        <div class="skeleton" style="height:18px;width:55%"></div>
        <div class="skeleton" style="height:14px;width:80%"></div>
        <div class="skeleton" style="height:14px;width:65%"></div>
      </div>
    </div>
  `).join('');
  area.style.display = 'flex';
  area.style.flexDirection = 'column';
  area.style.gap = '16px';
}

function renderResults(donors, blood, city) {
  const area = document.getElementById('resultsArea');
  const countEl = document.getElementById('resultCount');

  if (!donors || donors.length === 0) {
    if (countEl) countEl.textContent = '0 donors found';
    area.innerHTML = `
      <div class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
        <h3>No donors found</h3>
        <p>No ${blood ? blood + ' donors' : 'donors'} found${city ? ' in ' + city : ''}. Try a different search.</p>
      </div>`;
    if (countEl) countEl.textContent = '0 donors found';
    return;
  }

  if (countEl) countEl.textContent = `${donors.length} donor${donors.length !== 1 ? 's' : ''} found`;

  area.innerHTML = donors.map((d, i) => {
    const bloodGroup = d.Blood || d.blood || d['Blood Group'] || '?';
    const name       = d.Name || d.name || 'Unknown';
    const cityVal    = d.City || d.city || '—';
    // Show both Place and location columns if present
    const place      = d.Place || d.place || '—';
    const loc        = d.location || d.Location || '';
    const locationDisplay = [place !== '—' ? place : '', loc].filter(Boolean).join(', ') || '—';
    const phone      = d.Phone || d.phone || '—';
    const email      = d.Email || d.email || '—';
    const availRaw   = (d.Available || d.available || '').trim().toLowerCase();
    // Accept: yes, available, true, 1
    const isAvailable = availRaw === 'yes' || availRaw === 'available' || availRaw === 'true' || availRaw === '1';

    return `
    <div class="donor-card" style="animation: fadeInUp 0.4s ease ${i * 0.07}s both">
      <div class="blood-badge" title="${bloodGroup}">${bloodGroup}</div>
      <div class="donor-card-info" style="flex:1">
        <h3>${escapeHtml(name)}</h3>
        <span class="chip ${isAvailable ? 'chip-available' : 'chip-unavailable'}">
          ${isAvailable ? '● Available' : '○ Unavailable'}
        </span>
        <div class="donor-card-meta">
          <span class="donor-meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>
            </svg>
            ${escapeHtml(cityVal)}${locationDisplay !== '—' ? ', ' + escapeHtml(locationDisplay) : ''}
          </span>
          <span class="donor-meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 11.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.15h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9a16 16 0 0 0 6.12 6.12l1.21-1.21a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            ${phone !== '—' ? `<a href="tel:${phone}" style="color:var(--primary-light);text-decoration:none">${escapeHtml(phone)}</a>` : '—'}
          </span>
          ${email !== '—' ? `
          <span class="donor-meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            <a href="mailto:${email}" style="color:var(--primary-light);text-decoration:none">${escapeHtml(email)}</a>
          </span>` : ''}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">
        ${phone !== '—' ? `<a href="tel:${phone}" class="btn btn-primary btn-sm">Call</a>` : ''}
      </div>
    </div>`;
  }).join('');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('searchForm');
  if (form) form.addEventListener('submit', handleSearch);
});
