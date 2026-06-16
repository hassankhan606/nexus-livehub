/* ============================================================
   HOME PAGE JS — field cards + live widgets
   ============================================================ */

const FIELDS = [
  {
    id:'web', cls:'fc-web', icon:'🌐', title:'Internet & Web',
    desc:'How data travels the globe, what makes the modern web tick, and where it’s heading — from protocols to platforms.',
    tags:['Networking','Browsers','Cybersecurity','Web3'],
    href:'pages/internet-web.html'
  },
  {
    id:'ai', cls:'fc-ai', icon:'🧠', title:'Artificial Intelligence',
    desc:'Neural networks, large language models, robotics, and the debates shaping how machines learn and reason.',
    tags:['Machine Learning','LLMs','Ethics','Robotics'],
    href:'pages/ai.html'
  },
  {
    id:'health', cls:'fc-health', icon:'🧬', title:'Healthcare & Biotech',
    desc:'From CRISPR to clinical trials — the science keeping us alive longer and curing what once was incurable.',
    tags:['Genomics','Pharma','Public Health','CRISPR'],
    href:'pages/healthcare.html'
  },
  {
    id:'space', cls:'fc-space', icon:'🚀', title:'Space',
    desc:'Rockets, rovers, exoplanets, and the new space race — explore our solar system and beyond, live.',
    tags:['Astronomy','Rockets','Exoplanets','ISS'],
    href:'pages/space.html'
  },
  {
    id:'energy', cls:'fc-energy', icon:'⚡', title:'Energy',
    desc:'Solar, wind, nuclear, batteries, and the grid — the infrastructure powering everything else on this list.',
    tags:['Renewables','Grid','Nuclear','Climate'],
    href:'pages/energy.html'
  }
];

function renderFieldCards(){
  const grid = document.getElementById('fieldGrid');
  if(!grid) return;
  grid.innerHTML = FIELDS.map((f,i)=>`
    <a href="${f.href}" class="field-card ${f.cls} reveal" style="transition-delay:${i*0.06}s">
      <div class="fc-icon">${f.icon}</div>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
      <div class="fc-tags">${f.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
      <div class="fc-cta">Enter the world <span>→</span></div>
    </a>
  `).join('');
  initReveal();
}

/* ---------------- LIVE WIDGETS ---------------- */

async function loadISSWidget(){
  const el = document.getElementById('issWidget');
  try{
    const data = await fetchJSON('https://api.open-notify.org/iss-now.json');
    const pos = data.iss_position;
    el.innerHTML = `
      <div class="mini-stat"><strong>${parseFloat(pos.latitude).toFixed(2)}°</strong><span>latitude</span></div>
      <div class="mini-stat"><strong>${parseFloat(pos.longitude).toFixed(2)}°</strong><span>longitude</span></div>
      <a href="pages/space.html" class="widget-link">View on 3D map →</a>`;
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="font-size:.85rem;">Live ISS data unavailable right now.</p><a href="pages/space.html" class="widget-link">Explore Space →</a>`;
  }
}

async function loadHNWidget(){
  const el = document.getElementById('hnWidget');
  try{
    const ids = await fetchJSON('https://hacker-news.firebaseio.com/v0/topstories.json');
    const top = await fetchJSON(`https://hacker-news.firebaseio.com/v0/item/${ids[0]}.json`);
    el.innerHTML = `
      <p style="font-size:.92rem;font-weight:600;line-height:1.4;">${top.title}</p>
      <div class="mini-stat mt-1"><strong>${top.score}</strong><span>points · ${top.descendants||0} comments</span></div>
      <a href="pages/internet-web.html" class="widget-link">More tech news →</a>`;
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="font-size:.85rem;">Live feed unavailable right now.</p><a href="pages/internet-web.html" class="widget-link">Explore Internet & Web →</a>`;
  }
}

async function loadCarbonWidget(){
  const el = document.getElementById('carbonWidget');
  try{
    const data = await fetchJSON('https://api.carbonintensity.org.uk/intensity');
    const cur = data.data[0];
    el.innerHTML = `
      <div class="mini-stat"><strong>${cur.intensity.actual ?? cur.intensity.forecast}</strong><span>gCO₂/kWh</span></div>
      <div class="mini-stat mt-1"><strong>${cur.intensity.index}</strong><span>index level</span></div>
      <a href="pages/energy.html" class="widget-link">Explore Energy →</a>`;
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="font-size:.85rem;">Live grid data unavailable right now.</p><a href="pages/energy.html" class="widget-link">Explore Energy →</a>`;
  }
}

async function loadHealthWidget(){
  const el = document.getElementById('healthWidget');
  try{
    const data = await fetchJSON('https://disease.sh/v3/covid-19/all');
    el.innerHTML = `
      <div class="mini-stat"><strong>${(data.cases/1e6).toFixed(0)}M</strong><span>total cases tracked</span></div>
      <div class="mini-stat mt-1"><strong>${(data.population/1e9).toFixed(2)}B</strong><span>population covered</span></div>
      <a href="pages/healthcare.html" class="widget-link">Explore Healthcare →</a>`;
  }catch(err){
    el.innerHTML = `<p class="text-dim" style="font-size:.85rem;">Live health data unavailable right now.</p><a href="pages/healthcare.html" class="widget-link">Explore Healthcare →</a>`;
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  renderFieldCards();
  loadISSWidget();
  loadHNWidget();
  loadCarbonWidget();
  loadHealthWidget();
});
