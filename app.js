const C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', T='_ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const double={ㄱ:'ㄲ',ㄷ:'ㄸ',ㅂ:'ㅃ',ㅈ:'ㅉ',ㅅ:'ㅆ',ㅏ:'ㅑ',ㅓ:'ㅕ',ㅗ:'ㅛ',ㅜ:'ㅠ',ㅐ:'ㅒ',ㅔ:'ㅖ'};
const joins={'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ','ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'};
function compose(raw,auto){
  const s=[];
  for(let i=0;i<raw.length;i++){
    const {k,t}=raw[i];
    if(auto&&V.includes(k)&&(!i||raw[i-1].k===' '))s.push('ㅇ');
    const prev=s.at(-1);
    if(prev===k&&double[k]&&t-raw[i-1].t<300)s[s.length-1]=double[k];
    else if(V.includes(k)&&joins[prev+k])s[s.length-1]=joins[prev+k];
    else s.push(k);
  }
  let out='';
  for(let i=0;i<s.length;){
    const c=s[i++];
    if(!C.includes(c)||!V.includes(s[i])){out+=c;continue}
    const v=s[i++];let f=0;
    if(T.indexOf(s[i])>0&&!V.includes(s[i+1])){
      const a=s[i++],pair=joins[a+s[i]];f=T.indexOf(a);
      if(pair&&!V.includes(s[i+1])){f=T.indexOf(pair);i++}
    }
    out+=String.fromCharCode(44032+588*C.indexOf(c)+28*V.indexOf(v)+f);
  }
  return out;
}
if(typeof module!=='undefined')module.exports=compose;

const BIG16 = [
  {c:'0', label:'ㄱㅋ', v:false}, {c:'1', label:'ㄴㄹ', v:false}, {c:'8', label:'ㅏ', v:true}, {c:'9', label:'ㅓ', v:true},
  {c:'2', label:'ㄷㅌ', v:false}, {c:'3', label:'ㅁㅂ', v:false}, {c:'a', label:'ㅗ', v:true}, {c:'b', label:'ㅜ', v:true},
  {c:'4', label:'ㅅㅈ', v:false}, {c:'6', label:'ㅇ',   v:false}, {c:'c', label:'ㅡ', v:true}, {c:'d', label:'ㅣ', v:true},
  {c:'5', label:'ㅊㅍ', v:false}, {c:'7', label:'ㅎ',   v:false}, {c:'e', label:'ㅐ', v:true}, {c:'f', label:'ㅔ', v:true}
];


function currentText() {
  if (mode === 'big16') {
    const words = committed.map(item => item.word);
    const preview = direct ? directText() : cands[0] || (code ? '·'.repeat(code.length) : '');
    return [...words, ...(preview ? [preview] : [])].join(' ');
  }
  return text;
}


function stats() {
  const ms = start === null ? 0 : (end ?? performance.now()) - start;
  $('elapsed').textContent = (ms / 1000).toFixed(1);
  $('taps').textContent = press;
  $('extra').textContent = del;
  const cur = currentText().replace(/ /g, '');
  $('rate').textContent = ms > 0 ? Math.round(cur.length * 60000 / ms) : '–';
}

function draw() {
  const cur = currentText();
  const goal = sentences[idx];
  const box = $('typed');
  box.replaceChildren();
  const curSpan = document.createElement('span');
  curSpan.className = 'cur';
  if (mode === 'big16' && !direct && code && cands[0] && end === null) {
    const head = committed.map(x => x.word).join(' ');
    const prefix = head ? head + ' ' : '';
    const w = cands[0];
    let used = 0, typedChars = 0;
    for (const ch of w) {
      used += encode16(ch).length || 1;
      if (used > code.length) break;
      typedChars++;
    }
    curSpan.textContent = prefix + w.slice(0, typedChars);
    box.append(curSpan);
    if (typedChars < w.length) {
      const g = document.createElement('span');
      g.className = 'ghost';
      g.textContent = w.slice(typedChars);
      box.append(g);
    }
  } else {
    const trailingSpace = mode === 'big16' && committed.length && !code && !direct && end === null ? ' ' : '';
    curSpan.textContent = cur + trailingSpace;
    box.append(curSpan);
  }
  box.scrollTop = box.scrollHeight;
  box.classList.toggle('bad', cur.length > 1 && !goal.startsWith(cur.slice(0, -1)));
  $('state').textContent = end !== null ? '완료!' : direct ? '직접 입력 중' : (start === null ? '준비' : '입력 중');
  historyLine(); renderCands(); stats();
}

