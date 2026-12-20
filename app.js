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


const matchedPrefixes = new Map();
function rememberMatch() {
  if (direct) return;
  for (const prefix of matchedPrefixes.keys()) {
    if (!code.startsWith(prefix)) matchedPrefixes.delete(prefix);
  }
  if (code && cands[0] && encode16(cands[0]) === code) matchedPrefixes.set(code, cands[0]);
}

function currentText() {
  if (mode === 'big16') {
    const words = committed.map(item => item.word);
    const preview = direct ? directText() : cands[0] || (code ? '·'.repeat(code.length) : '');
    return [...words, ...(preview ? [preview] : [])].join(' ');
  }
  return text;
}


function stats() {
  const ms = start === null ? 0 : (end ?? practiceNow()) - start;
  $('elapsed').textContent = (ms / 1000).toFixed(1);
  $('taps').textContent = press;
  $('extra').textContent = del;

  const cur = ($('typed').querySelector('.cur')?.textContent || '').replace(/[ ·]/g, '');
  $('rate').textContent = ms > 0 ? Math.round(cur.length * 60000 / ms) : '–';
}

function draw() {
  rememberMatch();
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
  showPendingKeys(box, curSpan);
  box.scrollTop = box.scrollHeight;

  const expected = goal.split(' ');
  const wrong = mode === 'big16'
    ? committed.some(({word}, i) => word !== expected[i])
    : cur.length > 1 && !goal.startsWith(cur.slice(0, -1));
  box.classList.toggle('bad', wrong);
  $('state').textContent = end !== null ? '완료!' : direct ? '직접 입력 중' : (start === null ? '준비' : '입력 중');
  historyLine(); renderCands(); offerShortWord(); stats();
}

