/* ============================================================
   ENERGY — PAGE LOGIC
   ============================================================ */

/* ---------------- ENERGY BACKGROUND ---------------- */
function initEnergyBg(){
  const bg = document.getElementById('energyBg');
  if(!bg) return;
  for(let i=0;i<6;i++){
    const line = document.createElement('div');
    line.className = 'power-line';
    line.style.width = (100 + Math.random()*250)+'px';
    line.style.left = Math.random()*100+'%';
    line.style.top = Math.random()*100+'%';
    line.style.animationDelay = (Math.random()*3)+'s';
    bg.appendChild(line);
  }
  const orb1 = document.createElement('div');
  orb1.className = 'energy-orb';
  orb1.style.width='280px'; orb1.style.height='280px'; orb1.style.top='-80px'; orb1.style.right='5%';
  bg.appendChild(orb1);
  const orb2 = document.createElement('div');
  orb2.className = 'energy-orb';
  orb2.style.width='180px'; orb2.style.height='180px'; orb2.style.bottom='-60px'; orb2.style.left='10%'; orb2.style.animationDelay='3s';
  bg.appendChild(orb2);
}

/* ---------------- CARBON INTENSITY GAUGE ---------------- */
const INTENSITY_COLORS = {
  'very low':'#16d3a0','low':'#2ee6d6','moderate':'#ffc23d','high':'#ff8a3d','very high':'#ff5c5c'
};
async function loadCarbonGauge(){
  try{
    const data = await fetchJSON('https://api.carbonintensity.org.uk/intensity');
    const cur = data.data[0].intensity;
    const value = cur.actual ?? cur.forecast;
    const index = cur.index;
    // map value 0-400 to 0-100%
    const pct = Math.min((value/400)*100, 100);
    const color = INTENSITY_COLORS[index] || 'var(--accent)';
    const fillEl = document.getElementById('gaugeFill');
    fillEl.style.background = `conic-gradient(${color} ${pct}%, var(--surface-2) 0)`;
    document.getElementById('gaugeValue').textContent = value;
    document.getElementById('gaugeIndex').textContent = `Index: ${index.toUpperCase()}`;
    document.getElementById('gaugeIndex').style.color = color;
    document.getElementById('gaugeIndex').style.borderColor = color;
  }catch(err){
    document.getElementById('gaugeValue').textContent = '—';
    document.getElementById('gaugeIndex').textContent = 'Live data unavailable';
  }
}

async function loadGenerationMix(){
  const el = document.getElementById('genMix');
  try{
    const data = await fetchJSON('https://api.carbonintensity.org.uk/generation');
    const mix = data.data.generationmix.sort((a,b)=> b.perc - a.perc);
    const icons = {gas:'🔥', nuclear:'⚛️', wind:'💨', solar:'☀️', hydro:'💧', biomass:'🌱', coal:'⛏️', imports:'🔌', other:'⚙️'};
    el.innerHTML = mix.map(m=>`
      <div class="mix-bar-row">
        <div class="mix-bar-label">${icons[m.fuel]||'⚡'} ${m.fuel.charAt(0).toUpperCase()+m.fuel.slice(1)}</div>
        <div class="mix-bar-track"><div class="mix-bar-fill" style="width:${m.perc}%;"></div></div>
        <div class="mix-bar-value">${m.perc}%</div>
      </div>`).join('');
    setTimeout(()=>{
      document.querySelectorAll('.mix-bar-fill').forEach(f=> f.style.width = f.style.width);
    }, 100);
  }catch(err){
    el.innerHTML = `<p class="text-dim">Live generation mix unavailable right now.</p>`;
  }
}

/* ---------------- ENERGY SOURCES EXPLORER ---------------- */
const ENERGY_SOURCES = [
  {icon:'☀️', name:'Solar power'},
  {icon:'💨', name:'Wind power'},
  {icon:'💧', name:'Hydroelectricity'},
  {icon:'⚛️', name:'Nuclear power'},
  {icon:'🛢️', name:'Fossil fuel'},
  {icon:'🌱', name:'Biomass'},
  {icon:'🌋', name:'Geothermal energy'},
  {icon:'🔋', name:'Battery storage'},
  {icon:'🔌', name:'Electrical grid'},
  {icon:'🚗', name:'Electric vehicle'},
  {icon:'💧', name:'Hydrogen fuel'},
  {icon:'🌍', name:'Renewable energy'}
];
function renderSourceGrid(){
  const grid = document.getElementById('sourceGrid');
  grid.innerHTML = ENERGY_SOURCES.map(t=>`
    <div class="topic-card reveal" onclick="openWikiModal('${t.name.replace(/'/g,"\\'")}')">
      <div class="tc-icon">${t.icon}</div>
      <h5>${t.name}</h5>
    </div>`).join('');
  initReveal();
}

