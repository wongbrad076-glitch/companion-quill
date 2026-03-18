const sourcePoem = document.getElementById('sourcePoem');
const analysisBox = document.getElementById('analysis');
const promptsBox = document.getElementById('prompts');
const replyPoem = document.getElementById('replyPoem');
const replyTitle = document.getElementById('replyTitle');
const voiceMode = document.getElementById('voiceMode');
const perspectiveMode = document.getElementById('perspectiveMode');
const lengthMode = document.getElementById('lengthMode');

document.getElementById('analyzeBtn').addEventListener('click', analyzePoem);
document.getElementById('promptBtn').addEventListener('click', buildPrompts);
document.getElementById('draftBtn').addEventListener('click', buildDraft);
document.getElementById('saveBtn').addEventListener('click', saveLocal);
document.getElementById('loadBtn').addEventListener('click', loadLocal);
document.getElementById('copyBtn').addEventListener('click', copyPoem);
document.getElementById('exportBtn').addEventListener('click', exportPoem);
document.getElementById('sampleBtn').addEventListener('click', loadSample);
document.getElementById('clearSourceBtn').addEventListener('click', () => sourcePoem.value = '');

const themeLexicon = {
  love: ['love','heart','kiss','beloved','desire','touch','mouth','skin','embrace','ache','want','longing'],
  grief: ['grief','loss','gone','absence','hollow','hurt','cry','tears','mourning','ghost','miss'],
  time: ['night','midnight','morning','time','years','day','hour','season','winter','summer','again'],
  memory: ['memory','remember','remembered','echo','old','once','used to','before','after'],
  healing: ['heal','mend','soften','breathe','calm','peace','rest','return','recover'],
  conflict: ['fight','anger','rage','break','shatter','wound','sharp','cut','bruise'],
  devotion: ['always','forever','vow','promise','altar','prayer','faith','devotion','stay'],
  nature: ['moon','ocean','sea','river','storm','rain','wind','flower','earth','sky','sun'],
  self: ['mind','soul','body','name','self','mirror','inside','becoming','voice']
};