function renderCands() {
  const box = $('cands');
  box.replaceChildren();
  if (direct) { box.textContent = '단모음으로 입력 → 확정하면 16키로 복귀'; return; }
  if (mode !== 'big16') {
    const s = document.createElement('span');
    s.textContent = '양손 엄지로 빠르게 입력 · ⌫ 길게 누르면 연속 삭제';
    box.append(s);
    return;
  }
  if (!cands.length) {
    if (!code && nextCands.length) {
      nextCands.forEach(w => {
        const b = document.createElement('button');
        b.textContent = '→ ' + w;
        b.onpointerdown = e => { e.preventDefault(); acceptWord(w, [w], 'next', e); };
        box.append(b);
      });
      return;
    }
    const s = document.createElement('span');
    s.textContent = (code ? '후보 없음 · 직접 입력으로 전환하세요' : '첫 후보는 스페이스로 확정해요');
    box.append(s);
    return;
  }
  cands.forEach((w, i) => {
    const b = document.createElement('button');
    b.textContent = w;
    if (i === 0) b.className = 'top';
    b.onpointerdown = e => { e.preventDefault(); acceptWord(w, [w], 'chip', e); };
    box.append(b);
  });
}


const SPLIT16 = {
  'ㄲ':'ㄱㄱ','ㄸ':'ㄷㄷ','ㅃ':'ㅂㅂ','ㅆ':'ㅅㅅ','ㅉ':'ㅈㅈ',
  'ㅑ':'ㅏㅏ','ㅒ':'ㅐㅐ','ㅕ':'ㅓㅓ','ㅖ':'ㅔㅔ','ㅛ':'ㅗㅗ','ㅠ':'ㅜㅜ',
  'ㅘ':'ㅗㅏ','ㅙ':'ㅗㅐ','ㅚ':'ㅗㅣ','ㅝ':'ㅜㅓ','ㅞ':'ㅜㅔ','ㅟ':'ㅜㅣ','ㅢ':'ㅡㅣ',
  'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'
};
const K2C16 = Object.fromEntries(BIG16.flatMap(g => [...g.label].map(ch => [ch, g.c])));
function encode16(word) {
  let out = '';
  for (const ch of word) {
    const cp = ch.charCodeAt(0) - 44032;
    if (cp < 0 || cp >= 11172) return '';
    const c = C[Math.floor(cp / 588)], v = V[Math.floor((cp % 588) / 28)], t = T[cp % 28].trim();
    for (const k of c + v + t) for (const s of (SPLIT16[k] || k)) out += (K2C16[s] || '');
  }
  return out;
}


function pressBig12(k, e) {
  if (end !== null) return;
  const now = performance.now();
  if (start === null && k === '⌫') return;
  hit(k, e, now, committed.length);

  if (k === '⌫') {
    del++;
    nextCands = [];

    if (code) {
      code = code.slice(0, -1);
      cands = [];
      predict();
    } else if (committed.length) {

      const prev = committed.pop();
      if (prev.code) {
        code = prev.code;
        cands = [prev.word, ...prev.cands.filter(w => w !== prev.word)];
      }
    }
    draw();
  } else if (k === ' ') {
    if (cands[0]) acceptWord(cands[0], encode16(cands[0]) === code ? cands.slice(0, 4) : [cands[0]], 'space', e, now);
    else draw();
  } else {
    code += k;
    cands = []; nextCands = [];
    draw();
    predict();
  }
}

function pressJamo(k, e, now = performance.now()) {
  if (end !== null) return;
  if (start === null && k === '⌫') return;
  hit(k, e, now, baseWords);
  if (k === '⌫') { if (raw.pop()?.k === ' ') baseWords--; del++; }
  else { raw.push({ k, t: now }); if (k === ' ') baseWords++; }
  text = compose(raw, false);
  checkDone(now);
  draw();
}

function attachRepeat(b, fn) {
  let delay, repeat;
  const stop = () => { clearTimeout(delay); clearInterval(repeat); b.classList.remove('down'); };
  b.onpointerdown = e => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    b.classList.add('down');
    fn(e);
    delay = setTimeout(() => { repeat = setInterval(() => { if (end === null) fn(); else stop(); }, 75); }, 340);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop;
}

function directText() {
  return direct.parts.map(part => compose(part, false)).join('');
}