function renderCands() { if (mode==="big16" && !direct && code && cands.length) exposure();
  const box = $('cands');
  box.replaceChildren();
  if (showCombinations(box)) return;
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
      return predict();
    } else if (committed.length) {

      const prev = committed.pop();
      if (prev.code) {
        code = prev.code;
        if (prev.combination) {

          cands = [];
          matchedPrefixes.set(code, prev.word);
        } else cands = [prev.word, ...prev.cands.filter(w => w !== prev.word)];
        if (prev.pair) choicePairs.set(cands, prev.pair);
      } else {

        direct = { parts: directParts(prev.word), code: '', cands: [], nextCands: [], restore: prev };
        renderPad();
      }
    }
    draw();
  } else if (k === ' ') {
    if (cands[0]) acceptWord(cands[0], encode16(cands[0]) === code ? cands.slice(0, 4) : [cands[0]], 'space', e, now);
    else draw();
  } else {
    code += k;
    cands = []; nextCands = [];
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


let heldDelete = null;
function stopDeleteRepeat() {
  if (!heldDelete) return;
  clearTimeout(heldDelete.timer);
  heldDelete.button.classList.remove('down');
  heldDelete = null;
  window.removeEventListener('blur', stopDeleteRepeat);
  window.removeEventListener('pagehide', stopDeleteRepeat);
  document.removeEventListener('visibilitychange', stopDeleteRepeat);
}

function attachRepeat(b, fn) {
  b.onpointerdown = e => {
    e.preventDefault();
    stopDeleteRepeat();
    b.setPointerCapture(e.pointerId);
    const hold = heldDelete = {button: b, id: e.pointerId};
    b.classList.add('down');
    window.addEventListener('blur', stopDeleteRepeat);
    window.addEventListener('pagehide', stopDeleteRepeat);
    document.addEventListener('visibilitychange', stopDeleteRepeat);
    const erase = event => {
      if (heldDelete !== hold) return;
      if (!b.isConnected || end !== null) return stopDeleteRepeat();
      fn(event);

      if (heldDelete !== hold) return;
      if (!b.isConnected || end !== null) return stopDeleteRepeat();
      hold.timer = setTimeout(erase, event ? 415 : 75);
    };
    erase(e);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => {
    if (heldDelete?.button === b && heldDelete.id === e.pointerId) stopDeleteRepeat();
  };
}

function directText() {
  return direct.parts.map(part => compose(part, false)).join('');
}

function directParts(seed) {

  const replay = keys => [...keys].map((k, i) => ({ k, t: i * 160 - 3000 }));
  return [...seed].map(ch => {
    const cp = ch.charCodeAt(0) - 44032;
    if (cp < 0 || cp >= 11172) {
      const keys = V.includes(ch) ? (SPLIT16[ch] || ch) : ch;
      return replay(keys);
    }
    const first = C[Math.floor(cp / 588)], vowel = V[Math.floor(cp % 588 / 28)];
    const final = cp % 28 ? T[cp % 28] : '';

    const tail = final === 'ㄲ' || final === 'ㅆ' ? final : (SPLIT16[final] || final);
    const keys = first + (SPLIT16[vowel] || vowel) + tail;
    return replay(keys);
  });
}

function openDirect() {
  if (end !== null) return;
  const now = performance.now();
  let seed = '';
  for (const word of matchedPrefixes.values()) seed = word;
  const parts = directParts(seed);
  direct = { parts: parts.length ? parts : [[]], code, cands, nextCands };
  hit('직접', null, now, committed.length);

  code = ''; cands = []; nextCands = [];

  renderPad(); draw();
}

function leaveDirect(cancel, automatic = false) { sync.event(automatic?8:cancel?4:5);
  const state = direct;
  const word = directText();
  direct = null;
  if (cancel) {
    if (state.restore) committed.push(state.restore);
    code = state.code; cands = state.cands; nextCands = state.nextCands;
  }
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

  if (currentText() === sentences[idx]) { leaveDirect(false, true); return; }
  draw();
}



function bindPadClick(button, action) {
  let startedHere = false;
  button.onpointerdown = () => { startedHere = true; };
  button.onpointercancel = () => { startedHere = false; };
  button.onclick = e => {
    if (startedHere || e.detail === 0) action();
    startedHere = false;
  };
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
    if (action) bindPadClick(b, action);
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
  stopDeleteRepeat();
  const pad = $('pad');
  pad.replaceChildren();
  pad.className = 'pad ' + mode;
  if (direct || mode === 'samsung') { renderSamsung(pad); return; }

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
  bindPadClick(nx, openDirect);
  pad.append(nx);
}

// Candidate construction uses only the fixed public dictionary and the input code.
function buildSyllables(){
  // KS X 1001 Hangul rows B0–C8. A prior only, never exclude other syllables.
  const bytes = [];
  for(let lead=0xb0;lead<=0xc8;lead++){
    for(let trail=0xa1;trail<=0xfe;trail++)bytes.push(lead,trail);
  }
  let common = new Set();
  try { common=new Set(new TextDecoder('euc-kr').decode(Uint8Array.from(bytes))); } catch {}
  const byCode=new Map(), counts=new Map();
  for(const [w] of dictionary){
    for(const ch of w)counts.set(ch,(counts.get(ch)||0)+1);
  }
  for(let j=0;j<11172;j++){
    const ch=String.fromCharCode(0xac00+j), encoded=encode16(ch);
    if(!byCode.has(encoded))byCode.set(encoded,[]);
    byCode.get(encoded).push({ch,score:Math.log(1+(counts.get(ch)||0))-(common.size&&!common.has(ch)?2:0)});
  }
  return byCode;
}

// Attested verb forms in the public frequency sample. Only promote one
// unambiguous reading among existing alternatives for the same ending.
const requestVerbs = new Set(('읽어 찾아 들어 적어 찍어 해 봐 빌려 올려 내려 만들어 보여 챙겨 '
  +'불러 확인해 정리해 준비해 알려 기다려 말해 따라 걸어 먹어 전해 연락해 생각해 받아 시켜 '
  +'써 모아 들어가 데려다 물어 놀아 맞춰 만나 고쳐 이해해 참아 사 와 들어와 얘기해 일어나 가').split(' '));
// Secondary evidence: action forms attested with other suffixes in
// the public training split. Don't override an established first choice.
const requestPrefixes = new Set(('가려 가르쳐 감싸 같이해 갚아 거절해 건네 검색해 결정해 계속해 골라 공유해 관리해 구별해 구분해 '
  +'구워 구해 그만해 기도해 기억해 기울여 길러 깎아 꾸며 끊어 끓여 날려 남겨 낮춰 넣어 '
  +'녹여 높여 놓아 눌러 다녀와 다독여 담아 답장해 대답해 대화해 덜어 도와 돌려 드려 들려 '
  +'멈춰 밀어 바꿔 보내 붙여 비워 사다 살려 설명해 세워 소개해 알아봐 열어 잊어 잡아 '
  +'전화해 접어 정해 지워 지켜 채워 청소해 치워 키워 풀어 해결해 '
  +'꺼내 나눠 나와 달래 돌아와 떠올려 마셔 막아 만져 말씀해 맞장구쳐 모여 버려 부탁해 '
  +'뽑아 세어 쉬어 웃어 입어 잘라 주워 차단해 찾아봐 초대해 축하해 팔아').split(' '));
// If only one occurrence supports a stem, keep the first choice and
// use a spare slot in the direct row only when that reading was missing.
const requestFallback = new Set(('다듬어 돌봐 바래다 안아 옮겨 움직여 입혀 주문해 차려 참석해 쳐다봐 '
  +'토닥여 펼쳐 평가해 할인해 함께해 해석해 헤아려').split(' '));
// Two-syllable action nouns supported by the public training split.
// A literal option must match both the head and a complete inflection.
const actionNouns=('거절 걱정 게임 격려 결심 결정 결혼 계속 계획 고민 고백 고생 공부 관리 극복 '
  +'기대 기억 낚시 노래 노력 답장 도전 동거 등산 마련 말씀 문자 밀당 배려 변화 '
  +'빨래 사과 사랑 산책 상담 상상 생각 서핑 선물 선택 선톡 성형 소개 소비 쇼핑 '
  +'수영 시작 신고 신청 실수 알바 야근 약속 얘기 여행 연락 연습 연애 염색 운동 '
  +'위로 유학 육아 은퇴 의심 이별 이사 이직 이해 이혼 인사 인정 잘못 잠수 재회 '
  +'적응 전공 전화 정리 조언 조절 졸업 준비 진급 진정 집중 집착 차단 착각 참견 '
  +'창업 청소 초대 추천 출근 출발 충전 취직 칭찬 통보 통화 퇴근 파혼 포기 '
  +'표현 해결 행동 혼술 화장 확인 환기 환승 후회').split(' ');
const actionEndings='해 해요 했어 했어요 할게 할게요 하자 할까 할까요 하고 하러 하는 했다 한다 하다 하면 해야'.split(' ');
const actionCodes=new Map();
for(const noun of actionNouns){
  const k=encode16(noun);
  actionCodes.set(k,actionCodes.has(k)?null:noun);
}
const endingCodes=actionEndings.map(e=>[encode16(e),e]);
function actionForm(input){
  let match=null;
  for(const [tail,ending] of endingCodes){
    if(!input.endsWith(tail))continue;
    const noun=actionCodes.get(input.slice(0,-tail.length));
    if(!noun)continue;
    if(match)return null;
    match=noun+ending;
  }
  return match;
}

// Hand-selected place and transport terms. Validate the complete reading
// against independent public lexical evidence in place-forms.cjs.
const placeNouns=('거리 거실 건물 경찰서 고등학교 골목 기숙사 놀이터 다리 대사관 대학교 도서관 '
  +'동물원 마을 미술관 백화점 버스 부엌 비행기 빌딩 빌라 사무실 센터 수영장 '
  +'숙소 술집 스튜디오 시골 아파트 약국 오토바이 옥상 우체국 유치원 입구 자전거 '
  +'정류장 주방 중학교 지하철 체육관 초등학교 출구 치과 터미널 편의점 해수욕장 호텔').split(' ');
const placeByCode=new Map(placeNouns.map(w=>[encode16(w),w]));
let syllables;
function literalSuggestions(input, includeMore=false) {
  if(input.length<2 || input.length>32)return [];
  syllables??=buildSyllables();
  // A one-syllable code has at most four readings. It cannot encode
  // a second syllable, so this path never displaces a longer combination.
  const single=syllables.get(input);
  if(single)return single.slice().sort((a,b)=>b.score-a.score).map(o=>o.ch);
  const paths=Array.from({length:input.length+1},()=>[]);
  paths[0]=[{word:'',score:0}];
  for(let end=2;end<=input.length;end++){
    const options=paths[end];
    for(let i=Math.max(0,end-6); i<=end-2;i++){
      if(!paths[i].length)continue;
      const units=syllables.get(input.slice(i,end));
      if(!units)continue;
      for(const prefix of paths[i]) for(const {ch,score} of units){
        options.push({word:prefix.word+ch,score:prefix.score+score-2});
      }
    }
    options.sort((a,b)=>b.score-a.score);
    options.splice(12);
  }
  const results=paths.at(-1).filter(o=>o.word.length>1).map(o=>o.word);
  // ㄴ and ㄹ share a key. Keep a slot for the productive -ㄹ래 ending
  // when the four high-frequency combinations would all end in 내.
  const choices=results.slice(0,4);
  if(choices.length===4 && choices.every(w=>w.endsWith('내'))){
    const alternate=results.find(w=>w.endsWith('래') && T[(w.charCodeAt(w.length-2)-44032)%28]==='ㄹ');
    if(alternate)choices.splice(1,0,alternate);
  }
  // Preserve the top three polite forms when offering a less frequent ending.
  if(choices.length===4 && choices.every(w=>w.endsWith('내요'))){
    const polite=results.find(w=>w.length>=3 && w.endsWith('래요') && T[(w.charCodeAt(w.length-3)-44032)%28]==='ㄹ');
    if(polite)choices[3]=polite;
  }
  const first=choices.slice(0,4);
  // 순내 and 줄래 share a code. Reserve a visible place for a request,
  // keeping any promoted polite ending available internally.
  if(first.length===4 && /.+순내요?$/.test(first[0])){
    const request=first[0].replace(/순내(요?)$/,'줄래$1');
    if(!first.includes(request) && encode16(request)===input){
      first.splice(first[3].endsWith('래요') ? 2 : 3,1);
      first.unshift(request);
    }
  }
  // Only reorder the four visible options when the sole -ㄹ래요
  // competes with three -내요 forms. Space still cannot select a guess.
  if(first.length===4 && first[3].endsWith('래요') &&
     T[(first[3].charCodeAt(first[3].length-3)-44032)%28]==='ㄹ' &&
     first.slice(0,3).every(w=>w.endsWith('내요')))first.unshift(first.pop());
  // ㄴ and ㄹ share a key. Only prefer the matching question ending
  // when both readings are already selectable in the first row.
  const question=first[0]?.match(/([가-힣])(까|가)(요?)$/);
  if(question){
    const [,syllable,next,polite]=question, end=(syllable.charCodeAt(0)-44032)%28;
    // ㄹ + ㄲ can also be split across a syllable boundary as ㄺ + ㄱ.
    if((T[end]==='ㄴ' && next==='까') || (T[end]==='ㄺ' && next==='가')){
      const withRieul=String.fromCharCode(syllable.charCodeAt(0)+T.indexOf('ㄹ')-end);
      const alternate=first[0].slice(0,question.index)+withRieul+'까'+polite;
      const at=first.indexOf(alternate);
      if(at>0)first.unshift(...first.splice(at,1));
    }
  }
  const requestGroup=first.length===4 && firstCombinations(first).length===1;
  const action=requestGroup ? null : actionForm(input);
  const place=placeByCode.get(input);
  if(!includeMore && !requestGroup && !action && !place)return firstCombinations(first);
  // Do not offer an ending promoted to the first row twice.
  // Ordinary readings may use the whole beam. The two curated groups
  // reserve slots for alternate stems or an inflected verb below.
  const more=results.filter(w=>!first.includes(w)).slice(0,action||requestGroup ? 4 : 8);
  if(action && encode16(action)===input){
    // Preserve the old order for every other reading, including the one
    // moving from the fourth visible button to the first direct button.
    const all=[action,...first.concat(more).filter(w=>w!==action)];
    return includeMore ? all : all.slice(0,4);
  }
  // A whole-word beam can spend every slot on alternative endings.
  // Keep the request ending fixed and reuse paths before that ending.
  if(requestGroup){
    const ending=first[0].endsWith('요') ? '줄래요' : '줄래';
    const cut=input.length-encode16(ending).length;
    const variants=[];
    for(const {word} of paths[cut]){
      const candidate=word+ending;
      if(first.includes(candidate) || variants.includes(candidate) ||
         encode16(candidate)!==input)continue;
      variants.push(candidate);
      if(variants.length===3)break;
    }
    // Preserve every existing alternative further along the scrolling row.
    const all=first.concat(variants,more.filter(w=>!variants.includes(w)));
    const known=w=>w.endsWith(ending) && requestVerbs.has(w.slice(0,-ending.length));
    const preferred=all.filter(known);
    let winner=preferred.length===1 ? preferred[0] : null;
    if(!preferred.length){
      // Check the entire stem beam before truncating the visible alternatives.
      // Ambiguous stems keep their existing order.
      const stems=paths[cut].filter(({word})=>requestVerbs.has(word)||requestPrefixes.has(word));
      if(stems.length===1)winner=stems[0].word+ending;
    }
    if(winner && encode16(winner)===input){
      const at=all.indexOf(winner);
      if(at>=4)[all[0],all[at]]=[all[at],all[0]];
      else if(at<0){
        // Keep every previous choice, including the former first reading.
        all.push(all[0]);
        all[0]=winner;
      }
    }
    if(includeMore && all.length<12){
      const extra=paths[cut].filter(({word})=>requestFallback.has(word));
      if(extra.length===1){
        const candidate=extra[0].word+ending;
        if(!all.includes(candidate) && encode16(candidate)===input){
          // Keep the main reading, and don't bury the only attested
          // alternative offscreen. Older direct choices stay in order.
          all.splice(4,0,candidate);
        }
      }
    }
    return includeMore ? all : [all[0]];
  }
  const all=first.concat(more);
  // Never insert a completion or displace a third choice. A missing
  // reading stays missing until there is independent evidence for it.
  if(place){
    const at=all.indexOf(place);
    if(at>0)[all[0],all[at]]=[all[at],all[0]];
  }
  return includeMore ? all : firstCombinations(all);
}

// The four internal positions stay stable for the direct-edit row.
function firstCombinations(all){
  const request=all[0];
  if(all.length>=4 && /.+줄래요?$/.test(request) &&
      [request,...all.slice(4)].some(w=>/줄래요?$/.test(w) &&
        all[1]===w.replace(/줄래(요?)$/,'순내$1')))return [request];
  return all.slice(0,4);
}

// No preview and no space acceptance. A generated combination is never a
// dictionary candidate. The ordinary direct-edit path stays available.
function showCombinations(box){
  const editing=direct, input=editing ? editing.code : code;
  if(mode!=='big16' || end!==null || !input || editing?.edited)return false;
  if(editing ? editing.nextCands.length : cands.length || nextCands.length)return false;
  const all=literalSuggestions(input,true);
  // A dictionary prefix still owns the ordinary prediction row. On explicit
  // entry into direct editing, offer the exact syllables before any edits.
  const fromPrediction=Boolean(editing?.cands.length);
  // After undo, show the row that contained the selected word. Direct edit
  // offers the other row until the first manual edit, including deletion.
  const restored=all.indexOf(matchedPrefixes.get(input))>=4;
  const offset=!fromPrediction && restored!==Boolean(editing) ? 4 : 0;
  let words=offset ? all.slice(4) : firstCombinations(all);
  if(fromPrediction){
    if(words.some(w=>w.length===1)){
      if(words.every(w=>editing.cands.includes(w)))return false;
    }else{
      // Offer only whole syllables already typed, never an automatic suffix.
      // A full dictionary match keeps its existing direct-edit behavior.
      const exact=editing.cands.find(w=>encode16(w)===input);
      if(exact && headByCode.get(input)!==exact)return false;
      words=words.filter(w=>editing.cands.some(prediction=>prediction.startsWith(w)));
    }
  }
  if(!words.length)return false;
  // Undo of a short choice restores the long prediction beside it.
  // Keep cands empty: space must not silently select a longer word.
  const pair=!editing && !offset && choicePairs.get(cands);
  const alternate=pair && words.includes(pair.short) ? pair.long : null;
  if(alternate){
    words=[alternate,pair.short,...words.filter(w=>w!==pair.short)];
    sync.event(2,predictionIds.get(alternate));
  }
  const visible=[];
  for(const w of words){
    const b=document.createElement('button');
    b.type='button'; b.className='combination';
    b.textContent=w;
    const prediction=w===alternate;
    if(!prediction)b.setAttribute('aria-label','조합 선택 '+w);
    box.append(b);
    const rank=prediction ? 1 : visible.push(w);
    const select=e=>{
      if(!b.isConnected || end!==null || direct!==editing || editing?.edited ||
         input!==(editing ? editing.code : code))return;
      if(prediction){
        if(choicePairs.get(cands)!==pair)return;
      }else if(encode16(w)!==input)return;
      const now=performance.now();
      hit('후보',e,now);
      if(prediction){
        sync.event(3,1,rank);
        commitBig12(w,[w],now);
        return;
      }
      sync.event(7,offset+rank);
      if(editing){
        direct=null;
        renderPad();
      }
      commitBig12(w,[w],now,true);
    };
    // Keep the immediate tap on rows that fit. On a scrolling row,
    // only a stationary press can choose the original button.
    let down;
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      if(box.scrollWidth<=box.clientWidth+1){e.preventDefault();select(e);return}
      if(!e.isPrimary){down=null;return}
      down={id:e.pointerId,x:e.clientX,y:e.clientY,left:box.scrollLeft};
      if(e.isTrusted && !b.hasPointerCapture(e.pointerId))b.setPointerCapture(e.pointerId);
    };
    const moved=e=>Math.hypot(e.clientX-down.x,e.clientY-down.y)>8 ||
      Math.abs(box.scrollLeft-down.left)>1;
    b.onpointermove=e=>{
      if(down?.id===e.pointerId && moved(e))down=null;
    };
    b.onpointercancel=b.onlostpointercapture=()=>{down=null};
    b.onpointerup=e=>{
      if(down?.id!==e.pointerId)return;
      const tap=!moved(e) && document.elementFromPoint(e.clientX,e.clientY)===b;
      down=null;
      if(tap)select(e);
    };
  }
  box.scrollLeft=0;
  const overflow=box.scrollWidth>box.clientWidth+1;
  if(overflow){
    // Expand the last partially visible chip to roughly a half chip.
    const chips=[...box.children], widest=Math.max(...chips.map(el=>el.offsetWidth));
    const slots=Math.max(1,Math.min(chips.length-1,Math.floor((box.clientWidth+4)/(widest+4)-.5)));
    const width=(box.clientWidth-slots*4)/(slots+.5);
    for(const chip of chips)chip.style.minWidth=Math.max(widest,width)+'px';
    // Undo restores the row for a selected combination. Reveal its button
    // without scrolling the document or moving an already visible choice.
    const previous=chips[words.indexOf(matchedPrefixes.get(input))];
    if(previous){
      const clip=box.getBoundingClientRect(), r=previous.getBoundingClientRect();
      if(r.right>clip.right+.5)box.scrollLeft=Math.ceil(r.right-clip.right);
    }
  }
  $('state').textContent=overflow ? '옆으로 밀어 조합 선택' : editing ? '직접 입력 또는 조합 선택' : '조합을 눌러 선택';
  sync.event(6,visible.length,offset);
  return true;
}

// A fresh prediction list starts with no extra history. Direct edit
// cancellation restores the original list. Nothing is persisted.
const choicePairs=new WeakMap();

// Keep the normal predictions and space behavior unchanged. A short form is
// optional and may use only space that the existing buttons do not need.
function offerShortWord(){
  if(mode!=='big16'||direct||end!==null||code.length<4||!cands.length)return;
  const input=code, pair=choicePairs.get(cands);
  if(!pair && cands.some(w=>encode16(w)===input))return;
  const word=pair?.short ?? firstCombinations(literalSuggestions(input,true)).find(w=>
    w.length>1 && cands.some(prediction=>prediction.startsWith(w)));
  if(!word)return;
  const box=$('cands'),existing=[...box.children];
  const prior=existing.map(el=>el.getBoundingClientRect());
  const b=document.createElement('button');
  b.type='button';b.className='combination short-word';b.textContent=word;
  b.setAttribute('aria-label','조합 선택 '+word);
  box.append(b);
  const moved=existing.some((el,i)=>{
    const r=el.getBoundingClientRect();
    return r.left!==prior[i].left||r.width!==prior[i].width;
  });
  if(moved||box.scrollWidth>box.clientWidth+1||b.scrollWidth>b.clientWidth+1||
     b.getBoundingClientRect().right>box.getBoundingClientRect().right+1){
    b.remove();return;
  }
  if(!pair && cands.length===1)choicePairs.set(cands,{short:word,long:cands[0]});
  sync.event(6,1,0);
  b.onpointerdown=e=>{
    if(e.button!==0||!b.isConnected||direct||end!==null||code!==input)return;
    e.preventDefault();
    const now=performance.now();
    hit('후보',e,now);sync.event(7,1);
    commitBig12(word,[word],now,true);
  };
}
const vocab = new Set(('오늘 내일 우리 안녕 이제 먼저 가는 중에 학교 오늘도 고마워 내일은 날씨가 날씨는 날이 좋아 좋아요 정말 많이 '
  +'다음 주에 주말에 이번 다음에 만나요 만나자 만날까 같이 가자 가요 시간 되면 알려줘 알려주세요 전화할게 연락할게 전화해 '
  +'나 너 네 응 아니 잘 어디 지금 저는 곧 바로 왔어 중이야 집에 가서 집으로 가고 있어 있어요 이따 조금만 기다려 기다려요 줘 '
  +'몇 시에 시쯤 한 두 번 장 잔 사진 보내줘 보내 줘요 저녁에 저녁 다시 근처에 근처 카페 커피 밥 먹고 먹지 먹자 뭐 마실까 '
  +'점심 점심은 걸을까 볼게 볼까 좋은 하루 도착하면 도착 바람이 불어 공원 산책 하자 언제 와요 나중에').split(/\s+/));
const dictionary = [...vocab].map(word => [word,encode16(word)]);
// Only public headwords with strong standalone evidence and no observed
// longer competitor. Match at a complete boundary, never at earlier keys.
// Keep existing dictionary indices stable for previously saved exercises.
const frequentHeads = ['전화','연락'];
const headByCode = new Map(frequentHeads.map(w=>[encode16(w),w]));
const predictionIds = new Map([...vocab,...frequentHeads].map((w,i)=>[w,i+1]));
function predict() {
  cands = code ? dictionary.filter(([,s]) => s.startsWith(code))
    .sort((a,b) => a[1].length - b[1].length).slice(0,4).map(([word]) => word) : [];
  const head=headByCode.get(code);
  if(head && cands.length && cands.length<4 &&
     cands.every(w=>w.length>head.length && w.startsWith(head)))cands.unshift(head);
  checkDone(performance.now());
  draw();
}
// Frozen after WEB 02.3. Never feed these lists to the predictor.
// Append-only IDs. Columns: new combination, unseen word, unseen inflected form.
const unseen = [
  ['내일 같이 가요', '내일 영화 볼까', '내일 몇 시에 만날래'],
  ['우리 오늘 만날까', '지금 버스 기다려', '학교 가는 길이야'],
  ['점심 먹고 산책 하자', '지금 지하철 기다려', '집에 잘 도착했어'],
  ['저녁에 다시 전화할게', '저녁에 치킨 먹고 가자', '저녁에 다시 전화할까'],
  ['지금 어디 있어요', '지금 사무실 근처에 있어', '지금 어디 계세요'],
  ['사진 다시 보내줘', '주소 다시 보내줘', '사진 잘 받았어'],
  ['오늘 저녁에 걸을까', '오늘 저녁에 수영 가자', '오늘 저녁에 걸을래'],
  ['다음 주에 같이 가자', '다음 주에 병원 가요', '다음 주에 시간 어때'],
  ['이따 집에 가서 볼게', '이따 편의점 가자', '이따 집에서 볼게'],
  ['시간 되면 같이 가요', '시간 되면 여기 와요', '시간 되면 알려줄래'],
  ['점심은 뭐 먹지', '국수 먹고 가자', '점심 뭐 먹을까'],
  ['지금 바로 연락할게', '지금 회의 중이야', '지금 바로 갈게'],
  ['커피 한 잔 하자', '차 한 잔 마실까', '커피 한 잔 마실래'],
  ['우리 내일 어디 가요', '우리 내일 바다 가자', '우리 내일 어디 갈까'],
  ['날씨가 정말 좋아요', '오늘 하늘 정말 좋아', '오늘 날씨가 좋네'],
  ['나 지금 가는 중이야', '나 택시 기다려', '나 지금 출발했어'],
  ['주말에 몇 시에 볼까', '주말에 시장 가자', '주말에 몇 시에 볼래'],
  ['지금 집에 가고 있어', '지금 운동 중이야', '지금 집에 가려고'],
  ['오늘도 많이 고마워', '오늘 간식 고마워', '오늘도 정말 고마웠어'],
  ['언제 다시 만날까', '언제 서울 와요', '언제 다시 만날까요'],
  ['조금만 기다려 줘요', '근처에 약국 있어', '조금만 기다려줄래'],
  ['내일은 같이 가자', '내일은 등산 가자', '내일은 같이 가볼까'],
  ['도착하면 다시 전화해 줘', '도착하면 문자 줘', '도착하면 연락해'],
  ['오늘 카페 가자', '오늘 도서관 가자', '오늘 카페 갈래'],
  ['내일 점심 먹고 만날까', '내일 공항 가요', '내일 점심 먹을래'],
  ['이따 커피 마실까', '이따 빵 먹고 가자', '이따 커피 마시자'],
  ['나 먼저 가요', '나 식당 가는 중이야', '나 먼저 갈게요'],
  ['다음에 사진 보내줘', '다음에 영상 보내줘', '다음에 사진 보내줄게'],
  ['오늘 저녁에 볼까', '오늘 저녁에 야구 볼까', '오늘 저녁에 보자'],
  ['우리 어디 가서 먹지', '우리 같이 여행 가자', '우리 같이 가볼래']
];

// Additional pairs for the 2 familiar + 4 new rotation. IDs start at 180.
const extraPairs = [
  ['내일 전시 볼까', '나 지금 내려왔어'],
  ['지금 산책로 근처에 있어', '우리 어디서 만날까'],
  ['오늘 저녁에 공연 볼까', '집에 잘 갔어'],
  ['이따 마트 가자', '지금 바로 출발할게'],
  ['근처에 은행 있어', '점심 잘 먹었어'],
  ['내일 아침에 전화할게', '오늘 저녁에 만날까요'],
  ['지금 수업 중이야', '나 먼저 도착했어'],
  ['저녁에 농구 하자', '오늘 정말 즐거웠어'],
  ['주말에 캠핑 가자', '지금 집에 들어왔어'],
  ['학교 근처에 빵집 있어', '내일 다시 얘기하자'],
  ['내일 기차 몇 시에 와요', '어디 가고 싶어'],
  ['내일 일정 알려줘', '우리 점심 먹으러 가자'],
  ['나 지금 정류장 근처에 있어', '사진 다시 보내줄래'],
  ['집에 가서 이메일 보내줘', '커피 한 잔 할래'],
  ['주말에 같이 소풍 가자', '다음에 다시 올게']
];
const newPools = [unseen.map(g=>g[0]), ...[1,2].map(i=>[
  ...unseen.map(g=>g[i]),...extraPairs.map(g=>g[i-1])
])];

// WEB 02.11. Independently written prompts, not messages or training examples.
// Append-only IDs: 210–217 familiar vocabulary, 218–229 work, 230–241 everyday.
const contextPools = [
  [
    '이따 시간 되면 다시 전화해 줘', '오늘 저녁에 우리 집에 와요',
    '내일은 우리 같이 산책 하자', '시간 되면 사진 한 장 보내줘',
    '나 지금 집으로 가는 중이야', '다음 주에 같이 점심 먹자',
    '집에 가는 중에 연락할게', '도착하면 우리 뭐 먹지'
  ],
  [
    '혹시 지금 배포 가능해', '테스트 끝나면 바로 알려줘',
    '이거 먼저 확인해 볼까', '일단 수정하고 다시 볼게',
    '지금 작업 중이라 이따 연락할게', '내일 오전에 다시 확인할게',
    '혹시 이거 적용됐어', '일정 잡히면 알려주세요',
    '다음 주에 배포해도 될까', '일단 이거 먼저 하자',
    '수정한 사진 다시 보내줘', '지금 테스트 중이야'
  ],
  [
    '저녁 먹고 도착하면 연락할게요', '나 지금 집에서 나왔어',
    '혹시 저녁에 시간 있어', '오늘은 집에서 먹자',
    '도착하면 바로 내려갈게', '그럼 나 먼저 출발할게',
    '내일은 몇 시에 나가', '집에 오면서 커피 한 잔 사다 줘',
    '이따 뭐 먹을지 정하자', '나 거의 다 왔어',
    '저녁은 내가 살게', '지금 어디까지 왔어'
  ]
];
const $ = id => document.getElementById(id);
const names = {big16:'16키',samsung:'단모음'};
const modes = Object.keys(names);
const bank = [
  '오늘 날씨가 좋아', '점심 먹고 걸을까', '지금 가는 중이야', '다음 주에 만나요', '시간 되면 알려줘', '집에 가서 전화할게',
  '내일 몇 시에 볼까', '사진 한 장 보내줘', '조금만 기다려 줘', '저녁에 다시 연락할게', '근처에 카페 있어', '주말에 같이 가자',
  '오늘 점심은 뭐 먹지', '커피 한 잔 마실까', '도착하면 전화해 줘', '바람이 많이 불어', '오늘도 좋은 하루', '이따 다시 볼게',
  // Keep sentence indices stable across releases. New prompts go at the end.
  '내일 같이 걸을까', '오늘 저녁에 만날까', '이번 주말에 만나요',
  '다음 주에 시간 되면 알려줘', '어디 가는 중이야', '오늘 사진 보내줘',
  '내일 점심 먹고 볼까', '이따 집에 가서 연락할게', '도착하면 알려줘',
  '저녁에 커피 마실까', '우리 내일 만나자', '지금 어디 있어',
  '오늘 날이 정말 좋아', '우리 같이 산책 하자', '주말에 뭐 먹지',
  '지금 학교 가는 중이야', '내일은 바람이 많이 불어', '나 먼저 가서 볼게',
  '시간 되면 전화해 줘', '점심 먹고 카페 가자', '우리 다음에 같이 가요',
  '이따 다시 전화할게', '나 지금 집에 왔어', '오늘 몇 시에 만날까',
  '저녁에 같이 걸을까', '지금 바로 전화할게', '내일은 뭐 먹지',
  '내일은 몇 시에 와요', '이따 다시 전화해 줘', '사진 두 장 보내줘',
  '이번 주에 같이 만나요', '다음에 커피 한 잔 하자', '집에 가서 다시 볼게',
  '나 지금 가고 있어', '점심 먹고 전화할게', '다음 주에 어디 가요',
  '오늘 날씨는 정말 좋아', '지금 집으로 가는 중이야', '시간 되면 같이 걸을까',
  '근처에 가서 연락할게', '주말에 같이 볼까', '주말에 커피 마실까',
  '우리 몇 시쯤 만날까', '내일 사진 다시 보내줘', '저녁에 시간 되면 연락할게',
  '오늘 많이 고마워', '언제 집에 와요', '근처에 좋은 카페 있어',
  '조금만 기다려요', '지금 어디 가요', '오늘 점심 먹고 만나자',
  '이따 전화할게', '같이 가서 볼까', '이번 주말에 만날까',
  '오늘도 날씨가 좋아요', '다음에 다시 만나요', '지금 시간 되면 알려주세요',
  '사진 다시 한 장 보내줘', '내일 저녁에 같이 가자', '우리 점심은 뭐 먹지',
  '도착하면 바로 연락할게', '저녁에 뭐 먹지', '나 이제 가는 중이야',
  '시간 되면 카페 가자', '이따 한 번 볼게', '내일은 어디 가요',
  '집에 가서 다시 전화할게', '곧 전화할게', '학교 근처에 카페 있어요',
  '지금 다시 보내줘', '다음에 같이 걸을까', '오늘 저녁에 산책 하자'
];
const originalCount = bank.length;
bank.push(...unseen.flat(), ...extraPairs.flat(), ...contextPools.flat());
const keyLabels = new Map(BIG16.map(({c,label})=>[c,label]));
function showPendingKeys(box, curSpan) {
  if(mode!=='big16' || direct || !code || cands.length || end!==null)return;
  // These are key labels, not inferred letters. Do not feed them back into
  // currentText(), the speed counter, saving, or the prediction engine.
  curSpan.textContent=committed.map(item=>item.word).join(' ');
  const trail=document.createElement('span');
  trail.className='pending-keys';
  trail.setAttribute('role','group');
  trail.setAttribute('aria-label','누른 키');
  for(const k of code){
    const key=document.createElement('span');
    key.textContent=keyLabels.get(k);
    trail.append(key);
  }
  box.append(trail);
}
const actionKeys = [...('0123456789abcdef'+C+V+',. '), '⌫','직접','음절','후보'];
function hit(k, e, now) {
  sync.event(1,direct?2:mode==='big16'?0:1,actionKeys.indexOf(k)+1);
  if(direct && k!=='직접' && k!=='후보')direct.edited=true;
  start ??= now; press++;
}
function exposure(){
  sync.event(2,...cands.map(w=>predictionIds.get(w) || 0));
}
function commitBig12(word, choices, now, combination=false) {
  if (end !== null || !word) return;
  const shown = choicePairs.get(cands);
  const pair = shown && (word===shown.short || word===shown.long) ? shown : undefined;
  committed.push({word, cands:choices, code:encode16(word), combination, pair});
  code = ''; cands = [];
  checkDone(now); draw();
}
function acceptWord(word, choices, source, e, now = performance.now()) {
  if (end !== null || (e?.currentTarget && !e.currentTarget.isConnected)) return;
  if (source !== 'space') hit('후보', e, now);
  sync.event(3,source==='space'?0:1,cands.indexOf(word)+1);
  // Keep the other visible predictions as alternatives after one backspace.
  // The selected word still seeds direct editing and the next deletion.
  commitBig12(word, cands.includes(word) ? cands.slice() : choices, now);
}
const storageKey = 'chokey.web01';
let scores = {}, batch = [], idx = 0, familiar = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.scores && saved.batch?.length === 6 && saved.batch.every(s => bank.includes(s))) {
    scores = saved.scores; batch = saved.batch;
    idx = Number.isInteger(saved.idx) && saved.idx>=0 && saved.idx<6 ? saved.idx : 0;
    // Old builds did not retain the original mix. Never infer it after completion.
    if(Array.isArray(saved.familiar) && saved.familiar.length===6) familiar=saved.familiar;
  }
} catch {}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify({scores,batch,idx,familiar})); } catch {}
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
  const old = shuffle(bank.filter(done));
  // Prefer the new scenarios, balancing work and everyday prompts before
  // falling back to the earlier word and ending pools. Never replace a saved batch.
  const available = group => shuffle(group.filter(s=>!done(s)));
  const recent = contextPools.map(available);
  const pools = newPools.map(available);
  const fresh = [];
  const desired = Math.max(4,6-old.length);
  const take = choices => {
    const pool = shuffle(choices).sort((a,b)=>b.length-a.length)[0];
    if(pool.length)fresh.push(pool.pop());
  };
  // A full six-new start gets two combinations. Later rounds use one.
  for(let i=0;i<(desired===6?2:1);i++)take([recent[0].length ? recent[0] : pools[0]]);
  for(const choices of [recent.slice(1), pools.slice(1), [recent[0],pools[0]]]){
    while(fresh.length<desired && choices.some(pool=>pool.length))take(choices);
  }
  batch = shuffle([...old.slice(0,6-fresh.length),...fresh]);
  familiar = batch.map(done);
  idx = 0; save(); return batch;
}
let sentences = batch.length ? batch : round();
let mode = 'big16', start, end, press, del, baseWords, direct, raw, text, committed, code, cands, nextCands;
function checkDone(now) {
  if (start === null || end !== null || currentText() !== sentences[idx]) return;
  if (mode === 'big16' && code && encode16(cands[0]) !== code) return;
  end = now;
  scores[scoreKey(mode)] = {sec:((now-start)/1000).toFixed(2),n:press,del};
  save(); sync.finish('complete',now);
}
function reset(reason='reset') {
  sync.finish(reason);
  start = end = direct = null;
  press = del = baseWords = 0;
  raw = []; text = ''; committed = []; code = ''; cands = []; nextCands = [];
  for (const m of modes) $('m-'+m).classList.toggle('on',m===mode);
  $('tip').textContent = ({big16:'후보가 없으면 직접 입력하세요. 기록에서 자동 전송을 설정해요.',
    samsung:'삼성 단모음의 웹 재현 배열입니다. 같은 문장으로 비교해 보세요.'})[mode];
  $('count').textContent = (familiar.length ? (familiar[idx]?'복습':'신규') : '연습 문장')+' '+(idx+1)+' / 6';
  $('target').textContent = sentences[idx];
  $('skip').textContent = idx === 5 ? '다음 묶음' : '다음 문장';
  renderPad(); draw();
}
function next() { $('note').value = ''; if (++idx === 6) sentences = round(); save(); reset('next'); }
for (const m of modes) $('m-'+m).onclick = () => { if (mode!==m) { mode=m; reset('mode'); } };
$('skip').onclick = next;
$('reset').onclick = () => reset();
setInterval(() => { if (start !== null && end === null) stats(); },100);

