/* ============================================================
   HEALTHCARE & BIOTECH — PAGE LOGIC
   ============================================================ */

/* ---------------- DNA HELIX ANIMATION ---------------- */
function renderDNA(){
  const strand = document.getElementById('dnaStrand');
  if(!strand) return;
  let html = '';
  for(let i=0;i<24;i++){
    html += `<div class="dna-rung" style="animation-delay:${i*0.08}s;"></div>`;
  }
  strand.innerHTML = html;
}

/* ---------------- GLOBAL HEALTH VITALS (disease.sh) ---------------- */
async function loadVitals(){
  const grid = document.getElementById('vitalsGrid');
  try{
    const data = await fetchJSON('https://disease.sh/v3/covid-19/all');
    grid.innerHTML = `
      <div class="vital-card reveal">
        <div class="vc-icon">🌍</div>
        <div class="vc-value">${(data.population/1e9).toFixed(2)}B</div>
        <div class="vc-label">Global population tracked</div>
      </div>
      <div class="vital-card reveal">
        <div class="vc-icon">📊</div>
        <div class="vc-value">${(data.cases/1e6).toFixed(0)}M</div>
        <div class="vc-label">Cumulative cases recorded</div>
      </div>
      <div class="vital-card reveal">
        <div class="vc-icon">💉</div>
        <div class="vc-value">${(data.tests/1e6).toFixed(0)}M</div>
        <div class="vc-label">Tests conducted (cumulative)</div>
      </div>
      <div class="vital-card reveal">
        <div class="vc-icon">📈</div>
        <div class="vc-value">${data.affectedCountries}</div>
        <div class="vc-label">Countries/territories in dataset</div>
      </div>`;
    initReveal();
  }catch(err){
    grid.innerHTML = `<p class="text-dim" style="grid-column:1/-1;">Live health data unavailable right now. Try refreshing.</p>`;
  }
}

async function loadCountryTable(){
  const el = document.getElementById('countryTable');
  try{
    const data = await fetchJSON('https://disease.sh/v3/covid-19/countries?sort=cases');
    const top = data.slice(0,8);
    el.innerHTML = top.map((c,i)=>`
      <div class="feed-item" style="padding:10px 14px;">
        <span class="feed-rank" style="font-size:1rem;">${i+1}</span>
        <div style="flex:1;">
          <h4 style="margin:0;display:flex;align-items:center;gap:8px;"><img src="${c.countryInfo.flag}" alt="" style="width:24px;height:16px;object-fit:cover;border-radius:2px;">${c.country}</h4>
          <span class="feed-meta">${c.cases.toLocaleString()} cases · ${c.deaths.toLocaleString()} deaths · pop. ${(c.population/1e6).toFixed(1)}M</span>
        </div>
      </div>`).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Country data unavailable right now.</p>`;
  }
}

/* ---------------- BODY SYSTEMS EXPLORER ---------------- */
const BODY_SYSTEMS = [
  {icon:'🫀', name:'Circulatory system'},
  {icon:'🫁', name:'Respiratory system'},
  {icon:'🧠', name:'Nervous system'},
  {icon:'🦴', name:'Skeletal system'},
  {icon:'💪', name:'Muscular system'},
  {icon:'🍽️', name:'Digestive system'},
  {icon:'🛡️', name:'Immune system'},
  {icon:'🧬', name:'Genetics'},
  {icon:'🔬', name:'Microbiology'},
  {icon:'💊', name:'Pharmacology'},
  {icon:'🧫', name:'Stem cell'},
  {icon:'✂️', name:'CRISPR gene editing'}
];
function renderSystemGrid(){
  const grid = document.getElementById('systemGrid');
  grid.innerHTML = BODY_SYSTEMS.map(t=>`
    <div class="topic-card reveal" onclick="openWikiModal('${t.name.replace(/'/g,"\\'")}')">
      <div class="tc-icon">${t.icon}</div>
      <h5>${t.name}</h5>
    </div>`).join('');
  initReveal();
}

/* ---------------- DRUG LOOKUP (openFDA) ---------------- */
async function searchDrug(){
  const term = document.getElementById('drugInput').value.trim();
  const result = document.getElementById('drugResult');
  if(!term) return;
  result.innerHTML = `<div class="spinner"></div>`;
  try{
    const data = await fetchJSON(`https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${encodeURIComponent(term)}"+openfda.generic_name:"${encodeURIComponent(term)}"&limit=1`);
    const item = data.results[0];
    const o = item.openfda || {};
    result.innerHTML = `
      <div class="tool-result">
        <strong style="font-size:1.05rem;">${(o.brand_name && o.brand_name[0]) || term}</strong>
        ${o.generic_name ? `<div class="text-dim mt-1">Generic: ${o.generic_name[0]}</div>` : ''}
        ${o.manufacturer_name ? `<div class="text-dim">Manufacturer: ${o.manufacturer_name[0]}</div>` : ''}
        ${item.purpose ? `<div class="mt-2"><strong>Purpose:</strong> ${item.purpose[0]}</div>` : ''}
        ${item.indications_and_usage ? `<div class="mt-2"><strong>Indications:</strong> ${item.indications_and_usage[0].slice(0,400)}...</div>` : ''}
        ${item.warnings ? `<div class="mt-2"><strong>⚠️ Warnings:</strong> ${item.warnings[0].slice(0,400)}...</div>` : ''}
        <div class="mt-2 text-dim" style="font-size:.75rem;">Source: openFDA drug label database</div>
      </div>`;
  }catch(err){
    result.innerHTML = `<div class="tool-result">No FDA label data found for "${term}". Try a common drug name like <strong>ibuprofen</strong>, <strong>aspirin</strong>, or <strong>metformin</strong>.</div>`;
  }
}