/* ---------------- SOLAR POTENTIAL (Open-Meteo) ---------------- */
async function getSolarPotential(){
  const lat = parseFloat(document.getElementById('solarLat').value);
  const lon = parseFloat(document.getElementById('solarLon').value);
  const result = document.getElementById('solarResult');
  if(isNaN(lat) || isNaN(lon)){ return; }
  result.innerHTML = `<div class="spinner"></div>`;
  try{
    const data = await fetchJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=shortwave_radiation_sum,sunshine_duration&timezone=auto&forecast_days=7`);
    const radiation = data.daily.shortwave_radiation_sum;
    const sunshine = data.daily.sunshine_duration;
    const avgRad = radiation.reduce((a,b)=>a+b,0) / radiation.length;
    const avgSunHrs = (sunshine.reduce((a,b)=>a+b,0) / sunshine.length) / 3600;
    // rough panel estimate: 1kW panel, ~18% efficiency, radiation in MJ/m2 -> kWh/m2 ~ MJ/3.6
    const kwhPerM2 = avgRad / 3.6;
    const estDailyOutput = (kwhPerM2 * 0.18).toFixed(2); // kWh per m² of panel per day

    let rating, color;
    if(avgRad > 20){ rating = 'Excellent ☀️'; color = '#16d3a0'; }
    else if(avgRad > 14){ rating = 'Good 🌤️'; color = '#2ee6d6'; }
    else if(avgRad > 8){ rating = 'Moderate ⛅'; color = '#ffc23d'; }
    else { rating = 'Low ☁️'; color = '#ff8a3d'; }

    result.innerHTML = `
      <div class="tool-result">
        <strong style="font-size:1.1rem; color:${color};">${rating}</strong>
        <div class="grid grid-3 mt-2">
          <div><div class="tag">Avg. Solar Radiation</div><p class="mt-1" style="font-weight:700;">${avgRad.toFixed(1)} MJ/m²/day</p></div>
          <div><div class="tag">Avg. Sunshine</div><p class="mt-1" style="font-weight:700;">${avgSunHrs.toFixed(1)} hrs/day</p></div>
          <div><div class="tag">Est. Panel Output</div><p class="mt-1" style="font-weight:700;">~${estDailyOutput} kWh/m²/day</p></div>
        </div>
        <p class="mt-2" style="font-size:.78rem;" class="text-dim">Based on the next 7-day forecast from Open-Meteo. A typical residential solar panel is roughly 1.7-2 m² and rated around 350-450W.</p>
      </div>`;
  }catch(err){
    result.innerHTML = `<div class="tool-result">Couldn't load weather data for these coordinates. Try a different latitude/longitude (e.g. 51.5, -0.12 for London).</div>`;
  }
}

