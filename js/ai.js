/* ============================================================
   ARTIFICIAL INTELLIGENCE — PAGE LOGIC
   ============================================================ */

/* ---------------- NEURAL BACKGROUND PARTICLES ---------------- */
function initNeuralBg(){
  const bg = document.getElementById('neuralBg');
  if(!bg) return;
  for(let i=0;i<14;i++){
    const node = document.createElement('div');
    node.className = 'neural-node';
    const size = 4 + Math.random()*8;
    node.style.width = size+'px';
    node.style.height = size+'px';
    node.style.left = Math.random()*100+'%';
    node.style.top = Math.random()*100+'%';
    node.style.animationDelay = (Math.random()*3)+'s';
    bg.appendChild(node);
  }
  for(let i=0;i<8;i++){
    const line = document.createElement('div');
    line.className = 'neural-line';
    line.style.width = (60+Math.random()*200)+'px';
    line.style.left = Math.random()*100+'%';
    line.style.top = Math.random()*100+'%';
    line.style.transform = `rotate(${Math.random()*360}deg)`;
    line.style.animationDelay = (Math.random()*4)+'s';
    bg.appendChild(line);
  }
}

/* ---------------- NEURAL NETWORK DIAGRAM ---------------- */
const NN_LAYERS = [
  {label:'Input', count:4},
  {label:'Hidden 1', count:6},
  {label:'Hidden 2', count:6},
  {label:'Hidden 3', count:4},
  {label:'Output', count:2}
];
function renderNNDiagram(){
  const el = document.getElementById('nnDiagram');
  el.innerHTML = NN_LAYERS.map((layer, li)=>`
    <div class="nn-layer">
      <div style="display:flex; flex-direction:column; gap:14px;">
        ${Array.from({length:layer.count}).map((_,ni)=>`<div class="nn-neuron" data-layer="${li}" data-n="${ni}"></div>`).join('')}
      </div>
      <div class="nn-layer-label">${layer.label}</div>
    </div>`).join('');
}
function activateNN(){
  const neurons = document.querySelectorAll('.nn-neuron');
  const maxLayer = NN_LAYERS.length - 1;
  neurons.forEach(n => n.classList.remove('active'));
  for(let l=0; l<=maxLayer; l++){
    setTimeout(()=>{
      document.querySelectorAll(`.nn-neuron[data-layer="${l}"]`).forEach(n=>{
        if(Math.random() > 0.25) n.classList.add('active');
      });
      if(l>0){
        document.querySelectorAll(`.nn-neuron[data-layer="${l-1}"]`).forEach(n=> n.classList.remove('active'));
      }
    }, l * 350);
  }
  setTimeout(()=>{
    document.querySelectorAll(`.nn-neuron[data-layer="${maxLayer}"]`).forEach(n=> n.classList.remove('active'));
  }, (maxLayer+1)*350 + 600);
}

/* ---------------- BRANCHES OF AI ---------------- */
const AI_BRANCHES = [
  {icon:'🧠', name:'Machine learning'},
  {icon:'💬', name:'Natural language processing'},
  {icon:'👁️', name:'Computer vision'},
  {icon:'🤖', name:'Robotics'},
  {icon:'🎮', name:'Reinforcement learning'},
  {icon:'🕸️', name:'Neural network'},
  {icon:'🎨', name:'Generative artificial intelligence'},
  {icon:'🧩', name:'Expert system'},
  {icon:'📊', name:'Deep learning'},
  {icon:'🗣️', name:'Speech recognition'},
  {icon:'🧬', name:'Evolutionary algorithm'},
  {icon:'⚖️', name:'AI alignment'}
];
function renderBranchGrid(){
  const grid = document.getElementById('branchGrid');
  grid.innerHTML = AI_BRANCHES.map(t=>`
    <div class="topic-card reveal" onclick="openWikiModal('${t.name.replace(/'/g,"\\'")}')">
      <div class="tc-icon">${t.icon}</div>
      <h5>${t.name}</h5>
    </div>`).join('');
  initReveal();
}

