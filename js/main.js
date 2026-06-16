/* ============================================================
   KNOWLEDGE HUB 2.0 — SHARED CORE JS
   Theme toggle, navbar, search, modal, toasts, tilt, reveal
   ============================================================ */

/* ---------------- THEME ---------------- */
const ThemeManager = {
  KEY: 'kh2_theme',
  init(){
    const saved = localStorage.getItem(this.KEY) || 'paper';
    document.documentElement.setAttribute('data-theme', saved === 'nebula' ? 'nebula' : 'paper');
    this.updateIcon(saved);
  },
  toggle(){
    const cur = document.documentElement.getAttribute('data-theme') === 'nebula' ? 'nebula' : 'paper';
    const next = cur === 'nebula' ? 'paper' : 'nebula';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(this.KEY, next);
    this.updateIcon(next);
  },
  updateIcon(theme){
    const btn = document.getElementById('themeToggle');
    if(btn) btn.textContent = theme === 'nebula' ? '☀️' : '🌙';
  }
};

/* ---------------- TOAST ---------------- */
const Toast = {
  show(title, msg, type='info'){
    let stack = document.querySelector('.toast-stack');
    if(!stack){
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<strong>${title}</strong>${msg}`;
    stack.appendChild(el);
    requestAnimationFrame(()=> el.classList.add('show'));
    setTimeout(()=>{
      el.classList.remove('show');
      setTimeout(()=> el.remove(), 400);
    }, 3800);
  }
};

/* ---------------- NAVBAR / MOBILE MENU ---------------- */
function initNavbar(){
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if(hamburger && navLinks){
    hamburger.addEventListener('click', ()=>{
      navLinks.classList.toggle('open');
      hamburger.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
    });
    navLinks.querySelectorAll('a').forEach(a=>{
      a.addEventListener('click', ()=>{
        navLinks.classList.remove('open');
        hamburger.textContent = '☰';
      });
    });
  }
  const themeBtn = document.getElementById('themeToggle');
  if(themeBtn) themeBtn.addEventListener('click', ()=> ThemeManager.toggle());
}

/* ---------------- READING PROGRESS BAR ---------------- */
function initProgressBar(){
  let bar = document.querySelector('.progress-bar');
  if(!bar){
    bar = document.createElement('div');
    bar.className = 'progress-bar';
    document.body.appendChild(bar);
  }
  window.addEventListener('scroll', ()=>{
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    bar.style.width = scrolled + '%';
  });
}

/* ---------------- SCROLL REVEAL ---------------- */
function initReveal(){
  const items = document.querySelectorAll('.reveal');
  if(!items.length) return;
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold:0.12 });
  items.forEach(i=> obs.observe(i));
}

/* ---------------- 3D TILT CARDS ---------------- */
function initTilt(){
  const cards = document.querySelectorAll('.tilt');
  cards.forEach(card=>{
    card.addEventListener('mousemove', (e)=>{
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateZ(8px)`;
    });
    card.addEventListener('mouseleave', ()=>{
      card.style.transform = 'perspective(900px) rotateY(0) rotateX(0) translateZ(0)';
    });
  });
}

/* ============================================================
   WIKIPEDIA SEARCH (global)
   ============================================================ */
let wikiSearchTimeout;
function initGlobalSearch(){
  const input = document.getElementById('globalSearch');
  const results = document.getElementById('globalSearchResults');
  if(!input || !results) return;

  input.addEventListener('input', ()=>{
    clearTimeout(wikiSearchTimeout);
    const q = input.value.trim();
    if(q.length < 2){ results.classList.remove('show'); return; }
    wikiSearchTimeout = setTimeout(()=> doWikiSearch(q, results), 320);
  });

  document.addEventListener('click', (e)=>{
    if(!e.target.closest('.search-wrap')) results.classList.remove('show');
  });
}