/* ---------------- WORLD BANK ELECTRICITY ACCESS ---------------- */
async function loadWorldBankData(){
  const el = document.getElementById('worldBankData');
  const countries = [
    {code:'WLD', name:'World', icon:'🌍'},
    {code:'PAK', name:'Pakistan', icon:'🇵🇰'},
    {code:'USA', name:'United States', icon:'🇺🇸'},
    {code:'DEU', name:'Germany', icon:'🇩🇪'}
  ];
  try{
    const results = await Promise.all(countries.map(c =>
      fetchJSON(`https://api.worldbank.org/v2/country/${c.code}/indicator/EG.ELC.ACCS.ZS?format=json&per_page=1&date=2020:2023`)
    ));
    el.innerHTML = countries.map((c,i)=>{
      const arr = results[i][1];
      const latest = arr && arr.find(d=>d.value !== null);
      const val = latest ? latest.value.toFixed(1) : 'N/A';
      const year = latest ? latest.date : '';
      return `
        <div class="vital-card" style="border:1px solid var(--border); border-radius:var(--r-lg); padding:22px; background:var(--surface); text-align:center;">
          <div style="font-size:2rem;">${c.icon}</div>
          <div style="font-family:var(--font-display); font-size:1.8rem; font-weight:800; color:var(--accent);" class="mt-1">${val}%</div>
          <div class="text-dim mt-1" style="font-size:.82rem;">${c.name} · access to electricity${year ? ' ('+year+')' : ''}</div>
        </div>`;
    }).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="grid-column:1/-1;">World Bank data unavailable right now.</p>`;
  }
}

/* ---------------- GLOSSARY ---------------- */
const ENERGY_GLOSSARY = [
  {term:'kWh (Kilowatt-hour)', def:'A unit of energy equal to using 1,000 watts of power for one hour — the standard unit on your electricity bill.'},
  {term:'Grid', def:'The interconnected network of power plants, transmission lines, and distribution systems that deliver electricity to consumers.'},
  {term:'Baseload Power', def:'The minimum level of electricity demand over time, typically supplied by steady sources like nuclear or coal plants.'},
  {term:'Carbon Intensity', def:'A measure of how much CO₂ is emitted per unit of electricity generated, usually in grams of CO₂ per kWh.'},
  {term:'Renewable Energy', def:'Energy from sources that naturally replenish, such as sunlight, wind, and flowing water.'},
  {term:'Energy Storage', def:'Technology (like batteries) that stores energy for later use, helping balance supply and demand — especially important for variable renewables.'},
  {term:'Grid Parity', def:'The point at which an alternative energy source can generate power at a cost equal to or less than the price of grid electricity.'},
  {term:'Smart Grid', def:'An electricity network that uses digital communication to detect and react to local changes in usage, improving efficiency and reliability.'},
  {term:'Levelized Cost of Energy (LCOE)', def:'A measure of the average net cost of generating electricity over a power plant\'s lifetime, used to compare different energy sources.'},
  {term:'Decarbonization', def:'The process of reducing carbon dioxide emissions, typically by shifting from fossil fuels to cleaner energy sources.'}
];
function renderGlossary(){
  const list = document.getElementById('glossaryList');
  list.innerHTML = ENERGY_GLOSSARY.map((g)=>`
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
const ENERGY_TIMELINE = [
  {year:'1882', title:'First commercial power plant', desc:'Thomas Edison opens the Pearl Street Station in New York, the first commercial power plant.'},
  {year:'1954', title:'First nuclear power plant', desc:'The Obninsk Nuclear Power Plant in the USSR becomes the world\'s first to generate electricity for a power grid.'},
  {year:'1973', title:'Oil Crisis', desc:'A global oil shortage drives major investment into energy efficiency and alternative energy research.'},
  {year:'1991', title:'First commercial wind farms scale up', desc:'Wind power begins growing rapidly in Europe as turbine technology matures.'},
  {year:'2008', title:'Solar costs begin rapid decline', desc:'Solar panel prices begin a decade-long collapse, eventually making solar one of the cheapest electricity sources in many regions.'},
  {year:'2010s', title:'Lithium-ion battery boom', desc:'Battery costs fall sharply, driven by electric vehicles, enabling larger-scale grid energy storage.'},
  {year:'2015', title:'Paris Agreement', desc:'Nearly 200 countries commit to limiting global warming, accelerating the shift away from fossil fuels.'},
  {year:'2020s', title:'Renewables overtake coal', desc:'In many countries, renewable energy sources begin generating more electricity than coal for the first time.'}
];
function renderTimeline(){
  const list = document.getElementById('timelineList');
  list.innerHTML = ENERGY_TIMELINE.map(t=>`
    <div class="timeline-item reveal">
      <div class="tl-year">${t.year}</div>
      <h4>${t.title}</h4>
      <p>${t.desc}</p>
    </div>`).join('');
  initReveal();
}

/* ---------------- QUIZ ---------------- */
const ENERGY_QUIZ = [
  {q:'What does "kWh" measure?', options:['Voltage', 'Energy used over time', 'Current', 'Resistance'], correct:1},
  {q:'Which of these is NOT a renewable energy source?', options:['Solar', 'Wind', 'Coal', 'Hydroelectric'], correct:2},
  {q:'What does "carbon intensity" measure?', options:['Speed of wind turbines', 'CO₂ emitted per unit of electricity', 'Battery lifespan', 'Solar panel size'], correct:1},
  {q:'What is "baseload power"?', options:['The maximum possible output of a grid', 'The minimum steady demand a grid must supply', 'Power used only during emergencies', 'Power lost during transmission'], correct:1},
  {q:'What technology helps balance variable renewable energy supply?', options:['Energy storage (batteries)', 'Higher voltage cables only', 'Larger transformers only', 'Manual load shedding only'], correct:0}
];
let quizState = {current:0, score:0};
function renderQuiz(){
  quizState = {current:0, score:0};
  showQuizQuestion();
}
function showQuizQuestion(){
  const box = document.getElementById('quizBox');
  if(quizState.current >= ENERGY_QUIZ.length){
    box.innerHTML = `
      <div class="quiz-result">
        <div class="score">${quizState.score}/${ENERGY_QUIZ.length}</div>
        <p class="text-dim mt-1">${quizState.score === ENERGY_QUIZ.length ? 'Perfect score! You could run a power grid. 🏆' : quizState.score >= ENERGY_QUIZ.length/2 ? 'Solid work! Review the sections above to fill the gaps.' : 'Good start — scroll up and explore the topics again!'}</p>
        <button class="btn btn-primary mt-3" onclick="renderQuiz()">Try Again</button>
      </div>`;
    return;
  }
  const q = ENERGY_QUIZ[quizState.current];
  box.innerHTML = `
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${(quizState.current/ENERGY_QUIZ.length)*100}%;"></div></div>
    <div class="quiz-question">${quizState.current+1}. ${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt,i)=>`<button class="quiz-option" onclick="answerQuiz(${i})">${opt}</button>`).join('')}
    </div>`;
}
function answerQuiz(idx){
  const q = ENERGY_QUIZ[quizState.current];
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
  initEnergyBg();
  loadCarbonGauge();
  loadGenerationMix();
  renderSourceGrid();
  loadWorldBankData();
  renderGlossary();
  renderTimeline();
  renderQuiz();
});