/* ---------------- LIVE AI DISCUSSIONS (Hacker News search via Algolia) ---------------- */
async function loadAIDiscussions(){
  const el = document.getElementById('aiDiscussions');
  el.innerHTML = `<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>`;
  try{
    const data = await fetchJSON('https://hn.algolia.com/api/v1/search_by_date?query=AI%20OR%20artificial%20intelligence%20OR%20LLM&tags=story&hitsPerPage=5');
    el.innerHTML = data.hits.map((s,i)=>`
      <a class="feed-item" href="${s.url || `https://news.ycombinator.com/item?id=${s.objectID}`}" target="_blank" rel="noopener">
        <span class="feed-rank">${i+1}</span>
        <div>
          <h4>${s.title}</h4>
          <div class="feed-meta"><span>▲ ${s.points||0}</span><span>💬 ${s.num_comments||0}</span><span>${new Date(s.created_at).toLocaleDateString()}</span></div>
        </div>
      </a>`).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Couldn't load discussions. Try refreshing.</p>`;
  }
}

/* ---------------- ARXIV PAPERS ---------------- */
async function loadArxivPapers(){
  const el = document.getElementById('arxivFeed');
  el.innerHTML = `<div class="skeleton skel-card"></div><div class="skeleton skel-card"></div>`;
  try{
    const res = await fetch('https://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results=5');
    const text = await res.text();
    const xml = new DOMParser().parseFromString(text, 'text/xml');
    const entries = Array.from(xml.querySelectorAll('entry')).slice(0,5);
    el.innerHTML = entries.map((e,i)=>{
      const title = e.querySelector('title')?.textContent.trim().replace(/\s+/g,' ') || 'Untitled';
      const link = e.querySelector('id')?.textContent.trim() || '#';
      const published = e.querySelector('published')?.textContent.slice(0,10) || '';
      const authors = Array.from(e.querySelectorAll('author name')).slice(0,2).map(a=>a.textContent).join(', ');
      return `<a class="feed-item" href="${link}" target="_blank" rel="noopener">
        <span class="feed-rank">${i+1}</span>
        <div>
          <h4>${title}</h4>
          <div class="feed-meta"><span>${authors}${entries.length>2?' et al.':''}</span><span>${published}</span></div>
        </div>
      </a>`;
    }).join('');
  }catch(err){
    el.innerHTML = `<p class="text-dim">Couldn't load arXiv papers. Try refreshing.</p>`;
  }
}

/* ---------------- HUMAN OR AI GAME ---------------- */
const CLASSIFIER_ITEMS = [
  {text:"The mitochondria is the powerhouse of the cell, generating ATP through cellular respiration.", source:'human', explain:'A textbook-style sentence — could be human or AI, but this exact phrasing is a famous human-written textbook line.'},
  {text:"In the bustling city of tomorrow, autonomous vehicles glide silently through streets bathed in the soft glow of neon, embodying humanity's boundless ambition.", source:'ai', explain:'Notice the flowery, generic imagery and slightly overwrought phrasing — common in AI-generated creative writing.'},
  {text:"omg i can't believe the bus was 20 mins late AGAIN today lol just my luck 😂", source:'human', explain:'Casual typos, slang, and emoji are still harder for typical AI text generators to produce naturally.'},
  {text:"It is important to note that, while there are many factors to consider, the answer ultimately depends on individual circumstances and goals.", source:'ai', explain:'Hedging, generic caveats, and "it is important to note" are classic AI filler phrasing.'},
  {text:"Honestly? Just don't overthink it. Pick whichever one feels right and adjust later if it doesn't work.", source:'human', explain:'Short, direct, opinionated advice with conversational rhythm reads more human — though AI can mimic this too.'}
];
let classifierIdx = 0;
function nextClassifierItem(){
  classifierIdx = (classifierIdx + 1) % CLASSIFIER_ITEMS.length;
  document.getElementById('classifierText').textContent = CLASSIFIER_ITEMS[classifierIdx].text;
  document.getElementById('classifierResult').textContent = '';
}
function classifierGuess(choice){
  const item = CLASSIFIER_ITEMS[classifierIdx];
  const result = document.getElementById('classifierResult');
  const correct = choice === item.source;
  result.innerHTML = `${correct ? '✅ ' : '❌ '} This was likely <strong>${item.source === 'ai' ? 'AI-generated' : 'human-written'}</strong>. ${item.explain}`;
}

/* ---------------- CONCEPT EXPLAINER CHAT ---------------- */
const AI_CONCEPTS = {
  'overfitting': 'Overfitting happens when a model learns the training data too well — including its noise and quirks — so it performs great on training data but poorly on new, unseen data.',
  'underfitting': 'Underfitting happens when a model is too simple to capture the underlying pattern in the data, performing poorly on both training and new data.',
  'transformer': 'A transformer is a neural network architecture that uses "attention" to weigh the importance of different words in a sequence — it powers most modern large language models.',
  'gradient descent': 'Gradient descent is an optimization algorithm that repeatedly adjusts a model\'s parameters in the direction that reduces error the most, like walking downhill to find a valley.',
  'attention': 'Attention is a mechanism that lets a model focus on the most relevant parts of its input when producing each part of its output — central to transformer models.',
  'tokenization': 'Tokenization is the process of breaking text into smaller pieces (tokens) — words, subwords, or characters — that a language model can process numerically.',
  'embedding': 'An embedding is a way of representing words, images, or other data as lists of numbers (vectors) so that similar items end up close together in that numerical space.',
  'backpropagation': 'Backpropagation is the algorithm used to train neural networks — it calculates how much each weight contributed to the error and adjusts weights accordingly.',
  'hallucination': 'In AI, a "hallucination" is when a model generates confident-sounding but factually incorrect or fabricated information.',
  'fine-tuning': 'Fine-tuning is the process of taking a pre-trained model and continuing its training on a smaller, specific dataset to adapt it to a particular task.'
};
async function sendChat(){
  const input = document.getElementById('chatInput');
  const body = document.getElementById('chatBody');
  const q = input.value.trim();
  if(!q) return;
  body.innerHTML += `<div class="chat-bubble user">${q}</div>`;
  input.value = '';
  body.scrollTop = body.scrollHeight;

  const loadingId = 'loading-' + Date.now();
  body.innerHTML += `<div class="chat-bubble ai" id="${loadingId}">Thinking...</div>`;
  body.scrollTop = body.scrollHeight;

  const lower = q.toLowerCase();
  let answer = null;
  for(const key in AI_CONCEPTS){
    if(lower.includes(key)){ answer = AI_CONCEPTS[key]; break; }
  }

  setTimeout(async ()=>{
    const el = document.getElementById(loadingId);
    if(answer){
      el.innerHTML = `${answer}`;
    }else{
      // try wikipedia as fallback
      try{
        const term = q.replace(/what is|explain|define|\?/gi,'').trim();
        const data = await fetchJSON(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term)}`);
        el.innerHTML = `${data.extract ? data.extract.split('. ').slice(0,2).join('. ') + '.' : "I don't have a definition for that term yet — try one of: overfitting, transformer, attention, tokenization, embedding, backpropagation, hallucination, fine-tuning, gradient descent, underfitting."}`;
      }catch(e){
        el.innerHTML = `I don't have a definition for that yet — try asking about: overfitting, transformer, attention, embedding, backpropagation, hallucination, fine-tuning, or gradient descent.`;
      }
    }
    body.scrollTop = body.scrollHeight;
  }, 500);
}

