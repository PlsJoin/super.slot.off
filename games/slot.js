"use strict";
const LINES = [
  [1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
  [0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],
  [2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],
  [1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[1,0,2,0,1]
];
const BETS = [20,40,60,100,200,400,600,1000,2000,5000];
const SYMBOLS = {
  lemon:{name:"レモン",weight:20,pay:[8,25,70],svg:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="58" rx="34" ry="25" fill="#f4c20d" transform="rotate(-24 50 58)"/><path d="M62 28c9-12 24-13 30-12-2 9-9 22-24 24z" fill="#2e9e57"/><ellipse cx="39" cy="49" rx="12" ry="7" fill="#ffe680" transform="rotate(-24 39 49)"/></svg>'},
  cherry:{name:"さくらんぼ",weight:18,pay:[10,35,90],svg:'<svg viewBox="0 0 100 100"><path d="M38 58C45 35 62 22 82 16M64 66c2-20 8-35 18-50" fill="none" stroke="#287a3d" stroke-width="6" stroke-linecap="round"/><path d="M70 14c10-8 24-7 28-5-4 9-14 18-28 15z" fill="#35a852"/><circle cx="34" cy="70" r="20" fill="#c81f2d"/><circle cx="68" cy="74" r="19" fill="#e02b37"/><circle cx="27" cy="62" r="6" fill="#ffb3ba"/><circle cx="61" cy="66" r="5" fill="#ffc0c6"/></svg>'},
  star:{name:"星",weight:14,pay:[15,45,130],svg:'<svg viewBox="0 0 100 100"><path d="M50 5l13 29 32 4-24 21 7 32-28-17-28 17 7-32L5 38l32-4z" fill="#f2b705" stroke="#9a6a00" stroke-width="4" stroke-linejoin="round"/><path d="M50 18l8 18-8 34-8-34z" fill="#ffe066" opacity=".75"/></svg>'},
  bell:{name:"鈴",weight:11,pay:[20,60,180],svg:'<svg viewBox="0 0 100 100"><path d="M50 12a8 8 0 110 16 8 8 0 010-16z" fill="#8a6a24"/><path d="M50 24c18 0 29 13 29 34l7 18H14l7-18c0-21 11-34 29-34z" fill="#e5b83b" stroke="#8a6a24" stroke-width="4"/><path d="M25 66h50" stroke="#fff0a8" stroke-width="6"/><circle cx="50" cy="86" r="8" fill="#8a6a24"/></svg>'},
  bar:{name:"BAR",weight:12,pay:[12,35,120],svg:'<svg viewBox="0 0 100 100"><rect x="8" y="28" width="84" height="44" rx="7" fill="#171717" stroke="#d8b45a" stroke-width="5"/><text x="50" y="62" text-anchor="middle" font-family="Arial Black,Arial" font-size="27" font-weight="900" fill="#fff6d8" letter-spacing="2">BAR</text></svg>'},
  diamond:{name:"宝石",weight:8,pay:[25,100,350],svg:'<svg viewBox="0 0 100 100"><path d="M25 18h50l17 25-42 47L8 43z" fill="#62c7e8" stroke="#176b8a" stroke-width="4" stroke-linejoin="round"/><path d="M8 43h84M25 18l17 25 8-25 8 25 17-25M42 43l8 47 8-47" fill="none" stroke="#e8fbff" stroke-width="4" stroke-linejoin="round"/></svg>'},
  seven:{name:"7",weight:4,pay:[50,250,1200],svg:'<svg viewBox="0 0 100 100"><text x="50" y="82" text-anchor="middle" font-family="Arial Black,Arial" font-size="88" font-weight="900" fill="#c81f2d" stroke="#fff6d8" stroke-width="3">7</text></svg>'},
  wild:{name:"ワイルド",weight:3,pay:[120,600,3000],svg:'<svg viewBox="0 0 100 100"><path d="M50 3l9 25 25-12-13 24 27 7-25 12 18 20-28-5-3 27-14-24-24 14 7-27-27 3 20-18-24-14 27-3z" fill="#173d29" stroke="#d8b45a" stroke-width="4" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" font-size="17" font-weight="900" fill="#f3d98b">ワイルド</text></svg>'},
  scatter:{name:"ボーナス",weight:2,pay:null,svg:'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#c63b32" stroke="#f3d98b" stroke-width="6"/><circle cx="50" cy="50" r="31" fill="none" stroke="#ffe9a8" stroke-width="3" stroke-dasharray="6 5"/><text x="50" y="58" text-anchor="middle" font-size="18" font-weight="900" fill="#fff6d8">ボーナス</text></svg>'}
};
const BAG = [];
Object.entries(SYMBOLS).forEach(([key,s])=>{ for(let i=0;i<s.weight;i++) BAG.push(key); });

const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString("ja-JP");
let state = loadState();
let spinning = false;
let autoRemaining = 0;
let finalCells = [];
let audioCtx = null;

function defaultState(){
  return {balance:10000,betIndex:3,freeSpins:0,turbo:false,sound:true,spins:0,wagered:0,returned:0,maxWin:0,history:[],rescueDate:""};
}
function loadState(){
  try{
    const raw = localStorage.getItem("supercasino-v1");
    if(!raw) return defaultState();
    return Object.assign(defaultState(), JSON.parse(raw));
  }catch(e){ return defaultState(); }
}
function saveState(){
  try{ localStorage.setItem("supercasino-v1", JSON.stringify(state)); }catch(e){}
}
function bet(){ return BETS[state.betIndex]; }
function randomSymbol(){ return BAG[Math.floor(Math.random()*BAG.length)]; }
function makeGrid(){
  return Array.from({length:3},()=>Array.from({length:5},randomSymbol));
}
function evaluate(grid,totalBet,multiplier){
  const lineBet = totalBet / 20;
  const wins = [];
  let total = 0;
  LINES.forEach((line,lineIndex)=>{
    const cells = line.map((row,col)=>grid[row][col]);
    let best = null;
    Object.entries(SYMBOLS).forEach(([key,symbol])=>{
      if(!symbol.pay) return;
      let count = 0;
      while(count < 5 && (cells[count] === key || cells[count] === "wild")) count++;
      if(count >= 3){
        const amount = symbol.pay[count-3] * lineBet * multiplier;
        if(!best || amount > best.amount) best = {line:lineIndex+1,symbol:key,count,amount,cells:line.slice(0,count).map((row,col)=>[row,col])};
      }
    });
    if(best){ wins.push(best); total += best.amount; }
  });
  const scatterCells = [];
  grid.forEach((row,r)=>row.forEach((key,c)=>{ if(key === "scatter") scatterCells.push([r,c]); }));
  let scatterWin = 0, freeAwarded = 0;
  if(scatterCells.length >= 3){
    const mult = scatterCells.length === 3 ? 2 : scatterCells.length === 4 ? 10 : 50;
    scatterWin = totalBet * mult * multiplier;
    freeAwarded = 10;
    total += scatterWin;
  }
  return {wins,scatterCells,scatterWin,freeAwarded,total};
}
function cellHTML(key){
  const s = SYMBOLS[key];
  return '<div class="cell" data-symbol="'+key+'">'+s.svg+'<div class="name">'+s.name+'</div></div>';
}
function buildInitialReels(){
  const grid = makeGrid();
  finalCells = [[],[],[]];
  $("reels").innerHTML = "";
  for(let col=0;col<5;col++){
    const reel = document.createElement("div"); reel.className = "reel";
    const strip = document.createElement("div"); strip.className = "strip";
    for(let row=0;row<3;row++){
      strip.insertAdjacentHTML("beforeend",cellHTML(grid[row][col]));
      finalCells[row][col] = strip.lastElementChild;
    }
    reel.appendChild(strip); $("reels").appendChild(reel);
  }
}
function render(){
  $("balance").textContent = fmt(state.balance);
  $("betDisplay").textContent = fmt(bet());
  $("betValue").textContent = fmt(bet());
  $("freeDisplay").textContent = fmt(state.freeSpins);
  $("spinCount").textContent = fmt(state.spins);
  $("maxWin").textContent = fmt(state.maxWin);
  $("soundBtn").textContent = state.sound ? "音 オン" : "音 オフ";
  $("soundBtn").classList.toggle("on",state.sound);
  $("turboBtn").classList.toggle("on",state.turbo);
  $("autoLabel").textContent = autoRemaining > 0 ? fmt(autoRemaining) : "切";
  $("autoBtn").classList.toggle("on",autoRemaining > 0);
  const locked = spinning || state.freeSpins > 0;
  $("betDown").disabled = locked || state.betIndex <= 0;
  $("betUp").disabled = locked || state.betIndex >= BETS.length - 1;
  $("spinBtn").disabled = spinning || (state.freeSpins === 0 && state.balance < bet());
  $("spinBtn").textContent = spinning ? "回転中" : state.freeSpins > 0 ? "無料回転" : "回す";
}
function setMessage(text){ $("message").textContent = text; }
function beep(freq,duration,type,volume){
  if(!state.sound) return;
  try{
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type || "sine"; osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || .05,audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime + duration);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + duration);
  }catch(e){}
}
function playWinSound(big){
  [523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.18,"triangle",.06),i*95));
  if(big) [1319,1568,2093].forEach((f,i)=>setTimeout(()=>beep(f,.28,"triangle",.07),420+i*130));
}
function clearHighlights(){
  document.querySelectorAll(".cell.win,.cell.scatter-win").forEach(el=>el.classList.remove("win","scatter-win"));
  $("lineLayer").innerHTML = "";
}
function animateReels(grid){
  return new Promise(resolve=>{
    const reels = [...$("reels").children];
    finalCells = [[],[],[]];
    let finished = 0;
    reels.forEach((reel,col)=>{
      const strip = reel.firstElementChild;
      const extra = state.turbo ? 10 + col*3 : 18 + col*5;
      let html = "";
      for(let i=0;i<extra;i++) html += cellHTML(randomSymbol());
      for(let row=0;row<3;row++) html += cellHTML(grid[row][col]);
      strip.innerHTML = html;
      [...strip.children].slice(-3).forEach((el,row)=>{ finalCells[row][col] = el; });
      strip.style.transition = "none";
      strip.style.transform = "translateY(0)";
      void strip.offsetHeight;
      const cellHeight = strip.children[0].getBoundingClientRect().height;
      const distance = extra * cellHeight;
      const duration = state.turbo ? 520 + col*130 : 950 + col*260;
      strip.style.transition = "transform "+duration+"ms cubic-bezier(.12,.72,.18,1)";
      strip.style.transform = "translateY(-"+distance+"px)";
      setTimeout(()=>{
        beep(180 + col*35,.07,"square",.025);
        finished++;
        if(finished === 5) resolve();
      },duration + 30);
    });
  });
}
function showWins(result){
  clearHighlights();
  const svg = $("lineLayer");
  result.wins.forEach(win=>{
    const points = win.cells.map(([row,col])=>(50+col*100)+","+(50+row*100)).join(" ");
    const line = document.createElementNS("http://www.w3.org/2000/svg","polyline");
    line.setAttribute("points",points);
    svg.appendChild(line);
    win.cells.forEach(([row,col])=>finalCells[row][col].classList.add("win"));
  });
  if(result.scatterCells.length >= 3){
    result.scatterCells.forEach(([row,col])=>finalCells[row][col].classList.add("scatter-win"));
  }
}
function countUpWin(amount,balanceBefore){
  return new Promise(resolve=>{
    if(amount <= 0){ $("winDisplay").textContent = "0"; resolve(); return; }
    const start = performance.now(), duration = state.turbo ? 450 : Math.min(1800,650 + amount / Math.max(1,bet()) * 45);
    function frame(now){
      const p = Math.min(1,(now-start)/duration);
      const eased = 1 - Math.pow(1-p,3);
      $("winDisplay").textContent = fmt(amount * eased);
      $("balance").textContent = fmt(balanceBefore + amount * eased);
      if(p < 1) requestAnimationFrame(frame); else resolve();
    }
    requestAnimationFrame(frame);
  });
}
async function spin(){
  if(spinning) return;
  const isFree = state.freeSpins > 0;
  const totalBet = bet();
  if(!isFree && state.balance < totalBet){
    setMessage("残高が足りません");
    autoRemaining = 0; render(); return;
  }
  spinning = true;
  $("machine").classList.add("playing");
  clearHighlights();
  $("winDisplay").textContent = "0";
  if(isFree){ state.freeSpins--; setMessage("無料回転　配当2倍"); }
  else { state.balance -= totalBet; state.wagered += totalBet; setMessage("回転中"); }
  state.spins++;
  saveState(); render();
  beep(330,.12,"triangle",.04);

  const grid = makeGrid();
  const multiplier = isFree ? 2 : 1;
  const result = evaluate(grid,totalBet,multiplier);
  await animateReels(grid);
  $("machine").classList.remove("playing");
  showWins(result);

  const balanceBeforeWin = state.balance;
  state.balance += result.total;
  state.returned += result.total;
  state.maxWin = Math.max(state.maxWin,result.total);
  if(result.freeAwarded) state.freeSpins += result.freeAwarded;
  state.history.unshift({
    time:new Date().toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"}),
    bet:isFree ? 0 : totalBet,
    win:result.total,
    free:isFree,
    awarded:result.freeAwarded
  });
  state.history = state.history.slice(0,50);
  saveState();

  if(result.total > 0) playWinSound(result.total >= totalBet*20);
  if(result.freeAwarded){
    setMessage("ボーナス図柄"+result.scatterCells.length+"個　無料回転10回");
  }else if(result.wins.length){
    const best = result.wins.reduce((a,b)=>a.amount>b.amount?a:b);
    setMessage(best.line+"ライン　"+SYMBOLS[best.symbol].name+" "+best.count+"個　"+fmt(result.total));
  }else if(result.total > 0){
    setMessage("配当 "+fmt(result.total));
  }else{
    setMessage(isFree ? "無料回転　残り"+state.freeSpins+"回" : "はずれ");
  }

  if(result.total >= totalBet*20 && !state.turbo){
    $("bigWinAmount").textContent = fmt(result.total);
    $("bigWin").classList.add("show");
    await countUpWin(result.total,balanceBeforeWin);
    await new Promise(r=>setTimeout(r,650));
    $("bigWin").classList.remove("show");
  }else{
    await countUpWin(result.total,balanceBeforeWin);
  }

  spinning = false;
  render();
  if(state.freeSpins > 0){
    setTimeout(spin,state.turbo ? 180 : 650);
  }else if(autoRemaining > 0){
    autoRemaining--;
    render();
    if(autoRemaining > 0 && state.balance >= bet()) setTimeout(spin,state.turbo ? 160 : 520);
    else autoRemaining = 0;
    render();
  }
}
function openModal(title,html){
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = html;
  $("modalBg").classList.add("show");
}
function closeModal(){ $("modalBg").classList.remove("show"); }
function paytableHTML(){
  const rows = Object.entries(SYMBOLS).filter(([,s])=>s.pay).sort((a,b)=>b[1].pay[2]-a[1].pay[2]).map(([,s])=>
    "<tr><td><div class='pay-symbol'>"+s.svg+"<span>"+s.name+"</span></div></td><td>"+s.pay[0]+"</td><td>"+s.pay[1]+"</td><td>"+s.pay[2]+"</td></tr>"
  ).join("");
  return "<p>配当は1ライン分のベットに対する倍率です。左端から連続してそろった場合に支払われます。ワイルドはボーナス以外の図柄の代わりになります。</p>"+
    "<table><thead><tr><th>図柄</th><th>3個</th><th>4個</th><th>5個</th></tr></thead><tbody>"+rows+"</tbody></table>"+
    "<h3>ボーナス</h3><p>ボーナス図柄が画面内に3個以上出ると、無料回転10回に入ります。あわせて総ベットの2倍、4個で10倍、5個以上で50倍を支払います。無料回転中の配当は2倍で、再びそろえば10回追加されます。</p>"+
    "<p class='note'>20ラインすべて有効です。結果は回転開始時に決まります。</p>";
}
function helpHTML(){
  return "<h3>遊び方</h3><ul>"+
    "<li>ベットを選び、「回す」を押します。</li>"+
    "<li>5列×3段、20ラインで判定します。</li>"+
    "<li>同じ図柄が左端から3個以上連続すると配当です。</li>"+
    "<li>ワイルドはボーナス以外の図柄の代わりになります。</li>"+
    "<li>ボーナス図柄3個以上で無料回転10回、配当2倍です。</li>"+
    "<li>自動は10回連続で回ります。もう一度押すと止まります。</li>"+
    "<li>残高、ベット、設定、履歴はこの端末に保存されます。</li></ul>"+
    "<h3>残高がなくなったら</h3><p>残高が最低ベット未満の場合、履歴画面から1日1回だけ1,000補充できます。</p>";
}
function historyHTML(){
  const rtp = state.wagered ? (state.returned/state.wagered*100).toFixed(1) : "0.0";
  const today = new Date().toISOString().slice(0,10);
  const canRescue = state.balance < BETS[0] && state.rescueDate !== today;
  const rows = state.history.length ? state.history.map(h=>
    "<div class='history-row'><span>"+h.time+(h.free?"　無料回転":"")+(h.awarded?"　無料回転＋10":"")+"</span><span>ベット "+fmt(h.bet)+"</span><strong>配当 "+fmt(h.win)+"</strong></div>"
  ).join("") : "<p class='note'>履歴はまだありません。</p>";
  return "<table><tbody>"+
    "<tr><td>回転数</td><td>"+fmt(state.spins)+"</td></tr>"+
    "<tr><td>累計ベット</td><td>"+fmt(state.wagered)+"</td></tr>"+
    "<tr><td>累計配当</td><td>"+fmt(state.returned)+"</td></tr>"+
    "<tr><td>実績還元率</td><td>"+rtp+"％</td></tr>"+
    "<tr><td>最大配当</td><td>"+fmt(state.maxWin)+"</td></tr></tbody></table>"+
    (canRescue ? "<p><button class='ghost on' id='rescueBtn' type='button'>1,000補充する</button></p>" : "")+
    "<h3>直近の履歴</h3>"+rows;
}

