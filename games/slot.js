"use strict";
const BETS = [20,40,60,100,200,400,600,1000,2000,5000];
const SYMBOLS = {
  lemon:{name:"レモン",weight:20,pays:[0.25,2,5,15],svg:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="58" rx="34" ry="25" fill="#f4c20d" transform="rotate(-24 50 58)"/><path d="M62 28c9-12 24-13 30-12-2 9-9 22-24 24z" fill="#2e9e57"/><ellipse cx="39" cy="49" rx="12" ry="7" fill="#ffe680" transform="rotate(-24 39 49)"/></svg>'},
  cherry:{name:"さくらんぼ",weight:18,pays:[0.25,2,5,15],svg:'<svg viewBox="0 0 100 100"><path d="M38 58C45 35 62 22 82 16M64 66c2-20 8-35 18-50" fill="none" stroke="#287a3d" stroke-width="6" stroke-linecap="round"/><path d="M70 14c10-8 24-7 28-5-4 9-14 18-28 15z" fill="#35a852"/><circle cx="34" cy="70" r="20" fill="#c81f2d"/><circle cx="68" cy="74" r="19" fill="#e02b37"/><circle cx="27" cy="62" r="6" fill="#ffb3ba"/><circle cx="61" cy="66" r="5" fill="#ffc0c6"/></svg>'},
  star:{name:"星",weight:14,pays:[0.5,4,10,25],svg:'<svg viewBox="0 0 100 100"><path d="M50 5l13 29 32 4-24 21 7 32-28-17-28 17 7-32L5 38l32-4z" fill="#f2b705" stroke="#9a6a00" stroke-width="4" stroke-linejoin="round"/><path d="M50 18l8 18-8 34-8-34z" fill="#ffe066" opacity=".75"/></svg>'},
  bell:{name:"鈴",weight:11,pays:[0.5,5,15,40],svg:'<svg viewBox="0 0 100 100"><path d="M50 12a8 8 0 110 16 8 8 0 010-16z" fill="#8a6a24"/><path d="M50 24c18 0 29 13 29 34l7 18H14l7-18c0-21 11-34 29-34z" fill="#e5b83b" stroke="#8a6a24" stroke-width="4"/><path d="M25 66h50" stroke="#fff0a8" stroke-width="6"/><circle cx="50" cy="86" r="8" fill="#8a6a24"/></svg>'},
  bar:{name:"BAR",weight:12,pays:[0.5,4,12,30],svg:'<svg viewBox="0 0 100 100"><rect x="8" y="28" width="84" height="44" rx="7" fill="#171717" stroke="#d8b45a" stroke-width="5"/><text x="50" y="62" text-anchor="middle" font-family="Arial Black,Arial" font-size="27" font-weight="900" fill="#fff6d8" letter-spacing="2">BAR</text></svg>'},
  diamond:{name:"宝石",weight:8,pays:[1,9,35,120],svg:'<svg viewBox="0 0 100 100"><path d="M25 18h50l17 25-42 47L8 43z" fill="#62c7e8" stroke="#176b8a" stroke-width="4" stroke-linejoin="round"/><path d="M8 43h84M25 18l17 25 8-25 8 25 17-25M42 43l8 47 8-47" fill="none" stroke="#e8fbff" stroke-width="4" stroke-linejoin="round"/></svg>'},
  seven:{name:"7",weight:4,pays:[3,30,120,600],svg:'<svg viewBox="0 0 100 100"><text x="50" y="82" text-anchor="middle" font-family="Arial Black,Arial" font-size="88" font-weight="900" fill="#c81f2d" stroke="#fff6d8" stroke-width="3">7</text></svg>'},
  wild:{name:"ワイルド",weight:3,pays:[5,100,500,2000],svg:'<svg viewBox="0 0 100 100"><path d="M50 3l9 25 25-12-13 24 27 7-25 12 18 20-28-5-3 27-14-24-24 14 7-27-27 3 20-18-24-14 27-3z" fill="#173d29" stroke="#d8b45a" stroke-width="4" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" font-size="17" font-weight="900" fill="#f3d98b">ワイルド</text></svg>'},
  scatter:{name:"ボーナス",weight:2,pays:null,svg:'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#c63b32" stroke="#f3d98b" stroke-width="6"/><circle cx="50" cy="50" r="31" fill="none" stroke="#ffe9a8" stroke-width="3" stroke-dasharray="6 5"/><text x="50" y="58" text-anchor="middle" font-size="18" font-weight="900" fill="#fff6d8">ボーナス</text></svg>'}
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
  return {balance:10000,betIndex:3,freeSpins:0,sound:true,spins:0,wagered:0,returned:0,maxWin:0,history:[]};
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
  const wins=[]; let total=0;
  for(let row=0;row<3;row++){
    let symbol=null, count=0;
    for(let col=0;col<5;col++){
      const key=grid[row][col];
      if(key==="scatter") break;
      if(symbol===null){
        if(key!=="wild") symbol=key;
        count++;
      }else if(key===symbol || key==="wild"){
        count++;
      }else break;
    }
    if(symbol===null && count>=2) symbol="wild";
    if(symbol && count>=2){
      const amount=SYMBOLS[symbol].pays[count-2]*totalBet*multiplier;
      const cells=[];
      for(let col=0;col<count;col++) cells.push([row,col]);
      wins.push({row:row+1,symbol,count,amount,cells});
      total+=amount;
    }
  }
  const scatterCells=[];
  grid.forEach((row,r)=>row.forEach((key,c)=>{if(key==="scatter")scatterCells.push([r,c]);}));
  let scatterWin=0,freeAwarded=0;
  if(scatterCells.length>=3){
    const mult=scatterCells.length===3?2:scatterCells.length===4?10:50;
    scatterWin=totalBet*mult*multiplier; freeAwarded=10; total+=scatterWin;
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
  $("soundBtn").textContent = state.sound ? "音 オン" : "音 オフ";
  $("soundBtn").classList.toggle("on",state.sound);
  $("autoLabel").textContent = autoRemaining > 0 ? fmt(autoRemaining) : "切";
  $("autoBtn").classList.toggle("on",autoRemaining > 0);
  const locked = spinning || state.freeSpins > 0;
  $("betDown").disabled = locked || state.betIndex <= 0;
  $("betUp").disabled = locked || state.betIndex >= BETS.length - 1;
  $("spinBtn").disabled = spinning;
  $("spinBtn").textContent = spinning ? "回転中" : state.freeSpins > 0 ? "無料回転 残り"+state.freeSpins : "回す";
}
function setMessage(text){ $("message").textContent = text; }
function ensureAudio(){
  if(!state.sound) return null;
  try{
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }catch(e){ return null; }
}
function beep(freq,duration,type,volume){
  const ctx = ensureAudio(); if(!ctx) return;
  try{
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine"; osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || .05,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + duration);
  }catch(e){}
}
function pianoNote(freq,startTime,duration,volume){
  const ctx = audioCtx; if(!ctx) return;
  const master = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.setValueAtTime(Math.min(5200,freq*6),startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(900,freq*2),startTime + duration);
  master.gain.setValueAtTime(0,startTime);
  master.gain.linearRampToValueAtTime(volume,startTime + .006);
  master.gain.exponentialRampToValueAtTime(volume*.28,startTime + .16);
  master.gain.exponentialRampToValueAtTime(.0001,startTime + duration);
  master.connect(filter); filter.connect(ctx.destination);
  [[1,"triangle",1],[2,"sine",.42],[3,"sine",.16],[4,"sine",.06]].forEach(([mult,type,level])=>{
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq*mult,startTime);
    gain.gain.value = level;
    osc.connect(gain); gain.connect(master);
    osc.start(startTime); osc.stop(startTime + duration + .03);
  });
}
function playWinSound(big){
  const ctx = ensureAudio(); if(!ctx) return;
  const notes = big
    ? [523.25,659.25,783.99,1046.5,1318.5,1567.98,2093]
    : [523.25,659.25,783.99,1046.5];
  const start = ctx.currentTime + .02;
  notes.forEach((freq,i)=>pianoNote(freq,start + i*.105,big ? 1.15 : .82,big ? .16 : .13));
  if(big) [261.63,329.63,392,523.25].forEach(freq=>pianoNote(freq,start + notes.length*.105,1.5,.09));
}
function clearHighlights(){
  document.querySelectorAll(".cell.win,.cell.scatter-win").forEach(el=>el.classList.remove("win","scatter-win"));
}
function animateReels(grid){
  return new Promise(resolve=>{
    const reels = [...$("reels").children];
    finalCells = [[],[],[]];
    let finished = 0;
    reels.forEach((reel,col)=>{
      const strip = reel.firstElementChild;
      const extra = 18 + col*5;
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
      const duration = 950 + col*260;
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
  result.wins.forEach(win=>{
    win.cells.forEach(([row,col])=>finalCells[row][col].classList.add("win"));
  });
  if(result.scatterCells.length>=3) result.scatterCells.forEach(([row,col])=>finalCells[row][col].classList.add("scatter-win"));
}
function countUpWin(amount,balanceBefore){
  return new Promise(resolve=>{
    if(amount <= 0){ $("winDisplay").textContent = "0"; resolve(); return; }
    const start = performance.now(), duration = Math.min(1800,650 + amount / Math.max(1,bet()) * 45);
    function frame(now){
      const p = Math.min(1,(now-start)/duration);
      const eased = 1 - Math.pow(1-p,3);
      $("winDisplay").textContent = fmt(amount * eased);
      $("bigWinAmount").textContent = fmt(amount * eased);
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
    setMessage("残高不足のためベットできません");
    autoRemaining = 0; render(); return;
  }
  spinning = true;
  $("machine").classList.remove("win-glow");
  $("machine").classList.add("playing");
  clearHighlights();
  $("bigWin").classList.remove("show","big");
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
  if(result.total > 0) $("machine").classList.add("win-glow");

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
    setMessage("横列が"+result.wins.length+"つそろった　配当 "+fmt(result.total));
  }else if(result.total > 0){
    setMessage("配当 "+fmt(result.total));
  }else{
    setMessage(isFree ? "無料回転　残り"+state.freeSpins+"回" : "はずれ");
  }

  if(result.total > 0){
    const isBig = result.total >= totalBet*20;
    $("bigWinTitle").textContent = result.freeAwarded ? "ボーナス" : isBig ? "大当たり" : "配当";
    $("bigWinDetail").textContent = result.freeAwarded
      ? "無料回転10回"
      : result.wins.length ? "横列が"+result.wins.length+"つそろった" : "";
    $("bigWinAmount").textContent = "0";
    $("bigWin").classList.toggle("big",isBig || !!result.freeAwarded);
    $("bigWin").classList.add("show");
    await countUpWin(result.total,balanceBeforeWin);
    await new Promise(r=>setTimeout(r,isBig || result.freeAwarded ? 850 : 520));
    $("bigWin").classList.remove("show","big");
  }
  $("machine").classList.remove("win-glow");

  spinning = false;
  render();
  if(state.freeSpins > 0){
    setTimeout(spin,650);
  }else if(autoRemaining > 0){
    autoRemaining--;
    render();
    if(autoRemaining > 0 && state.balance >= bet()) setTimeout(spin,520);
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
  const rows=Object.entries(SYMBOLS).filter(([,s])=>s.pays).sort((a,b)=>b[1].pays[3]-a[1].pays[3]).map(([,s])=>
    "<tr><td><div class='pay-symbol'>"+s.svg+"<span>"+s.name+"</span></div></td><td>"+s.pays[0]+"倍</td><td>"+s.pays[1]+"倍</td><td>"+s.pays[2]+"倍</td><td>"+s.pays[3]+"倍</td></tr>").join("");
  return "<p>横の列で、左から同じ図柄が2つ以上そろうと配当です。3つの横列それぞれで判定し、複数そろえば合計されます。ワイルドはボーナス以外の図柄の代わりになります。倍率は総ベットに対する倍率です。</p>"+
  "<table><thead><tr><th>図柄</th><th>2個</th><th>3個</th><th>4個</th><th>5個</th></tr></thead><tbody>"+rows+"</tbody></table>"+
  "<h3>ボーナス</h3><p>ボーナス図柄が画面内に3個以上出ると無料回転10回に入ります。あわせて総ベットの2倍、4個で10倍、5個以上で50倍を支払います。無料回転中の配当は2倍です。</p>";
}
function helpHTML(){
  return "<ul>"+
  "<li>ベットを選び、「回す」を押します。</li>"+
  "<li>横の列で、左から同じ図柄が2つ以上そろうと配当です。3つの横列それぞれで判定します。</li>"+
  "<li>ワイルドはボーナス以外の図柄の代わりになります。</li>"+
  "<li>ボーナス図柄3個以上で無料回転10回、配当2倍です。</li>"+
  "<li>自動は10回連続で回ります。もう一度押すと止まります。</li>"+
  "</ul>";
}
function historyHTML(){
  const rows = state.history.length ? state.history.map(h=>
    "<div class='history-row'><span>"+h.time+(h.free?"　無料回転":"")+(h.awarded?"　無料回転＋10":"")+"</span><span>ベット "+fmt(h.bet)+"</span><strong>配当 "+fmt(h.win)+"</strong></div>"
  ).join("") : "<p>履歴はまだありません。</p>";
  return "<h3>直近の履歴</h3>"+rows;
}

$("spinBtn").addEventListener("click",spin);
$("betDown").addEventListener("click",()=>{ if(state.betIndex>0){state.betIndex--;saveState();render();beep(240,.06,"sine",.03);} });
$("betUp").addEventListener("click",()=>{ if(state.betIndex<BETS.length-1){state.betIndex++;saveState();render();beep(300,.06,"sine",.03);} });
$("soundBtn").addEventListener("click",()=>{ state.sound=!state.sound;saveState();render(); if(state.sound)beep(660,.1,"sine",.04); });
$("autoBtn").addEventListener("click",()=>{
  if(autoRemaining>0){ autoRemaining=0; render(); return; }
  autoRemaining = 10; render();
  if(!spinning) spin();
});
$("payBtn").addEventListener("click",()=>openModal("配当表",paytableHTML()));
$("helpBtn").addEventListener("click",()=>openModal("遊び方",helpHTML()));
$("historyBtn").addEventListener("click",()=>openModal("履歴",historyHTML()));
$("modalClose").addEventListener("click",closeModal);
$("modalBg").addEventListener("click",e=>{ if(e.target===$("modalBg")) closeModal(); });
document.addEventListener("keydown",e=>{
  if(e.code==="Space" && !$("modalBg").classList.contains("show")){ e.preventDefault(); spin(); }
  if(e.key==="Escape") closeModal();
});

buildInitialReels();
render();
if(state.freeSpins>0) setMessage("無料回転が"+state.freeSpins+"回残っています");
else if(state.balance<BETS[0]) setMessage("残高不足のためベットできません");