const dest = location.hash.slice(1);
if (/^[a-z0-9-]+\/[A-Z][A-Z0-9]*-\d+$/.test(dest)) {
  const [team,issue] = dest.split('/');
  $('linear').href = 'https://linear.app/'+team+'/issue/'+issue;
  $('linear').hidden = false;
}
// Only the union of dialog, background, and cached-page intervals is idle.
// Keep raw key times for Hangul composition, adjust the practice clock alone.
let paused, parked=false, excluded=0;
function practiceNow(){return paused ?? performance.now()}
function updatePause(){
  const now=performance.now();
  if(parked || document.hidden || $('sheet').open || $('records').open){
    stopDeleteRepeat();
    paused??=now;
  }else if(paused!==undefined){
    excluded+=now-paused;
    if(start!==null && end===null)start+=now-Math.max(start,paused);
    paused=undefined;
  }
}
document.addEventListener('visibilitychange',updatePause);
addEventListener('pagehide',()=>{parked=true;updatePause()});
addEventListener('pageshow',()=>{parked=false;updatePause()});
$('feedback').onclick = () => {
  const lines = ['초키 WEB 02.32 · 문장 '+(bank.indexOf(sentences[idx])+1)+' · '+names[mode]];
  for (const m of modes) {
    const r = scores[scoreKey(m)];
    if (r) lines.push(names[m]+'  '+r.sec+'초 · '+r.n+'타 · 지우기 '+r.del+'회');
  }
  if (end === null) lines.push(start === null ? '입력 전' : '입력 중 · '+press+'타 · 지우기 '+del+'회');
  $('summary').textContent = lines.join('\n');
  $('notice').textContent = $('linear').hidden ? '복사한 내용을 대화에 붙여 넣어 주세요.' : '복사 후 Linear 이슈의 댓글에 붙여 넣어 주세요.';
  $('sheet').showModal();updatePause();
};
$('close').onclick = () => { $('sheet').close();updatePause(); };
$('sheet').onclose = updatePause;
$('copy').onclick = async () => {
  const summary = [$('summary').textContent,$('note').value.trim()].filter(Boolean).join('\n');
  try {
    await navigator.clipboard.writeText(summary);
    $('notice').textContent = '복사했어요. 댓글에 붙여 넣으면 전달됩니다.';
  } catch {
    $('notice').textContent = '복사 권한이 없어요. 위 기록과 메모를 길게 눌러 복사해 주세요.';
  }
};
const sync=practiceSync();
reset();
function historyLine() {
  $('hist').textContent = modes.map(m => {
    const r = scores[scoreKey(m)];
    return names[m]+' '+(r ? r.sec+'초 · '+r.n+'타' : '–');
  }).join('   /   ');
}