function openDirect() {
  if (end !== null) return;
  const now = performance.now();

  const seed = cands[0] && encode16(cands[0]) === code ? cands[0] : '';
  const parts = [...seed].map(ch => {
    const cp = ch.charCodeAt(0) - 44032;
    return [...(C[Math.floor(cp / 588)] + V[Math.floor(cp % 588 / 28)] + (T[cp % 28] === '_' ? '' : T[cp % 28]))]
      .map((k, i) => ({ k, t: i * 500 - 3000 }));
  });
  direct = { parts: parts.length ? parts : [[]], code, cands };
  hit('직접', null, now, committed.length);

  code = ''; cands = []; nextCands = [];

  renderPad(); draw();
}

function leaveDirect(cancel) {
  const state = direct;
  const word = directText();
  direct = null;
  if (cancel) { code = state.code; cands = state.cands; }
  renderPad();
  if (!cancel && word) commitBig12(word, [word], performance.now());
  else draw();
}

function pressDirect(k, e) {
  if (!direct || end !== null) return;
  const now = performance.now();
  hit(k, e, now, committed.length);
  const parts = direct.parts;
  if (k === ' ') { leaveDirect(false); return; }
  if (k === '음절') {
    if (parts.at(-1).length) parts.push([]);
  } else if (k === '⌫') {
    if (!parts.at(-1).length && parts.length > 1) parts.pop();
    parts.at(-1).pop(); del++;
  } else parts.at(-1).push({k, t:now});
  draw();
}

function renderSamsung(pad) {
  const editing = !!direct;
  const input = editing ? pressDirect : pressJamo;
  pad.className = 'pad samsung';
  const add = (k, x, y, w, h = 130, label = k, action = null) => {
    const b = document.createElement('button');
    b.style.cssText = `left:${x/10.8}%;top:${y/8.16}%;width:${w/10.8}%;height:${h/8.16}%`;
    b.textContent = label;
    b.className = V.includes(k) ? 'v' : /^[가-힣0-9 ]|⌫/.test(k) ? 'fn' : '';
    if (action) b.onclick = action;
    else if (k === '⌫') attachRepeat(b, e => input(k, e));
    else {
      b.onpointerdown = e => { e.preventDefault(); b.classList.add('down'); input(k, e); };
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => b.classList.remove('down');
      b.onclick = e => { if (e.detail === 0) input(k); };
    }
    pad.append(b);
  };
  if (!editing) [...'1234567890'].forEach((k,i) => add(k, 23+i*105, 0, 89, 108));
  else {

    add('음절', 23, 0, 365, 108, '음절 끊기');
    [...'ㄲㄸㅃㅆㅉ'].forEach((k,i) => add(k, 412+i*130, 0, 116, 108));
  }
  [...'ㅂㅈㄷㄱㅅㅗㅐㅔ'].forEach((k,i) => add(k,23+i*131.25,146,115.25));
  [...'ㅁㄴㅇㄹㅎㅓㅏㅣ'].forEach((k,i) => add(k,23+i*131.25,314,115.25));
  [...'ㅋㅌㅊㅍㅜㅡ'].forEach((k,i) => add(k,128+i*131.25,482,115.25));
  add('⌫',932,482,125);
  if (editing) {
    add('취소',23,650,330,130,'취소',() => leaveDirect(true));
    add(' ',377,650,680,130,'어절 확정');
  } else {
    add(',',272,650,89); add(' ',377,650,417,130,'스페이스');
    add('.',811,650,88); add('다음',916,650,141,130,'다음',next);
  }
}

