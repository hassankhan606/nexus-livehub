/* ============================================================
   INTERNET & WEB — PAGE LOGIC
   ============================================================ */

/* ---------------- LIVE HACKER NEWS FEED ---------------- */
async function loadHNFeed(){
  const el = document.getElementById('hnFeed');
  el.innerHTML = `<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>`;
  try{
    const ids = await fetchJSON('https://hacker-news.firebaseio.com/v0/topstories.json');
    const top5 = ids.slice(0,5);
    const stories = await Promise.all(top5.map(id=> fetchJSON(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)));
    el.innerHTML = stories.map((s,i)=>`
      <a class="feed-item" href="${s.url || `https://news.ycombinator.com/item?id=${s.id}`}" target="_blank" rel="noopener">
        <span class="feed-rank">${i+1}</span>
        <div>
          <h4>${s.title}</h4>
          <div class="feed-meta"><span>▲ ${s.score}</span><span>💬 ${s.descendants||0}</span><span>${s.by}</span></div>
        </div>
      </a>`).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Couldn't load Hacker News feed. Try refreshing.</p>`;
  }
}

/* ---------------- GITHUB TRENDING (via search API) ---------------- */
async function loadGitHubFeed(){
  const el = document.getElementById('ghFeed');
  el.innerHTML = `<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>`;
  try{
    const since = new Date(Date.now() - 7*24*60*60*1000).toISOString().split('T')[0];
    const data = await fetchJSON(`https://api.github.com/search/repositories?q=created:>${since}&sort=stars&order=desc&per_page=5`);
    el.innerHTML = data.items.map((r,i)=>`
      <a class="feed-item" href="${r.html_url}" target="_blank" rel="noopener">
        <span class="feed-rank">${i+1}</span>
        <div>
          <h4>${r.full_name}</h4>
          <div class="feed-meta"><span>★ ${r.stargazers_count.toLocaleString()}</span><span>${r.language||'—'}</span></div>
        </div>
      </a>`).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Couldn't load GitHub trending. Try refreshing.</p>`;
  }
}

/* ---------------- IP INFO ---------------- */
async function loadIPInfo(){
  const el = document.getElementById('ipInfo');
  try{
    const data = await fetchJSON('https://ipapi.co/json/');
    el.innerHTML = `
      <div class="card" style="padding:14px;"><div class="tag">IP Address</div><h4 class="mt-1" style="font-size:1rem;">${data.ip}</h4></div>
      <div class="card" style="padding:14px;"><div class="tag">Approx. Location</div><h4 class="mt-1" style="font-size:1rem;">${data.city}, ${data.country_name}</h4></div>
      <div class="card" style="padding:14px;"><div class="tag">ISP</div><h4 class="mt-1" style="font-size:.9rem;">${data.org || 'Unknown'}</h4></div>
      <div class="card" style="padding:14px;"><div class="tag">Timezone</div><h4 class="mt-1" style="font-size:1rem;">${data.timezone}</h4></div>`;
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="grid-column:1/-1;">IP lookup unavailable right now — many networks block this in sandboxed environments, but it works in a normal browser.</p>`;
  }
}

/* ---------------- TOPIC EXPLORER ---------------- */
const WEB_TOPICS = [
  {icon:'🌐', name:'World Wide Web'},
  {icon:'📡', name:'TCP/IP'},
  {icon:'🔒', name:'HTTPS'},
  {icon:'🧱', name:'Firewall (computing)'},
  {icon:'☁️', name:'Cloud computing'},
  {icon:'🔗', name:'Hyperlink'},
  {icon:'🕸️', name:'Web browser'},
  {icon:'🛡️', name:'Cybersecurity'},
  {icon:'⛓️', name:'Blockchain'},
  {icon:'🔌', name:'API'},
  {icon:'📨', name:'Email'},
  {icon:'🧩', name:'Open-source software'}
];
function renderTopicGrid(){
  const grid = document.getElementById('topicGrid');
  grid.innerHTML = WEB_TOPICS.map(t=>`
    <div class="topic-card reveal" onclick="openWikiModal('${t.name.replace(/'/g,"\\'")}')">
      <div class="tc-icon">${t.icon}</div>
      <h5>${t.name}</h5>
    </div>`).join('');
  initReveal();
}

/* ---------------- BANDWIDTH CALCULATOR ---------------- */
function calcBandwidth(){
  const sizeMB = parseFloat(document.getElementById('bwSize').value) || 0;
  const speedMbps = parseFloat(document.getElementById('bwSpeed').value) || 1;
  const sizeMbits = sizeMB * 8;
  const seconds = sizeMbits / speedMbps;
  const result = document.getElementById('bwResult');
  let timeStr;
  if(seconds < 60) timeStr = `${seconds.toFixed(1)} seconds`;
  else if(seconds < 3600) timeStr = `${(seconds/60).toFixed(1)} minutes`;
  else timeStr = `${(seconds/3600).toFixed(2)} hours`;
  result.style.display = 'block';
  result.innerHTML = `📥 Downloading <strong>${sizeMB} MB</strong> at <strong>${speedMbps} Mbps</strong> takes approximately <strong style="color:var(--accent);">${timeStr}</strong>.`;
}

/* ---------------- PASSWORD STRENGTH LAB ---------------- */
function checkPassword(){
  const pw = document.getElementById('pwInput').value;
  const result = document.getElementById('pwResult');
  if(!pw){ result.style.display='none'; return; }
  let pool = 0;
  if(/[a-z]/.test(pw)) pool += 26;
  if(/[A-Z]/.test(pw)) pool += 26;
  if(/[0-9]/.test(pw)) pool += 10;
  if(/[^a-zA-Z0-9]/.test(pw)) pool += 32;
  const entropy = pw.length * Math.log2(pool || 1);
  const guessesPerSecond = 1e10; // modern GPU estimate
  const combos = Math.pow(2, entropy);
  const seconds = combos / guessesPerSecond;
  let timeStr, color;
  if(seconds < 1){ timeStr = 'instantly'; color = '#ff5c5c'; }
  else if(seconds < 3600){ timeStr = `${seconds.toFixed(1)} seconds`; color = '#ff5c5c'; }
  else if(seconds < 86400){ timeStr = `${(seconds/3600).toFixed(1)} hours`; color = '#ffc23d'; }
  else if(seconds < 31536000){ timeStr = `${(seconds/86400).toFixed(0)} days`; color = '#ffc23d'; }
  else if(seconds < 31536000000){ timeStr = `${(seconds/31536000).toFixed(0)} years`; color = '#16d3a0'; }
  else { timeStr = 'longer than the universe has existed'; color = '#16d3a0'; }

  result.style.display = 'block';
  result.innerHTML = `🔐 Entropy: <strong>${entropy.toFixed(1)} bits</strong><br>
  ⏱️ Estimated crack time (brute force): <strong style="color:${color};">${timeStr}</strong>`;
}

/* ---------------- HTTP STATUS CODES ---------------- */
const STATUS_CODES = [
  {code:200, name:'OK', desc:'The request succeeded.'},
  {code:201, name:'Created', desc:'A new resource was created.'},
  {code:301, name:'Moved Permanently', desc:'Resource moved to a new URL.'},
  {code:304, name:'Not Modified', desc:'Cached version is still valid.'},
  {code:400, name:'Bad Request', desc:'The server couldn\'t understand the request.'},
  {code:401, name:'Unauthorized', desc:'You need to log in first.'},
  {code:403, name:'Forbidden', desc:'You\'re not allowed to access this.'},
  {code:404, name:'Not Found', desc:'The page doesn\'t exist.'},
  {code:429, name:'Too Many Requests', desc:'Slow down — rate limit hit.'},
  {code:500, name:'Internal Server Error', desc:'Something broke on the server.'},
  {code:502, name:'Bad Gateway', desc:'Upstream server sent an invalid response.'},
  {code:503, name:'Service Unavailable', desc:'Server is overloaded or down for maintenance.'}
];
function renderStatusGrid(){
  const grid = document.getElementById('statusGrid');
  grid.innerHTML = STATUS_CODES.map(s=>`
    <div class="status-pill reveal" onclick="openWikiModal('HTTP ${s.code}')">
      <img src="https://http.cat/${s.code}" alt="HTTP ${s.code}" loading="lazy" onerror="this.src='https://placehold.co/100x100/png?text=${s.code}'">
      <span>${s.code} ${s.name}</span>
      <small>${s.desc}</small>
    </div>`).join('');
  initReveal();
}

/* ---------------- GLOSSARY ---------------- */
const WEB_GLOSSARY = [
  {term:'Bandwidth', def:'The maximum rate of data transfer across a network connection, usually measured in bits per second (e.g., Mbps).'},
  {term:'Latency', def:'The time it takes for data to travel from source to destination — often called "ping" — measured in milliseconds.'},
  {term:'CDN (Content Delivery Network)', def:'A network of distributed servers that cache content closer to users, reducing load times.'},
  {term:'API (Application Programming Interface)', def:'A set of rules that lets one piece of software talk to another — like the ones powering this very page.'},
  {term:'Cookie', def:'A small piece of data stored by your browser, often used to remember login sessions or preferences.'},
  {term:'DNS (Domain Name System)', def:'The "phonebook" of the internet, translating human-readable names like google.com into IP addresses.'},
  {term:'Encryption', def:'The process of converting data into a coded form so only authorized parties can read it.'},
  {term:'Open Source', def:'Software whose source code is publicly available for anyone to view, use, modify, and distribute.'},
  {term:'Protocol', def:'A set of rules governing how data is formatted and transmitted across a network (e.g., HTTP, FTP, SMTP).'},
  {term:'Server', def:'A computer (or program) that provides data or services to other computers ("clients") over a network.'}
];
function renderGlossary(){
  const list = document.getElementById('glossaryList');
  list.innerHTML = WEB_GLOSSARY.map((g,i)=>`
    <div class="accordion-item reveal" data-idx="${i}">
      <div class="accordion-head" onclick="toggleAccordion(this)">
        <span>${g.term}</span>
        <span class="acc-icon">+</span>
      </div>
      <div class="accordion-body"><div class="accordion-body-inner">${g.def}</div></div>
    </div>`).join('');
  initReveal();
}
function toggleAccordion(headEl){
  headEl.parentElement.classList.toggle('open');
}

/* ---------------- TIMELINE ---------------- */
const WEB_TIMELINE = [
  {year:'1969', title:'ARPANET goes live', desc:'The precursor to the internet connects four university computers in the US.'},
  {year:'1983', title:'TCP/IP becomes standard', desc:'ARPANET adopts TCP/IP, the foundational protocol suite of the modern internet.'},
  {year:'1989', title:'World Wide Web proposed', desc:'Tim Berners-Lee proposes a system of linked documents — the Web is born.'},
  {year:'1993', title:'Mosaic browser released', desc:'One of the first graphical web browsers makes the Web accessible to non-experts.'},
  {year:'1998', title:'Google founded', desc:'A new search engine begins organizing the rapidly growing web.'},
  {year:'2004', title:'Web 2.0 era begins', desc:'Social media and user-generated content platforms reshape the web.'},
  {year:'2009', title:'Bitcoin launches', desc:'The first decentralized cryptocurrency introduces blockchain to the mainstream.'},
  {year:'2020s', title:'AI-integrated web', desc:'Generative AI tools become embedded directly into browsers and search.'}
];
function renderTimeline(){
  const list = document.getElementById('timelineList');
  list.innerHTML = WEB_TIMELINE.map(t=>`
    <div class="timeline-item reveal">
      <div class="tl-year">${t.year}</div>
      <h4>${t.title}</h4>
      <p>${t.desc}</p>
    </div>`).join('');
  initReveal();
}

/* ---------------- QUIZ ---------------- */
const WEB_QUIZ = [
  {q:'What does "HTTP" stand for?', options:['HyperText Transfer Protocol','High Transfer Text Process','Host Transmission Tech Protocol','Hyperlink Text Transport Path'], correct:0},
  {q:'Which system translates domain names into IP addresses?', options:['HTML','DNS','FTP','CSS'], correct:1},
  {q:'What does the padlock icon in a browser indicate?', options:['The page is bookmarked','The connection uses HTTPS encryption','The page is offline','The site is government-owned'], correct:1},
  {q:'What HTTP status code means "Not Found"?', options:['200','301','404','500'], correct:2},
  {q:'What does "API" stand for?', options:['Application Programming Interface','Advanced Protocol Index','Automated Page Integration','App Process Identifier'], correct:0}
];
let quizState = {current:0, score:0};

function renderQuiz(){
  quizState = {current:0, score:0};
  showQuizQuestion();
}
function showQuizQuestion(){
  const box = document.getElementById('quizBox');
  if(quizState.current >= WEB_QUIZ.length){
    box.innerHTML = `
      <div class="quiz-result">
        <div class="score">${quizState.score}/${WEB_QUIZ.length}</div>
        <p class="text-dim mt-1">${quizState.score === WEB_QUIZ.length ? 'Perfect score! You really know the web. 🏆' : quizState.score >= WEB_QUIZ.length/2 ? 'Solid work! Review the sections above to fill the gaps.' : 'Good start — scroll up and explore the topics again!'}</p>
        <button class="btn btn-primary mt-3" onclick="renderQuiz()">Try Again</button>
      </div>`;
    return;
  }
  const q = WEB_QUIZ[quizState.current];
  box.innerHTML = `
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${(quizState.current/WEB_QUIZ.length)*100}%;"></div></div>
    <div class="quiz-question">${quizState.current+1}. ${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt,i)=>`<button class="quiz-option" onclick="answerQuiz(${i})">${opt}</button>`).join('')}
    </div>`;
}
function answerQuiz(idx){
  const q = WEB_QUIZ[quizState.current];
  const opts = document.querySelectorAll('.quiz-option');
  opts.forEach((o,i)=>{
    o.style.pointerEvents = 'none';
    if(i === q.correct) o.classList.add('correct');
    else if(i === idx) o.classList.add('wrong');
  });
  if(idx === q.correct) quizState.score++;
  setTimeout(()=>{
    quizState.current++;
    showQuizQuestion();
  }, 900);
}

/* ---------------- INIT ---------------- */
document.addEventListener('DOMContentLoaded', ()=>{
  loadHNFeed();
  loadGitHubFeed();
  loadIPInfo();
  renderTopicGrid();
  renderStatusGrid();
  renderGlossary();
  renderTimeline();
  renderQuiz();
});