/* ---------------- GLOSSARY ---------------- */
const AI_GLOSSARY = [
  {term:'Algorithm', def:'A precise, step-by-step set of instructions for solving a problem or completing a task.'},
  {term:'Large Language Model (LLM)', def:'A type of AI model trained on vast amounts of text, capable of understanding and generating human-like language.'},
  {term:'Training Data', def:'The dataset used to teach a machine learning model — the quality and diversity of this data heavily influences model behavior.'},
  {term:'Parameter', def:'A numerical value inside a model (like a weight) that is adjusted during training — modern LLMs have billions of parameters.'},
  {term:'Inference', def:'The process of using a trained model to make predictions or generate outputs on new data.'},
  {term:'Prompt', def:'The input text given to a language model to elicit a response — prompt design ("prompt engineering") significantly affects output quality.'},
  {term:'Generative AI', def:'AI systems capable of creating new content — text, images, audio, or video — rather than just classifying or predicting.'},
  {term:'Bias (in AI)', def:'Systematic, unfair skew in a model\'s outputs, often originating from imbalances or prejudices present in its training data.'},
  {term:'Multimodal Model', def:'An AI model that can process and generate multiple types of data — such as text, images, and audio — together.'},
  {term:'AGI (Artificial General Intelligence)', def:'A hypothetical future AI with human-level (or greater) ability to understand, learn, and apply knowledge across virtually any task.'}
];
function renderGlossary(){
  const list = document.getElementById('glossaryList');
  list.innerHTML = AI_GLOSSARY.map((g)=>`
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
const AI_TIMELINE = [
  {year:'1950', title:'The Turing Test', desc:'Alan Turing proposes a test for whether a machine can exhibit intelligent behavior indistinguishable from a human.'},
  {year:'1956', title:'"Artificial Intelligence" coined', desc:'The term is coined at the Dartmouth Workshop, marking AI as a formal field of study.'},
  {year:'1997', title:'Deep Blue beats Kasparov', desc:'IBM\'s chess computer defeats the reigning world chess champion in a landmark match.'},
  {year:'2012', title:'Deep learning breakthrough', desc:'A deep neural network dramatically outperforms previous methods on the ImageNet image recognition challenge.'},
  {year:'2016', title:'AlphaGo defeats Lee Sedol', desc:'DeepMind\'s AlphaGo beats a world champion at Go, a game once thought too complex for computers.'},
  {year:'2017', title:'The Transformer architecture', desc:'The "Attention Is All You Need" paper introduces transformers, the architecture behind modern LLMs.'},
  {year:'2022', title:'ChatGPT launches', desc:'A conversational AI model brings generative AI to mainstream public attention almost overnight.'},
  {year:'2020s', title:'Multimodal & agentic AI', desc:'Models that combine text, images, audio, and the ability to use tools and take actions become widespread.'}
];
function renderTimeline(){
  const list = document.getElementById('timelineList');
  list.innerHTML = AI_TIMELINE.map(t=>`
    <div class="timeline-item reveal">
      <div class="tl-year">${t.year}</div>
      <h4>${t.title}</h4>
      <p>${t.desc}</p>
    </div>`).join('');
  initReveal();
}

/* ---------------- QUIZ ---------------- */
const AI_QUIZ = [
  {q:'What does "LLM" stand for?', options:['Large Language Model','Limited Logic Machine','Linear Learning Method','Live Learning Model'], correct:0},
  {q:'Which learning type uses labeled examples to train a model?', options:['Unsupervised learning','Reinforcement learning','Supervised learning','Transfer learning'], correct:2},
  {q:'What architecture underlies most modern large language models?', options:['Convolutional Neural Network','Transformer','Decision Tree','Support Vector Machine'], correct:1},
  {q:'What is it called when an AI confidently states false information?', options:['Overfitting','Hallucination','Tokenization','Gradient Descent'], correct:1},
  {q:'What algorithm is commonly used to train neural networks by adjusting weights?', options:['Backpropagation','Bubble sort','Binary search','Quicksort'], correct:0}
];
let quizState = {current:0, score:0};
function renderQuiz(){
  quizState = {current:0, score:0};
  showQuizQuestion();
}
function showQuizQuestion(){
  const box = document.getElementById('quizBox');
  if(quizState.current >= AI_QUIZ.length){
    box.innerHTML = `
      <div class="quiz-result">
        <div class="score">${quizState.score}/${AI_QUIZ.length}</div>
        <p class="text-dim mt-1">${quizState.score === AI_QUIZ.length ? 'Perfect score! You really know your AI fundamentals. 🏆' : quizState.score >= AI_QUIZ.length/2 ? 'Solid work! Review the sections above to fill the gaps.' : 'Good start — scroll up and explore the topics again!'}</p>
        <button class="btn btn-primary mt-3" onclick="renderQuiz()">Try Again</button>
      </div>`;
    return;
  }
  const q = AI_QUIZ[quizState.current];
  box.innerHTML = `
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${(quizState.current/AI_QUIZ.length)*100}%;"></div></div>
    <div class="quiz-question">${quizState.current+1}. ${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt,i)=>`<button class="quiz-option" onclick="answerQuiz(${i})">${opt}</button>`).join('')}
    </div>`;
}
function answerQuiz(idx){
  const q = AI_QUIZ[quizState.current];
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
  initNeuralBg();
  renderNNDiagram();
  renderBranchGrid();
  loadAIDiscussions();
  loadArxivPapers();
  document.getElementById('classifierText').textContent = CLASSIFIER_ITEMS[0].text;
  renderGlossary();
  renderTimeline();
  renderQuiz();
});