function renderPad() {
  const pad = $('pad');
  pad.replaceChildren();
  pad.className = 'pad ' + mode;
  if (direct || mode === 'samsung') { renderSamsung(pad); return; }

  if (mode === 'big16') {
    for (const item of BIG16) {
      const b = document.createElement('button');
      b.textContent = item.label;
      if (item.v) b.className = 'v';
      b.onpointerdown = e => { e.preventDefault(); b.classList.add('down'); pressBig12(item.c, e); };
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => b.classList.remove('down');
      pad.append(b);
    }
    const delBtn = document.createElement('button');
    delBtn.textContent = '⌫'; delBtn.className = 'fn';
    attachRepeat(delBtn, e => pressBig12('⌫', e));
    pad.append(delBtn);

    const sp = document.createElement('button');
    sp.textContent = '스페이스 · 확정'; sp.className = 'fn sp';
    sp.onpointerdown = e => { e.preventDefault(); sp.classList.add('down'); pressBig12(' ', e); };
    sp.onpointerup = sp.onpointercancel = sp.onpointerleave = () => sp.classList.remove('down');
    pad.append(sp);

    const nx = document.createElement('button');
    nx.textContent = '직접 입력'; nx.className = 'fn';
    nx.onclick = openDirect;
    pad.append(nx);
    return;
  }


  const home = new Set(['ㅇ','ㄱ','ㄴ','ㅓ','ㅏ','ㅣ']);
  const optRows = [
    ['ㅂ','ㄷ','ㅈ','ㅎ','ㅐ','ㅗ','ㅔ'],
    ['ㅁ','ㄴ','ㅇ','ㄱ','ㅓ','ㅏ','ㅣ'],
    ['ㅍ','ㅌ','ㄹ','ㅅ','ㅜ','ㅡ','⌫'],
    ['ㅋ','ㅊ',' ','다음']
  ];
  for (const row of optRows) {
    for (const k of row) {
      const b = document.createElement('button');
      if (k === '다음') {
        b.textContent = '다음'; b.className = 'fn'; b.style.gridColumn = 'span 2';
        b.onclick = next;
        pad.append(b);
        continue;
      }
      b.textContent = k === ' ' ? '스페이스' : k;
      const cls = [];
      if (k === ' ') cls.push('fn', 'sp');
      else if (k === '⌫') cls.push('fn');
      else if (V.includes(k)) cls.push('v');
      if (home.has(k)) cls.push('home');
      b.className = cls.join(' ');
      if (k === '⌫') attachRepeat(b, e => pressJamo('⌫', e));
      else {
        b.onpointerdown = e => { e.preventDefault(); b.classList.add('down'); pressJamo(k, e); };
        b.onpointerup = b.onpointercancel = b.onpointerleave = () => b.classList.remove('down');
      }
      pad.append(b);
    }
  }
}

const $ = id => document.getElementById(id);
const names = {big16:'16키',opt:'7열',samsung:'단모음'};
const modes = Object.keys(names);
const bank = [
  '오늘 날씨가 좋아', '점심 먹고 걸을까', '지금 가는 중이야', '다음 주에 만나요', '시간 되면 알려줘', '집에 가서 전화할게',
  '내일 몇 시에 볼까', '사진 한 장 보내줘', '조금만 기다려 줘', '저녁에 다시 연락할게', '근처에 카페 있어', '주말에 같이 가자',
  '오늘 점심은 뭐 먹지', '커피 한 잔 마실까', '도착하면 전화해 줘', '바람이 많이 불어', '오늘도 좋은 하루', '이따 다시 볼게'
];
const vocab = new Set(('오늘 내일 우리 안녕 이제 먼저 가는 중에 학교 오늘도 고마워 내일은 날씨가 날씨는 날이 좋아 좋아요 정말 많이 '
  +'다음 주에 주말에 이번 다음에 만나요 만나자 만날까 같이 가자 가요 시간 되면 알려줘 알려주세요 전화할게 연락할게 전화해 '
  +'나 너 네 응 아니 잘 어디 지금 저는 곧 바로 왔어 중이야 집에 가서 집으로 가고 있어 있어요 이따 조금만 기다려 기다려요 줘 '
  +'몇 시에 시쯤 한 두 번 장 잔 사진 보내줘 보내 줘요 저녁에 저녁 다시 근처에 근처 카페 커피 밥 먹고 먹지 먹자 뭐 마실까 '
  +'점심 점심은 걸을까 볼게 볼까 좋은 하루 도착하면 도착 바람이 불어 공원 산책 하자 언제 와요 나중에').split(/\s+/));