/* ---------------- CLINICAL TRIALS ---------------- */
async function searchTrials(query){
  const term = query || document.getElementById('trialInput').value.trim() || 'cancer';
  const el = document.getElementById('trialsResults');
  el.innerHTML = `<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>`;
  try{
    const data = await fetchJSON(`https://clinicaltrials.gov/api/v2/studies?query.term=${encodeURIComponent(term)}&pageSize=6&format=json`);
    const studies = data.studies || [];
    if(!studies.length){
      el.innerHTML = `<p class="text-dim">No trials found for "${term}".</p>`;
      return;
    }
    el.innerHTML = studies.map(s=>{
      const proto = s.protocolSection || {};
      const id = proto.identificationModule || {};
      const status = proto.statusModule || {};
      const statusVal = (status.overallStatus || '').toLowerCase();
      let statusClass = 'other';
      if(statusVal.includes('recruit')) statusClass = 'recruiting';
      if(statusVal.includes('completed')) statusClass = 'completed';
      return `
        <div class="trial-card">
          <span class="trial-status ${statusClass}">${status.overallStatus || 'Unknown'}</span>
          <h4 style="font-size:.95rem; margin-bottom:6px;">${id.briefTitle || 'Untitled study'}</h4>
          <div class="feed-meta">
            <span>NCT ID: ${id.nctId || '—'}</span>
            <span>${(proto.designModule?.phases || []).join(', ') || 'Phase N/A'}</span>
          </div>
        </div>`;
    }).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Couldn't load clinical trials data right now. Try a different search term.</p>`;
  }
}

/* ---------------- BMI CALCULATOR ---------------- */
function calcBMI(){
  const w = parseFloat(document.getElementById('bmiWeight').value);
  const h = parseFloat(document.getElementById('bmiHeight').value) / 100;
  const result = document.getElementById('bmiResult');
  if(!w || !h){ result.style.display='none'; return; }
  const bmi = w / (h*h);
  let category, color;
  if(bmi < 18.5){ category = 'Underweight'; color = '#3aa0ff'; }
  else if(bmi < 25){ category = 'Normal weight'; color = '#16d3a0'; }
  else if(bmi < 30){ category = 'Overweight'; color = '#ffc23d'; }
  else { category = 'Obese'; color = '#ff5c5c'; }
  result.style.display = 'block';
  result.innerHTML = `Your BMI is <strong style="color:${color};">${bmi.toFixed(1)}</strong> — categorized as <strong>${category}</strong>.<br><span style="font-size:.78rem;" class="text-dim">BMI is a screening tool, not a diagnosis. It doesn't account for muscle mass, bone density, or body composition.</span>`;
}

/* ---------------- WATER INTAKE ESTIMATOR ---------------- */
function calcWater(){
  const w = parseFloat(document.getElementById('waterWeight').value);
  const activity = parseFloat(document.getElementById('waterActivity').value);
  const result = document.getElementById('waterResult');
  if(!w){ result.style.display='none'; return; }
  const liters = (w * 0.033 * activity).toFixed(1);
  result.style.display = 'block';
  result.innerHTML = `Estimated daily water intake: <strong style="color:var(--accent);">${liters} liters</strong> (~${Math.round(liters*4.2)} cups).<br><span style="font-size:.78rem;" class="text-dim">General estimate only — needs vary by climate, health conditions, and diet.</span>`;
}