function sanitize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s'\n-]/g, ' ');
}
function splitWords(text) {
  return sanitize(text).split(/\s+/).filter(Boolean);
}
function detectThemes(text) {
  const words = splitWords(text);
  const joined = ' ' + sanitize(text) + ' ';
  const hits = [];
  Object.entries(themeLexicon).forEach(([theme, tokens]) => {
    let score = 0;
    tokens.forEach(token => {
      if (token.includes(' ')) {
        if (joined.includes(' ' + token + ' ')) score += 2;
      } else {
        score += words.filter(w => w === token).length;
      }
    });
    if (score > 0) hits.push({theme, score});
  });
  hits.sort((a,b) => b.score - a.score);
  return hits.slice(0,4).map(h => h.theme);
}
function detectTone(text) {
  const lower = sanitize(text);
  let tone = [];
  if (/(ache|hurt|loss|gone|ghost|mourning|tears)/.test(lower)) tone.push('sorrowful');
  if (/(love|beloved|kiss|touch|want|desire|mouth|skin)/.test(lower)) tone.push('intimate');
  if (/(moon|river|storm|night|ocean|shadow|sky)/.test(lower)) tone.push('lyrical');
  if (/(break|rage|sharp|cut|bruise|fight)/.test(lower)) tone.push('strained');
  if (/(heal|breathe|peace|soften|rest|return)/.test(lower)) tone.push('hopeful');
  if (tone.length === 0) tone = ['reflective'];
  return [...new Set(tone)].slice(0,3);
}
function detectImagery(text) {
  const categories = [];
  const lower = sanitize(text);
  if (/(moon|sun|sky|stars|night|dawn)/.test(lower)) categories.push('celestial');
  if (/(ocean|river|rain|storm|water|sea)/.test(lower)) categories.push('water');
  if (/(body|skin|mouth|hands|eyes|heart)/.test(lower)) categories.push('embodied');
  if (/(ghost|shadow|echo|grave|haunt)/.test(lower)) categories.push('haunted');
  if (/(flower|earth|tree|wind|stone)/.test(lower)) categories.push('earthbound');
  return categories.length ? categories : ['interior / emotional'];
}
function emotionalWeather(themes, tones) {
  const map = {
    love: 'a current of attachment still looking for a place to land',
    grief: 'a bruise that keeps lighting up when touched',
    time: 'the feeling that something is moving even while standing still',
    memory: 'echoes pressing against the present tense',
    healing: 'the room opening a window after a long winter',
    conflict: 'static under the language',
    devotion: 'a vow trying to survive weather',
    nature: 'emotion translated into landscape',
    self: 'an inward mirror asking for honesty'
  };
  const pieces = themes.map(t => map[t]).filter(Boolean);
  if (tones.includes('hopeful')) pieces.push('a small ember of return');
  return pieces.slice(0,3).join('; ') || 'an inward movement toward understanding';
}
function analyzePoem() {
  const text = sourcePoem.value.trim();
  if (!text) {
    analysisBox.innerHTML = '<p class="muted">Paste a poem first.</p>';
    return;
  }
  const themes = detectThemes(text);
  const tones = detectTone(text);
  const imagery = detectImagery(text);
  const lines = text.split(/\n+/).filter(Boolean);
  const lineLength = Math.round(splitWords(text).length / Math.max(lines.length,1));
  const structure = lineLength > 10 ? 'long-breathed and flowing' : 'compressed and close to the chest';
  analysisBox.innerHTML = `
    <h3>Reading</h3>
    <p><strong>Primary themes:</strong> ${themes.join(', ') || 'reflection'}</p>
    <p><strong>Tone:</strong> ${tones.join(', ')}</p>
    <p><strong>Imagery field:</strong> ${imagery.join(', ')}</p>
    <p><strong>Movement:</strong> The poem feels ${structure}, with language that leans toward ${tones[0] || 'reflection'}.</p>
    <p><strong>Emotional weather:</strong> ${emotionalWeather(themes, tones)}.</p>
    <p><strong>Possible reply doors:</strong> Answer what was left unsaid, speak from the other side of the memory, or write into the place where pain and tenderness touch.</p>
  `;
}
function promptTemplates(themes, voice, perspective) {
  const lead = {
    tender: 'Write as if the heart is finally speaking without armor.',
    reflective: 'Write as if you have sat with the poem long enough to understand what it asked of you.',
    reconciling: 'Write as if a bridge is still possible, even if it must be built word by word.',
    mysterious: 'Write through symbols, moonlight, weather, and dream-logic rather than explanation.',
    strong: 'Write with clear boundaries, clean feeling, and dignity.'
  }[voice];
  const angle = {
    first: 'Let the poem begin from your interior world using “I.”',
    second: 'Answer the speaker directly using “you.”',
    braided: 'Move between “I,” “you,” and “we” to show distance and connection.'
  }[perspective];
  const themeLines = [
    themes.includes('love') ? 'Name what still draws you close, even now.' : 'Name what still matters.',
    themes.includes('grief') ? 'Let one image carry the ache instead of explaining it.' : 'Let one image carry the feeling.',
    themes.includes('memory') ? 'Revisit a memory, but show how it feels from your side.' : 'Show a scene rather than only a conclusion.',
    themes.includes('healing') ? 'End with a gesture of softening, breath, or return.' : 'Let the ending open instead of closing hard.'
  ];
  return [lead, angle, ...themeLines];
}
function buildPrompts() {
  const text = sourcePoem.value.trim();
  if (!text) {
    promptsBox.innerHTML = '<p class="muted">Read a poem first.</p>';
    return;
  }
  const themes = detectThemes(text);
  const prompts = promptTemplates(themes, voiceMode.value, perspectiveMode.value);
  promptsBox.innerHTML = `
    <h3>Prompt Lanterns</h3>
    <ul class="prompt-list">
      ${prompts.map(p => `<li>${p}</li>`).join('')}
    </ul>
  `;
}
function pickImage(themes) {
  if (themes.includes('nature')) return 'moonlight on black water';
  if (themes.includes('grief')) return 'a room full of echoes';
  if (themes.includes('love')) return 'warm hands in the dark';
  if (themes.includes('memory')) return 'dust caught in late light';
  return 'a candle burning in a quiet room';
}
function buildDraft() {
  const text = sourcePoem.value.trim();
  if (!text) {
    replyPoem.value = 'Paste and read a poem first.';
    return;
  }
  const themes = detectThemes(text);
  const image = pickImage(themes);
  const perspective = perspectiveMode.value;
  const length = lengthMode.value;
  const voice = voiceMode.value;
  let opener = {
    first: 'I kept turning your words over like small relics in my hands,',
    second: 'You left your words here like a door half open,',
    braided: 'Between what I felt and what you meant, we left a light burning,'
  }[perspective];
  let center = {
    tender: 'and somewhere inside them I found the softer truth I had been avoiding.',
    reflective: 'and in their shadow I could finally hear what my own silence was saying.',
    reconciling: 'and instead of answering with distance, I want to answer with reach.',
    mysterious: 'and they moved through me like smoke, like tide, like a dream that knew my name.',
    strong: 'and I answered them standing upright, without disappearing from myself.'
  }[voice];
  let stanza1 = `${opener}
${center}
I return to the image of ${image},
trying to say what lived in me while I was quiet.`;
  let stanza2 = `There was always more here than wound.
There was weather, and waiting,
and the shape of a feeling learning how to speak
without begging, without hiding.`;
  let stanza3 = `So this is my companion piece:
not an argument with your poem,
but a hand laid beside it,
a small honest flame answering flame.`;
  let poem = [stanza1, stanza2];
  if (length !== 'short') poem.push(stanza3);
  if (length === 'long') {
    poem.push(`If you hear me in this,
hear not only the ache,
but the part of me still willing
to make language into shelter.`);
  }
  replyTitle.value = 'Companion Piece';
  replyPoem.value = poem.join('\n\n');
}
function saveLocal() {
  localStorage.setItem('cq_source', sourcePoem.value);
  localStorage.setItem('cq_title', replyTitle.value);
  localStorage.setItem('cq_reply', replyPoem.value);
  localStorage.setItem('cq_voice', voiceMode.value);
  localStorage.setItem('cq_perspective', perspectiveMode.value);
  localStorage.setItem('cq_length', lengthMode.value);
  alert('Saved on this device.');
}
function loadLocal() {
  sourcePoem.value = localStorage.getItem('cq_source') || '';
  replyTitle.value = localStorage.getItem('cq_title') || '';
  replyPoem.value = localStorage.getItem('cq_reply') || '';
  voiceMode.value = localStorage.getItem('cq_voice') || 'tender';
  perspectiveMode.value = localStorage.getItem('cq_perspective') || 'first';
  lengthMode.value = localStorage.getItem('cq_length') || 'short';
  alert('Loaded saved work.');
}
async function copyPoem() {
  try {
    await navigator.clipboard.writeText((replyTitle.value ? replyTitle.value + '\n\n' : '') + replyPoem.value);
    alert('Copied to clipboard.');
  } catch {
    alert('Copy failed on this browser. You can still select and copy manually.');
  }
}
function exportPoem() {
  const title = (replyTitle.value || 'companion-piece').trim();
  const safe = title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const content = `${title}\n\n${replyPoem.value}\n`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safe || 'companion-piece'}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
function loadSample() {
  sourcePoem.value = `I left a candle in the window of the mind,
not for rescue,
but so the dark would have a contour.

You wrote the night as if it could listen.
I read it twice,
and something in me stopped pretending
it had never trembled.`;
}