const dictionary = [...vocab].map(word => [word,encode16(word)]);
function predict() {
  cands = code ? dictionary.filter(([,s]) => s.startsWith(code))
    .sort((a,b) => a[1].length - b[1].length).slice(0,4).map(([word]) => word) : [];
  checkDone(performance.now());
  draw();
}
function hit(k, e, now) { start ??= now; press++; }
function commitBig12(word, choices, now) {
  if (end !== null || !word) return;
  committed.push({word, cands:choices, code:encode16(word)});
  code = ''; cands = [];
  checkDone(now); draw();
}
function acceptWord(word, choices, source, e, now = performance.now()) {
  if (end !== null) return;
  if (source !== 'space') hit('후보', e, now);
  commitBig12(word, choices, now);
}
const storageKey = 'chokey.web01';
let scores = {}, batch = [], idx = 0;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.scores && saved.batch?.length === 6 && saved.batch.every(s => bank.includes(s))) {
    scores = saved.scores; batch = saved.batch; idx = saved.idx;
  }
} catch {}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify({scores,batch,idx})); } catch {}
}
const key = (s,m) => JSON.stringify([s,m]);
const scoreKey = m => key(sentences[idx],m);
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
function round() {
  const done = s => modes.some(m => scores[key(s,m)]);
  const old = shuffle(bank.filter(done)), fresh = shuffle(bank.filter(s => !done(s)));
  const count = Math.min(old.length,Math.max(3,6-fresh.length));
  batch = shuffle([...old.slice(0,count), ...fresh.slice(0,6-count)]);
  idx = 0; save(); return batch;
}
let sentences = batch.length ? batch : round();
let mode = 'big16', start, end, press, del, baseWords, direct, raw, text, committed, code, cands, nextCands;
function checkDone(now) {
  if (start === null || end !== null || currentText() !== sentences[idx]) return;
  if (mode === 'big16' && code && encode16(cands[0]) !== code) return;
  end = now;
  scores[scoreKey(mode)] = {sec:((now-start)/1000).toFixed(2),n:press,del};
  save();
}
function reset() {
  start = end = direct = null;
  press = del = baseWords = 0;
  raw = []; text = ''; committed = []; code = ''; cands = []; nextCands = [];
  for (const m of modes) $('m-'+m).classList.toggle('on',m===mode);
  $('tip').textContent = ({big16:'기기 내 예시 사전으로 예측해요. 원하는 단어가 없으면 직접 입력하세요.',
    opt:'초록 테두리는 엄지손가락의 기본 위치예요.',samsung:'삼성 단모음의 웹 재현 배열입니다. 같은 문장으로 비교해 보세요.'})[mode];
  $('count').textContent = '연습 문장 '+(idx+1)+' / 6';
  $('target').textContent = sentences[idx];
  $('skip').textContent = idx === 5 ? '다음 묶음' : '다음 문장';
  renderPad(); draw();
}
function next() { $('note').value = ''; if (++idx === 6) sentences = round(); save(); reset(); }
for (const m of modes) $('m-'+m).onclick = () => { if (mode!==m) { mode=m; reset(); } };
$('skip').onclick = next;
$('reset').onclick = reset;
setInterval(() => { if (start !== null && end === null) stats(); },100);

const dest = location.hash.slice(1);
if (/^[a-z0-9-]+\/[A-Z][A-Z0-9]*-\d+$/.test(dest)) {
  const [team,issue] = dest.split('/');
  $('linear').href = 'https://linear.app/'+team+'/issue/'+issue;
  $('linear').hidden = false;
}
let paused;
$('feedback').onclick = () => {
  paused = performance.now();
  const lines = ['초키 WEB 01 · 문장 '+(bank.indexOf(sentences[idx])+1)+' · '+names[mode]];
  for (const m of modes) {
    const r = scores[scoreKey(m)];
    if (r) lines.push(names[m]+'  '+r.sec+'초 · '+r.n+'타 · 지우기 '+r.del+'회');
  }
  if (end === null) lines.push(start === null ? '입력 전' : '입력 중 · '+press+'타 · 지우기 '+del+'회');
  $('summary').textContent = lines.join('\n');
  $('notice').textContent = $('linear').hidden ? '복사한 내용을 대화에 붙여 넣어 주세요.' : '복사 후 Linear 이슈의 댓글에 붙여 넣어 주세요.';
  $('sheet').showModal();
};
$('close').onclick = () => $('sheet').close();
$('sheet').onclose = () => { if (start !== null && end === null) start += performance.now()-paused; };
$('copy').onclick = async () => {
  const summary = [$('summary').textContent,$('note').value.trim()].filter(Boolean).join('\n');
  try {
    await navigator.clipboard.writeText(summary);
    $('notice').textContent = '복사했어요. 댓글에 붙여 넣으면 전달됩니다.';
  } catch {
    $('notice').textContent = '복사 권한이 없어요. 위 기록과 메모를 길게 눌러 복사해 주세요.';
  }
};
reset();
function historyLine() {
  $('hist').textContent = modes.map(m => {
    const r = scores[scoreKey(m)];
    return names[m]+' '+(r ? r.sec+'초 · '+r.n+'타' : '–');
  }).join('   /   ');
}