// WEB 02. Single-user practice. No account or device enrollment.
function practiceSync() {
  const endpoint = 'https://chokey-practice-wa353.bunny.run';
  const prefix = 'chokey.02.', queue = prefix+'pending.';
  const random = n => Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
  let enabled=false, problem='', active=null, origin, sending=false, retry, wait=5000;
  const pending = () => Object.keys(localStorage).filter(k=>k.startsWith(queue));
  const stored = k=>localStorage.getItem(prefix+k);
  function put(k,v){ localStorage.setItem(prefix+k,v); }
  function legacy(){
    if (stored('original')) return;
    const original=[];
    for (const mode of modes) bank.forEach((s,sentence)=>{
      const r=scores[key(s,mode)];
      if (!r || !Number.isFinite(Number(r.sec)) || Number(r.sec)<0 ||
          !Number.isSafeInteger(r.n) || !Number.isSafeInteger(r.del)) return;
      original.push({id:'legacy-'+mode+'-'+sentence,version:'legacy',mode,sentence,
        outcome:'complete',ms:Math.round(Number(r.sec)*1000),n:r.n,del:r.del});
    });
    put('original',JSON.stringify(original));
  }
  function migrate(){
    if(stored('migrated'))return;
    for(const r of JSON.parse(stored('original')))put('pending.'+r.id,JSON.stringify(r));
    put('migrated','1');
  }
  function show(){
    $('syncState').textContent=problem || (enabled?'자동 동기화 중':'기기에만 저장');
    $('linkDevice').hidden=enabled;
    $('unlink').hidden=$('retry').hidden=!enabled;
    $('syncInfo').textContent=enabled?'이 브라우저에서 연습한 기록만 동기화해요.':
      '자동 동기화를 끄면 새 연습은 이 기기에서만 확인할 수 있어요.';
    $('record').textContent='기록';
    try{
      const n=pending().length;
      if(enabled){
        $('record').textContent=n?'기록 · '+n:'기록 자동';
        $('syncInfo').textContent='전송 대기 '+n+'건'+(stored('last')?' · 최근 동기화 '+stored('last'):'');
      }
      const counts=modes.map(m=>bank.filter(s=>scores[key(s,m)]).length);
      $('localCount').textContent='완료한 문장   16키 '+counts[0]+'   /   단모음 '+counts[1];
    }catch{}
  }
  function storageError(){problem='저장 공간을 확인해 주세요';show()}
  async function send(path,body){
    const response=await fetch(endpoint+path,{method:'POST',credentials:'omit',redirect:'error',
      referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000),
      headers:{'Content-Type':'application/json'},body});
    if(response.status!==204)throw Error(String(response.status));
  }
  // Keep rejected bodies on this device. Recheck them on manual retry or reload.
  const rejected=new Set();
  async function flush(){
    if(!enabled || sending || parked)return;
    clearTimeout(retry);
    sending=true;
    try{
      for (const k of pending()){
        if(!enabled || stored('off'))return;
        if(rejected.has(k))continue;
        const body=localStorage.getItem(k);
        if(!body)continue;
        try{
          await send('/practice',body);
        }catch(e){
          if(!['400','413','422'].includes(e.message))throw e;
          rejected.add(k);
          continue;
        }
        // A restored tab can replace the pending exit with its completion
        // while a second tab is still sending the older snapshot.
        if(localStorage.getItem(k)===body)localStorage.removeItem(k);
        put('last',new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}));
      }
      const remaining=pending();
      const held=remaining.filter(k=>rejected.has(k)).length;
      problem=enabled && held ? '전송 보류 '+held+'건 · 기기에 보관 중' : '';
      wait=5000;
      if(enabled && remaining.length>held)retry=setTimeout(flush,200);
    }catch(e){
      if(enabled){
        problem=/^4/.test(e.message)?'전송할 수 없는 기록이 있어요':'기기에 보관 중';
        if(!/^4/.test(e.message)){
          retry=setTimeout(flush,wait);
          wait=Math.min(300000,wait*2);
        }
      }
    }finally{sending=false;show()}
  }
  $('linkDevice').onclick=()=>{
    try{
      localStorage.removeItem(prefix+'off');
      enabled=true;problem='';
      migrate();show();flush();
    }catch{storageError()}
  };
  $('unlink').onclick=()=>{
    enabled=false;active=null;problem='';clearTimeout(retry);
    try{put('off','1');show()}catch{storageError()}
  };
  addEventListener('storage',e=>{
    if(e.key!==prefix+'off')return;
    enabled=!e.newValue;
    if(!enabled)active=null;
    show();
    if(enabled)flush();
  });
  $('retry').onclick=()=>{ rejected.clear(); flush(); };
  $('record').onclick=()=>{
    show();$('records').showModal();updatePause();
  };
  $('closeRecords').onclick=()=>{ $('records').close();updatePause(); };
  $('records').onclose=$('sheet').onclose;
  function event(kind,...values){
    if(!enabled || end!==null || !bank.includes(sentences[idx]))return;
    const now=practiceNow()-excluded;
    if(!active){
      if(start!=null && press>0)return;
      origin=now;
      active={id:random(16),version:'02.32',round:familiar.length ? (familiar[idx]?1:0) : 2,mode,sentence:bank.indexOf(sentences[idx]),at:Date.now(),events:[]};
    }
    active.events.push([Math.round(now-origin),kind,...values]);
  }
  // Capture each contact before a key handler can redraw the pad or end the exercise.
  for(const box of [$('pad'),$('cands')]){
    box.addEventListener('pointerdown',e=>{
      if(!enabled || end!==null)return;
      const b=e.target.closest('button'), rect=(b||box).getBoundingClientRect();
      const norm=x=>Math.max(0,Math.min(10000,Math.round(x*10000)));
      const region=box.id==='cands'?3:direct?2:mode==='big16'?0:1;
      event(0,region,b?[...box.querySelectorAll('button')].indexOf(b)+1:0,
        norm((e.clientX-rect.left)/rect.width),norm((e.clientY-rect.top)/rect.height));
    },true);
  }
  function finish(outcome,now=practiceNow(),cached=false){
    if(!active)return;
    const row={...active};
    if(!cached)active=null;
    Object.assign(row,{outcome,ms:start===null?0:Math.max(0,Math.round(now-start)),n:press,del});
    try{
      if(!stored('off')){
        put('pending.'+row.id,JSON.stringify(row));
        show();
        if(outcome!=='exit')flush();
      }
    }catch{storageError()}
  }
  // Keep an exit snapshot if the cached document is discarded. On a
  // real restoration, keep the in-memory attempt and its original ID.
  addEventListener('pagehide',e=>finish('exit',practiceNow(),e.persisted));
  addEventListener('online',flush);
  addEventListener('pageshow',e=>{
    if(e.persisted && active){
      try{
        if(stored('off')){enabled=false;active=null}
        else localStorage.removeItem(queue+active.id);
      }catch{storageError()}
    }
    flush();
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
  try{
    if(location.hash.startsWith('#pair='))history.replaceState(null,'',location.pathname+location.search);
    enabled=!stored('off');
    legacy();
    if(enabled)migrate();
  }catch{storageError()}
  show();
  return {finish,event,show};
}
