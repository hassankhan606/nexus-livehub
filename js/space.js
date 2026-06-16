/* ============================================================
   SPACE — PAGE LOGIC
   ============================================================ */

/* ---------------- STARFIELD ---------------- */
function initStarfield(){
  const field = document.getElementById('starfield');
  if(!field) return;
  for(let i=0;i<80;i++){
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random()*2.5 + 1;
    star.style.width = size+'px';
    star.style.height = size+'px';
    star.style.left = Math.random()*100+'%';
    star.style.top = Math.random()*100+'%';
    star.style.animationDelay = (Math.random()*3)+'s';
    star.style.animationDuration = (2+Math.random()*3)+'s';
    field.appendChild(star);
  }
  // a couple of cosmic planets
  const p1 = document.createElement('div');
  p1.className = 'cosmic-planet';
  p1.style.width='180px'; p1.style.height='180px'; p1.style.top='-40px'; p1.style.right='8%';
  field.appendChild(p1);
  const p2 = document.createElement('div');
  p2.className = 'cosmic-planet';
  p2.style.width='100px'; p2.style.height='100px'; p2.style.bottom='10%'; p2.style.left='4%'; p2.style.animationDelay='3s';
  field.appendChild(p2);
}

/* ---------------- SOLAR SYSTEM ---------------- */
const PLANET_COLORS = {
  'Mercury':'#9b8b7e','Venus':'#e8c987','Earth':'#3aa0ff','Mars':'#ff8a3d',
  'Jupiter':'#e0a96d','Saturn':'#f0d9a0','Uranus':'#9be3e3','Neptune':'#5b7cff'
};
async function loadSolarSystem(){
  const el = document.getElementById('solarSystem');
  try{
    const data = await fetchJSON('https://api.le-systeme-solaire.net/rest/bodies/?filter[]=isPlanet,eq,true&data[]=englishName&data[]=meanRadius&data[]=gravity&data[]=sideralOrbit&data[]=avgTemp&data[]=moons');
    const planets = data.bodies.sort((a,b)=> a.semimajorAxis - b.semimajorAxis || 0);
    // fallback order if semimajorAxis missing
    const order = ['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
    const sorted = order.map(name => planets.find(p=>p.englishName===name)).filter(Boolean);
    el.innerHTML = sorted.map(p=>{
      const size = Math.max(40, Math.min(110, Math.sqrt(p.meanRadius)*8));
      const color = PLANET_COLORS[p.englishName] || '#888';
      return `<div class="planet-orb" style="width:${size}px;height:${size}px;background:${color};color:${color};" onclick='showPlanet(${JSON.stringify(p).replace(/'/g,"&#39;")})'>
        <span style="font-size:${size/3}px;">${p.englishName === 'Earth' ? '🌍' : ''}</span>
        <div class="planet-label">${p.englishName}</div>
      </div>`;
    }).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="padding:20px;">Live solar system data unavailable right now. Try refreshing.</p>`;
  }
}
function showPlanet(p){
  const el = document.getElementById('planetDetail');
  el.style.display = 'block';
  const moons = p.moons ? p.moons.length : 0;
  el.innerHTML = `
    <div class="flex-between">
      <h3 style="font-size:1.3rem;">${p.englishName}</h3>
      <button class="btn btn-ghost btn-sm" onclick="openWikiModal('${p.englishName}')">Read more on Wikipedia →</button>
    </div>
    <div class="grid grid-4 mt-2">
      <div><div class="tag">Mean Radius</div><p class="mt-1" style="font-size:1.1rem;font-weight:700;">${p.meanRadius?.toLocaleString() || '—'} km</p></div>
      <div><div class="tag">Gravity</div><p class="mt-1" style="font-size:1.1rem;font-weight:700;">${p.gravity || '—'} m/s²</p></div>
      <div><div class="tag">Orbital Period</div><p class="mt-1" style="font-size:1.1rem;font-weight:700;">${p.sideralOrbit ? Math.round(p.sideralOrbit) + ' days' : '—'}</p></div>
      <div><div class="tag">Moons</div><p class="mt-1" style="font-size:1.1rem;font-weight:700;">${moons}</p></div>
    </div>`;
}

/* ---------------- ISS TRACKER ---------------- */
async function loadISS(){
  try{
    const data = await fetchJSON('https://api.open-notify.org/iss-now.json');
    const lat = parseFloat(data.iss_position.latitude);
    const lon = parseFloat(data.iss_position.longitude);
    const marker = document.getElementById('issMarker');
    // convert lat/lon to % position on equirectangular map
    const x = ((lon + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    marker.style.left = x + '%';
    marker.style.top = y + '%';
    document.getElementById('issCoords').innerHTML = `
      <div class="mini-stat" style="display:flex;align-items:baseline;gap:6px;"><strong style="font-size:1.4rem;font-family:var(--font-display);">${lat.toFixed(2)}°</strong><span class="text-dim" style="font-size:.78rem;">latitude</span></div>
      <div class="mini-stat mt-1" style="display:flex;align-items:baseline;gap:6px;"><strong style="font-size:1.4rem;font-family:var(--font-display);">${lon.toFixed(2)}°</strong><span class="text-dim" style="font-size:.78rem;">longitude</span></div>
      <div class="text-dim mt-1" style="font-size:.78rem;">Updated: ${new Date(data.timestamp*1000).toLocaleTimeString()}</div>`;
  }catch(err){
    document.getElementById('issCoords').innerHTML = `<p class="text-dim">Live ISS position unavailable right now.</p>`;
  }

  try{
    const astro = await fetchJSON('https://api.open-notify.org/astros.json');
    const byCraft = {};
    astro.people.forEach(p=>{ byCraft[p.craft] = (byCraft[p.craft]||0)+1; });
    document.getElementById('astroList').innerHTML = `
      <p style="font-size:1.4rem;font-weight:800;font-family:var(--font-display);">${astro.number}</p>
      <p class="text-dim" style="font-size:.8rem;">people currently in space</p>
      ${Object.entries(byCraft).map(([craft,count])=>`<div class="tag mt-1">${craft}: ${count}</div>`).join('')}`;
  }catch(err){
    document.getElementById('astroList').innerHTML = `<p class="text-dim">Astronaut data unavailable right now.</p>`;
  }
}

/* ---------------- NASA APOD ---------------- */
async function loadAPOD(){
  const el = document.getElementById('apodCard');
  try{
    const data = await fetchJSON('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY');
    if(data.media_type === 'video'){
      el.innerHTML = `
        <div class="apod-content">
          <h3>${data.title}</h3>
          <p class="text-dim mt-1">${data.date}</p>
          <a href="${data.url}" target="_blank" rel="noopener" class="btn btn-primary btn-sm mt-2">▶ Watch video ↗</a>
          <p class="mt-2" style="font-size:.9rem; line-height:1.7;">${data.explanation}</p>
        </div>`;
    }else{
      el.innerHTML = `
        <img class="apod-img" src="${data.url}" alt="${data.title}" loading="lazy">
        <div class="apod-content">
          <span class="tag">${data.date}</span>
          <h3 class="mt-2">${data.title}</h3>
          <p class="mt-1" style="font-size:.9rem; line-height:1.7; color:var(--text-dim);">${data.explanation}</p>
          ${data.copyright ? `<p class="mt-1" style="font-size:.78rem;" class="text-dim">© ${data.copyright}</p>` : ''}
        </div>`;
    }
  }catch(err){
    el.innerHTML = `<div class="apod-content"><p class="text-dim">Today's NASA image is unavailable right now (high demand on the demo API key). Try refreshing in a moment.</p></div>`;
  }
}

/* ---------------- LAUNCH LIBRARY ---------------- */
async function loadLaunches(){
  const el = document.getElementById('launchList');
  try{
    const data = await fetchJSON('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=6');
    el.innerHTML = data.results.map(l=>{
      const date = new Date(l.net);
      return `
        <div class="launch-card">
          <div class="launch-icon">🚀</div>
          <div style="flex:1;">
            <h4 style="font-size:.95rem; margin-bottom:4px;">${l.name}</h4>
            <div class="feed-meta">
              <span>${date.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</span>
              <span>${l.pad?.location?.name || ''}</span>
              <span>${l.status?.name || ''}</span>
            </div>
          </div>
        </div>`;
    }).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Launch schedule unavailable right now. Try refreshing.</p>`;
  }
}

/* ---------------- TOPIC EXPLORER ---------------- */
const SPACE_TOPICS = [
  {icon:'🌌', name:'Galaxy'},
  {icon:'🕳️', name:'Black hole'},
  {icon:'⭐', name:'Star'},
  {icon:'🪐', name:'Exoplanet'},
  {icon:'🔭', name:'Telescope'},
  {icon:'🛰️', name:'Satellite'},
  {icon:'👨‍🚀', name:'Astronaut'},
  {icon:'🌑', name:'Moon'},
  {icon:'☄️', name:'Comet'},
  {icon:'💥', name:'Big Bang'},
  {icon:'🚀', name:'SpaceX'},
  {icon:'🛸', name:'International Space Station'}
];
function renderTopicGrid(){
  const grid = document.getElementById('topicGrid');
  grid.innerHTML = SPACE_TOPICS.map(t=>`
    <div class="topic-card reveal" onclick="openWikiModal('${t.name.replace(/'/g,"\\'")}')">
      <div class="tc-icon">${t.icon}</div>
      <h5>${t.name}</h5>
    </div>`).join('');
  initReveal();
}

/* ---------------- GLOSSARY ---------------- */
const SPACE_GLOSSARY = [
  {term:'Light-year', def:'The distance light travels in one year — about 9.46 trillion kilometers — used to measure vast cosmic distances.'},
  {term:'Orbit', def:'The curved path an object follows around another object due to gravity, such as a planet orbiting a star.'},
  {term:'Exoplanet', def:'A planet that orbits a star outside our own solar system.'},
  {term:'Nebula', def:'A giant cloud of dust and gas in space, often a birthplace for new stars.'},
  {term:'Red Giant', def:'A late stage in a star\'s life where it expands dramatically and cools, glowing red or orange.'},
  {term:'Escape Velocity', def:'The minimum speed needed for an object to break free of a planet or moon\'s gravitational pull without further propulsion.'},
  {term:'Microgravity', def:'A condition in which objects appear to be weightless, experienced in orbit due to continuous free-fall around Earth.'},
  {term:'Heliosphere', def:'The vast bubble-like region of space dominated by the Sun\'s solar wind and magnetic field.'},
  {term:'Redshift', def:'The stretching of light to longer (redder) wavelengths as objects move away from us — evidence the universe is expanding.'},
  {term:'Payload', def:'The cargo a rocket carries into space — satellites, crew, scientific instruments, or supplies.'}
];
function renderGlossary(){
  const list = document.getElementById('glossaryList');
  list.innerHTML = SPACE_GLOSSARY.map((g)=>`
    <div class="accordion-item reveal">
      <div class="accordion-head" onclick="toggleAccordion(this)">
        <span>${g.term}</span>
        <span class="acc-icon">+</span>
      </div>
      <div class="accordion-body"><div class="accordion-body-inner">${g.def}</div></div>
    </div>`).join('');
  initReveal();
}
function toggleAccordion(headEl){ headEl.parentElement.classList.toggle('open'); }

/* ---------------- TIMELINE ---------------- */
const SPACE_TIMELINE = [
  {year:'1957', title:'Sputnik 1 launched', desc:'The Soviet Union launches the first artificial satellite, kicking off the space age.'},
  {year:'1961', title:'First human in space', desc:'Yuri Gagarin becomes the first human to orbit Earth aboard Vostok 1.'},
  {year:'1969', title:'Apollo 11 Moon landing', desc:'Neil Armstrong and Buzz Aldrin become the first humans to walk on the Moon.'},
  {year:'1990', title:'Hubble Space Telescope launched', desc:'A space telescope begins capturing some of the deepest images of the universe ever taken.'},
  {year:'1998', title:'ISS construction begins', desc:'The first modules of the International Space Station are launched into orbit.'},
  {year:'2012', title:'Curiosity lands on Mars', desc:'NASA\'s Curiosity rover successfully lands on Mars to study its geology and climate.'},
  {year:'2020', title:'Commercial crew launches', desc:'SpaceX\'s Crew Dragon becomes the first commercial spacecraft to carry astronauts to the ISS.'},
  {year:'2021', title:'James Webb Space Telescope launches', desc:'The most powerful space telescope ever built begins observing the early universe in infrared.'}
];
function renderTimeline(){
  const list = document.getElementById('timelineList');
  list.innerHTML = SPACE_TIMELINE.map(t=>`
    <div class="timeline-item reveal">
      <div class="tl-year">${t.year}</div>
      <h4>${t.title}</h4>
      <p>${t.desc}</p>
    </div>`).join('');
  initReveal();
}

/* ---------------- QUIZ ---------------- */
const SPACE_QUIZ = [
  {q:'What is a light-year a measure of?', options:['Time', 'Distance', 'Brightness', 'Temperature'], correct:1},
  {q:'Which spacecraft was the first artificial satellite?', options:['Apollo 11','Voyager 1','Sputnik 1','Hubble'], correct:2},
  {q:'What is an exoplanet?', options:['A moon of Jupiter','A planet outside our solar system','A type of asteroid','A failed star'], correct:1},
  {q:'Roughly how fast does the ISS orbit Earth?', options:['~280 km/h','~2,800 km/h','~28,000 km/h','~280,000 km/h'], correct:2},
  {q:'What does "escape velocity" refer to?', options:['The speed of light','Minimum speed to escape a body\'s gravity','The speed of a rocket at launch','The speed of Earth\'s rotation'], correct:1}
];
let quizState = {current:0, score:0};
function renderQuiz(){
  quizState = {current:0, score:0};
  showQuizQuestion();
}
function showQuizQuestion(){
  const box = document.getElementById('quizBox');
  if(quizState.current >= SPACE_QUIZ.length){
    box.innerHTML = `
      <div class="quiz-result">
        <div class="score">${quizState.score}/${SPACE_QUIZ.length}</div>
        <p class="text-dim mt-1">${quizState.score === SPACE_QUIZ.length ? 'Perfect score! You\'re ready for mission control. 🏆' : quizState.score >= SPACE_QUIZ.length/2 ? 'Solid work! Review the sections above to fill the gaps.' : 'Good start — scroll up and explore the topics again!'}</p>
        <button class="btn btn-primary mt-3" onclick="renderQuiz()">Try Again</button>
      </div>`;
    return;
  }
  const q = SPACE_QUIZ[quizState.current];
  box.innerHTML = `
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${(quizState.current/SPACE_QUIZ.length)*100}%;"></div></div>
    <div class="quiz-question">${quizState.current+1}. ${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt,i)=>`<button class="quiz-option" onclick="answerQuiz(${i})">${opt}</button>`).join('')}
    </div>`;
}
function answerQuiz(idx){
  const q = SPACE_QUIZ[quizState.current];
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
  initStarfield();
  loadSolarSystem();
  loadISS();
  loadAPOD();
  loadLaunches();
  renderTopicGrid();
  renderGlossary();
  renderTimeline();
  renderQuiz();
  setInterval(loadISS, 15000);
});