/* ---------------- GLOSSARY ---------------- */
const HEALTH_GLOSSARY = [
  {term:'Genome', def:'The complete set of genetic instructions found in an organism, encoded in DNA.'},
  {term:'CRISPR', def:'A gene-editing technology that allows scientists to precisely add, remove, or alter sections of DNA.'},
  {term:'Clinical Trial', def:'A research study testing a medical intervention (drug, device, or procedure) in human volunteers, typically in phases (I-IV).'},
  {term:'Antibody', def:'A protein produced by the immune system to identify and neutralize foreign substances like bacteria and viruses.'},
  {term:'Biomarker', def:'A measurable indicator (like a blood protein level) used to detect disease, monitor progression, or predict treatment response.'},
  {term:'Generic Drug', def:'A medication that contains the same active ingredient as a brand-name drug, sold after the original patent expires.'},
  {term:'Epidemiology', def:'The study of how diseases spread, who they affect, and how to control them within populations.'},
  {term:'Vaccine', def:'A biological preparation that trains the immune system to recognize and fight a specific pathogen.'},
  {term:'Mutation', def:'A change in a DNA sequence — mutations can be harmless, harmful, or occasionally beneficial.'},
  {term:'Pharmacokinetics', def:'The study of how a drug moves through the body — absorption, distribution, metabolism, and excretion.'}
];
function renderGlossary(){
  const list = document.getElementById('glossaryList');
  list.innerHTML = HEALTH_GLOSSARY.map((g)=>`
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
const HEALTH_TIMELINE = [
  {year:'1796', title:'First vaccine', desc:'Edward Jenner develops the first vaccine, against smallpox, using cowpox material.'},
  {year:'1928', title:'Penicillin discovered', desc:'Alexander Fleming discovers the first true antibiotic, revolutionizing the treatment of infections.'},
  {year:'1953', title:'DNA structure revealed', desc:'Watson, Crick, Franklin and Wilkins describe the double-helix structure of DNA.'},
  {year:'1990', title:'First gene therapy trial', desc:'The first approved human gene therapy trial begins, treating an immune deficiency.'},
  {year:'2003', title:'Human Genome Project completed', desc:'Scientists complete the first full sequencing of the human genome.'},
  {year:'2012', title:'CRISPR-Cas9 gene editing', desc:'Researchers demonstrate CRISPR as a programmable tool for precise gene editing.'},
  {year:'2020', title:'mRNA vaccines deployed', desc:'mRNA-based vaccines are developed and deployed at unprecedented speed during a global pandemic.'},
  {year:'2023', title:'First CRISPR therapy approved', desc:'Regulators approve the first CRISPR-based gene-editing therapy for a genetic blood disorder.'}
];
function renderTimeline(){
  const list = document.getElementById('timelineList');
  list.innerHTML = HEALTH_TIMELINE.map(t=>`
    <div class="timeline-item reveal">
      <div class="tl-year">${t.year}</div>
      <h4>${t.title}</h4>
      <p>${t.desc}</p>
    </div>`).join('');
  initReveal();
}

/* ---------------- QUIZ ---------------- */
const HEALTH_QUIZ = [
  {q:'What does CRISPR allow scientists to do?', options:['Predict the weather','Edit DNA sequences precisely','Compress medical images','Translate languages'], correct:1},
  {q:'What is the role of an antibody?', options:['Store genetic information','Identify and neutralize pathogens','Generate energy in cells','Transmit nerve signals'], correct:1},
  {q:'Clinical trials are typically organized into what?', options:['Grades','Phases','Levels','Tiers'], correct:1},
  {q:'What discovery is Alexander Fleming famous for?', options:['DNA structure','Penicillin','Vaccination','X-rays'], correct:1},
  {q:'A "generic drug" contains...', options:['A different active ingredient','No active ingredient','The same active ingredient as the brand-name version','Only herbal extracts'], correct:2}
];
let quizState = {current:0, score:0};
function renderQuiz(){
  quizState = {current:0, score:0};
  showQuizQuestion();
}
function showQuizQuestion(){
  const box = document.getElementById('quizBox');
  if(quizState.current >= HEALTH_QUIZ.length){
    box.innerHTML = `
      <div class="quiz-result">
        <div class="score">${quizState.score}/${HEALTH_QUIZ.length}</div>
        <p class="text-dim mt-1">${quizState.score === HEALTH_QUIZ.length ? 'Perfect score! You really know your biotech basics. 🏆' : quizState.score >= HEALTH_QUIZ.length/2 ? 'Solid work! Review the sections above to fill the gaps.' : 'Good start — scroll up and explore the topics again!'}</p>
        <button class="btn btn-primary mt-3" onclick="renderQuiz()">Try Again</button>
      </div>`;
    return;
  }
  const q = HEALTH_QUIZ[quizState.current];
  box.innerHTML = `
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${(quizState.current/HEALTH_QUIZ.length)*100}%;"></div></div>
    <div class="quiz-question">${quizState.current+1}. ${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt,i)=>`<button class="quiz-option" onclick="answerQuiz(${i})">${opt}</button>`).join('')}
    </div>`;
}
function answerQuiz(idx){
  const q = HEALTH_QUIZ[quizState.current];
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
  renderDNA();
  loadVitals();
  loadCountryTable();
  renderSystemGrid();
  searchTrials('cancer');
  renderGlossary();
  renderTimeline();
  renderQuiz();
});