async function doWikiSearch(query, resultsEl){
  resultsEl.innerHTML = `<div style="padding:16px;text-align:center;"><div class="spinner" style="margin:0 auto;"></div></div>`;
  resultsEl.classList.add('show');
  try{
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=6`;
    const res = await fetch(url);
    const data = await res.json();
    const items = data.query.search;
    if(!items.length){
      resultsEl.innerHTML = `<div style="padding:16px;color:var(--text-dim);font-size:.85rem;">No results found for "${query}"</div>`;
      return;
    }
    resultsEl.innerHTML = items.map(it=>{
      const snippet = it.snippet.replace(/<\/?span[^>]*>/g,'');
      return `<div class="search-result-item" onclick="openWikiModal('${escapeQuotes(it.title)}')">
        <div style="width:44px;height:44px;border-radius:8px;background:var(--field-grad,var(--accent));flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:1.2rem;">📖</div>
        <div>
          <div class="sri-title">${it.title}</div>
          <div class="sri-desc">${snippet}...</div>
        </div>
      </div>`;
    }).join('');
  }catch(err){
    resultsEl.innerHTML = `<div style="padding:16px;color:var(--text-dim);font-size:.85rem;">Search unavailable — check connection.</div>`;
  }
}
function escapeQuotes(s){ return s.replace(/'/g, "\\'"); }

/* ============================================================
   WIKIPEDIA ARTICLE MODAL
   ============================================================ */
async function openWikiModal(title){
  let overlay = document.getElementById('articleModal');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.id = 'articleModal';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box">
        <button class="modal-close" onclick="closeWikiModal()">✕</button>
        <div id="modalBody"></div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e)=>{ if(e.target === overlay) closeWikiModal(); });
  }
  const body = document.getElementById('modalBody');
  body.innerHTML = `<div style="padding:60px 0;"><div class="spinner"></div></div>`;
  overlay.classList.add('show');
  document.getElementById('globalSearchResults')?.classList.remove('show');

  try{
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const res = await fetch(url);
    const data = await res.json();
    const img = data.thumbnail ? data.thumbnail.source.replace(/\/\d+px-/, '/640px-') : null;
    body.innerHTML = `
      ${img ? `<img class="modal-img" src="${img}" alt="${data.title}">` : ''}
      <div class="modal-content">
        <span class="tag">Wikipedia</span>
        <h3 class="mt-2">${data.title}</h3>
        <p>${data.extract || 'No summary available.'}</p>
        <div class="flex gap-1">
          <a href="${data.content_urls?.desktop?.page || '#'}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Read full article ↗</a>
          <button class="btn btn-ghost btn-sm" onclick="Bookmarks.toggle('${escapeQuotes(data.title)}', '${img || ''}')">🔖 Save</button>
        </div>
      </div>`;
  }catch(err){
    body.innerHTML = `<div class="modal-content"><h3>Couldn't load article</h3><p>Please check your connection and try again.</p></div>`;
  }
}
function closeWikiModal(){
  document.getElementById('articleModal')?.classList.remove('show');
}
document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeWikiModal(); });

/* ============================================================
   BOOKMARKS (localStorage)
   ============================================================ */
const Bookmarks = {
  KEY: 'kh2_bookmarks',
  get(){ return JSON.parse(localStorage.getItem(this.KEY) || '[]'); },
  set(list){ localStorage.setItem(this.KEY, JSON.stringify(list)); },
  toggle(title, img){
    let list = this.get();
    const idx = list.findIndex(b=>b.title === title);
    if(idx >= 0){
      list.splice(idx,1);
      Toast.show('Removed', `"${title}" removed from saved articles.`);
    }else{
      list.unshift({title, img, ts: Date.now()});
      Toast.show('Saved', `"${title}" added to your library.`);
    }
    this.set(list);
    renderBookmarks();
  },
  isSaved(title){ return this.get().some(b=>b.title===title); }
};

function renderBookmarks(){
  const el = document.getElementById('bookmarkList');
  if(!el) return;
  const list = Bookmarks.get();
  if(!list.length){
    el.innerHTML = `<p class="text-dim" style="font-size:.85rem;">No saved articles yet. Use the 🔖 Save button on any article popup.</p>`;
    return;
  }
  el.innerHTML = list.map(b=>`
    <div class="search-result-item" onclick="openWikiModal('${escapeQuotes(b.title)}')">
      <div style="width:40px;height:40px;border-radius:8px;background:var(--field-grad,var(--accent));flex-shrink:0;display:flex;align-items:center;justify-content:center;">📌</div>
      <div><div class="sri-title">${b.title}</div></div>
    </div>`).join('');
}

/* ============================================================
   GENERIC FETCH HELPER WITH TIMEOUT
   ============================================================ */
async function fetchJSON(url, opts={}, timeout=9000){
  const controller = new AbortController();
  const id = setTimeout(()=> controller.abort(), timeout);
  try{
    const res = await fetch(url, {...opts, signal: controller.signal});
    clearTimeout(id);
    if(!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  }catch(err){
    clearTimeout(id);
    throw err;
  }
}

/* ============================================================
   INIT ON LOAD
   ============================================================ */
document.addEventListener('DOMContentLoaded', ()=>{
  ThemeManager.init();
  initNavbar();
  initProgressBar();
  initReveal();
  initTilt();
  initGlobalSearch();
  renderBookmarks();
});