$("spinBtn").addEventListener("click",spin);
$("betDown").addEventListener("click",()=>{ if(state.betIndex>0){state.betIndex--;saveState();render();beep(240,.06,"sine",.03);} });
$("betUp").addEventListener("click",()=>{ if(state.betIndex<BETS.length-1){state.betIndex++;saveState();render();beep(300,.06,"sine",.03);} });
$("turboBtn").addEventListener("click",()=>{ state.turbo=!state.turbo;saveState();render(); });
$("soundBtn").addEventListener("click",()=>{ state.sound=!state.sound;saveState();render(); if(state.sound)beep(660,.1,"sine",.04); });
$("autoBtn").addEventListener("click",()=>{
  if(autoRemaining>0){ autoRemaining=0; render(); return; }
  autoRemaining = 10; render();
  if(!spinning) spin();
});
$("payBtn").addEventListener("click",()=>openModal("配当表",paytableHTML()));
$("helpBtn").addEventListener("click",()=>openModal("遊び方",helpHTML()));
$("historyBtn").addEventListener("click",()=>{
  openModal("履歴",historyHTML());
  const btn = $("rescueBtn");
  if(btn) btn.addEventListener("click",()=>{
    state.balance += 1000;
    state.rescueDate = new Date().toISOString().slice(0,10);
    saveState(); render(); closeModal(); setMessage("1,000補充しました");
  });
});
$("modalClose").addEventListener("click",closeModal);
$("modalBg").addEventListener("click",e=>{ if(e.target===$("modalBg")) closeModal(); });
document.addEventListener("keydown",e=>{
  if(e.code==="Space" && !$("modalBg").classList.contains("show")){ e.preventDefault(); spin(); }
  if(e.key==="Escape") closeModal();
});

buildInitialReels();
render();
if(state.freeSpins>0) setMessage("無料回転が"+state.freeSpins+"回残っています");
