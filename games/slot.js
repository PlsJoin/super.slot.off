"use strict";
const BETS = [20,40,60,100,200,400,600,1000,2000,5000];
const SYMBOLS = {
  lemon:{name:"レモン",weight:20,pays:[0.1,0.8,2.5,8],svg:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="58" rx="34" ry="25" fill="#f4c20d" transform="rotate(-24 50 58)"/><path d="M62 28c9-12 24-13 30-12-2 9-9 22-24 24z" fill="#2e9e57"/><ellipse cx="39" cy="49" rx="12" ry="7" fill="#ffe680" transform="rotate(-24 39 49)"/></svg>'},
  cherry:{name:"さくらんぼ",weight:18,pays:[0.1,0.8,2.5,8],svg:'<svg viewBox="0 0 100 100"><path d="M38 58C45 35 62 22 82 16M64 66c2-20 8-35 18-50" fill="none" stroke="#287a3d" stroke-width="6" stroke-linecap="round"/><path d="M70 14c10-8 24-7 28-5-4 9-14 18-28 15z" fill="#35a852"/><circle cx="34" cy="70" r="20" fill="#c81f2d"/><circle cx="68" cy="74" r="19" fill="#e02b37"/><circle cx="27" cy="62" r="6" fill="#ffb3ba"/><circle cx="61" cy="66" r="5" fill="#ffc0c6"/></svg>'},
  star:{name:"星",weight:14,pays:[0.2,1.5,5,15],svg:'<svg viewBox="0 0 100 100"><path d="M50 5l13 29 32 4-24 21 7 32-28-17-28 17 7-32L5 38l32-4z" fill="#f2b705" stroke="#9a6a00" stroke-width="4" stroke-linejoin="round"/><path d="M50 18l8 18-8 34-8-34z" fill="#ffe066" opacity=".75"/></svg>'},
  bell:{name:"鈴",weight:11,pays:[0.2,2,6,20],svg:'<svg viewBox="0 0 100 100"><path d="M50 12a8 8 0 110 16 8 8 0 010-16z" fill="#8a6a24"/><path d="M50 24c18 0 29 13 29 34l7 18H14l7-18c0-21 11-34 29-34z" fill="#e5b83b" stroke="#8a6a24" stroke-width="4"/><path d="M25 66h50" stroke="#fff0a8" stroke-width="6"/><circle cx="50" cy="86" r="8" fill="#8a6a24"/></svg>'},
  bar:{name:"BAR",weight:12,pays:[0.2,1.5,5,15],svg:'<svg viewBox="0 0 100 100"><rect x="8" y="28" width="84" height="44" rx="7" fill="#171717" stroke="#d8b45a" stroke-width="5"/><text x="50" y="62" text-anchor="middle" font-family="Arial Black,Arial" font-size="27" font-weight="900" fill="#fff6d8" letter-spacing="2">BAR</text></svg>'},
  diamond:{name:"宝石",weight:8,pays:[0.5,4,15,50],svg:'<svg viewBox="0 0 100 100"><path d="M25 18h50l17 25-42 47L8 43z" fill="#62c7e8" stroke="#176b8a" stroke-width="4" stroke-linejoin="round"/><path d="M8 43h84M25 18l17 25 8-25 8 25 17-25M42 43l8 47 8-47" fill="none" stroke="#e8fbff" stroke-width="4" stroke-linejoin="round"/></svg>'},
  seven:{name:"7",weight:4,pays:[1,12,50,250],svg:'<svg viewBox="0 0 100 100"><text x="50" y="82" text-anchor="middle" font-family="Arial Black,Arial" font-size="88" font-weight="900" fill="#c81f2d" stroke="#fff6d8" stroke-width="3">7</text></svg>'},
  wild:{name:"ワイルド",weight:3,pays:[2,30,150,600],svg:'<svg viewBox="0 0 100 100"><path d="M50 3l9 25 25-12-13 24 27 7-25 12 18 20-28-5-3 27-14-24-24 14 7-27-27 3 20-18-24-14 27-3z" fill="#173d29" stroke="#d8b45a" stroke-width="4" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" font-size="17" font-weight="900" fill="#f3d98b">ワイルド</text></svg>'},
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
    const raw = localStorage.getItem("supercasino-v1") || localStorage.getItem("supercasino-v1-backup");
    if(!raw) return defaultState();
    const loaded = Object.assign(defaultState(), JSON.parse(raw));
    loaded.balance = Number.isFinite(Number(loaded.balance)) ? Math.max(0, Math.round(Number(loaded.balance))) : 10000;
    return loaded;
  }catch(e){ return defaultState(); }
}
function saveState(){
  try{
    const raw = JSON.stringify(state);
    localStorage.setItem("supercasino-v1", raw);
    localStorage.setItem("supercasino-v1-backup", raw);
  }catch(e){}
}
function bet(){ return BETS[state.betIndex]; }
function randomSymbol(){ return BAG[Math.floor(Math.random()*BAG.length)]; }
function makeGrid(){
  return Array.from({length:3},()=>Array.from({length:5},randomSymbol));
}
function evaluate(grid,totalBet,multiplier){
  const wins=[]; let total=0;
  for(let row=0;row<3;row++){
    let col=0;
    while(col<5){
      if(grid[row][col]==="scatter"){ col++; continue; }
      let symbol=null, count=0, end=col;
      while(end<5){
        const key=grid[row][end];
        if(key==="scatter") break;
        if(symbol===null){
          if(key!=="wild") symbol=key;
          count++; end++;
        }else if(key===symbol || key==="wild"){
          count++; end++;
        }else break;
      }
      if(symbol===null && count>=2) symbol="wild";
      if(symbol && count>=2){
        const amount=SYMBOLS[symbol].pays[count-2]*totalBet*multiplier;
        const cells=[];
        for(let c=col;c<end;c++) cells.push([row,c]);
        wins.push({row:row+1,symbol,count,amount,cells});
        total+=amount;
        col=end;
      }else col++;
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
  return '<div class="cell" data-symbol="'+key+'">'+s.svg+'</div>';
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
let audioBus = null;
let noiseBuffer = null;
function ensureAudio(){
  if(!state.sound) return null;
  try{
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === "suspended") audioCtx.resume();
    if(!audioBus){
      const ctx = audioCtx;
      const input = ctx.createGain();
      input.gain.value = .9;
      const toneFilter = ctx.createBiquadFilter();
      toneFilter.type = "lowpass";
      toneFilter.frequency.value = 5200;
      toneFilter.Q.value = .35;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -20;
      compressor.knee.value = 24;
      compressor.ratio.value = 3;
      compressor.attack.value = .006;
      compressor.release.value = .22;
      const master = ctx.createGain();
      master.gain.value = .38;
      input.connect(toneFilter);
      toneFilter.connect(compressor);
      compressor.connect(master);
      master.connect(ctx.destination);

      const reverb = ctx.createConvolver();
      const length = Math.floor(ctx.sampleRate * 1.15);
      const impulse = ctx.createBuffer(2,length,ctx.sampleRate);
      for(let ch=0;ch<2;ch++){
        const data = impulse.getChannelData(ch);
        for(let i=0;i<length;i++){
          data[i] = (Math.random()*2-1) * Math.pow(1-i/length,3.2);
        }
      }
      reverb.buffer = impulse;
      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = "lowpass";
      reverbFilter.frequency.value = 2800;
      const reverbGain = ctx.createGain();
      reverbGain.gain.value = .07;
      input.connect(reverb);
      reverb.connect(reverbFilter);
      reverbFilter.connect(reverbGain);
      reverbGain.connect(compressor);
      audioBus = input;

      noiseBuffer = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      let last = 0;
      for(let i=0;i<noiseData.length;i++){
        const white = Math.random()*2-1;
        last = last*.72 + white*.28;
        noiseData[i] = last*1.7;
      }
    }
    return audioCtx;
  }catch(e){ return null; }
}
function connectPan(ctx,node,pan){
  if(ctx.createStereoPanner){
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan || 0;
    node.connect(panner);
    panner.connect(audioBus);
  }else{
    node.connect(audioBus);
  }
}
function softTone(freq,startTime,duration,volume,type,pan,slideTo){
  const ctx = audioCtx; if(!ctx || !audioBus) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq,startTime);
  if(slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo,startTime + duration);
  filter.type = "lowpass";
  filter.frequency.value = Math.min(4200,Math.max(900,freq*4));
  filter.Q.value = .3;
  gain.gain.setValueAtTime(0,startTime);
  gain.gain.linearRampToValueAtTime(volume,startTime + .008);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0001,volume*.32),startTime + duration*.55);
  gain.gain.exponentialRampToValueAtTime(.0001,startTime + duration);
  osc.connect(filter); filter.connect(gain);
  connectPan(ctx,gain,pan);
  osc.start(startTime); osc.stop(startTime + duration + .03);
}
function noiseBurst(startTime,duration,volume,filterType,frequency,q,pan,sweepTo){
  const ctx = audioCtx; if(!ctx || !audioBus || !noiseBuffer) return;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType || "lowpass";
  filter.frequency.setValueAtTime(frequency,startTime);
  if(sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo,startTime + duration);
  filter.Q.value = q || .6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0,startTime);
  gain.gain.linearRampToValueAtTime(volume,startTime + Math.min(.018,duration*.25));
  gain.gain.exponentialRampToValueAtTime(.0001,startTime + duration);
  source.connect(filter); filter.connect(gain);
  connectPan(ctx,gain,pan);
  source.start(startTime,Math.random()*.5);
  source.stop(startTime + duration + .03);
}
function playButtonClick(up){
  const ctx = ensureAudio(); if(!ctx) return;
  const t = ctx.currentTime;
  noiseBurst(t,.045,.055,"bandpass",up ? 1150 : 900,.8,0);
  softTone(up ? 210 : 180,t,.07,.045,"sine",0,up ? 165 : 145);
}
function playSpinSound(){
  const ctx = ensureAudio(); if(!ctx) return;
  const t = ctx.currentTime;
  noiseBurst(t,.05,.07,"bandpass",950,.8,0);
  softTone(165,t,.11,.07,"sine",0,120);
  noiseBurst(t + .025,.42,.035,"bandpass",650,1.1,0,1750);
  softTone(392,t + .04,.22,.018,"triangle",-.08,587);
  softTone(523,t + .1,.2,.014,"triangle",.08,784);
}
function playReelStop(col){
  const ctx = ensureAudio(); if(!ctx) return;
  const t = ctx.currentTime;
  const pan = -.28 + col*.14;
  noiseBurst(t,.075,.11,"lowpass",620,.55,pan);
  noiseBurst(t,.035,.045,"bandpass",1250,.7,pan);
  softTone(118 + col*7,t,.13,.11,"sine",pan,72 + col*4);
  softTone(236 + col*10,t + .004,.055,.025,"triangle",pan,190 + col*8);
}
function coinNote(freq,startTime,volume,pan){
  softTone(freq,startTime,.42,volume,"triangle",pan);
  softTone(freq*2,startTime,.3,volume*.34,"sine",pan);
  softTone(freq*2.98,startTime,.18,volume*.1,"sine",pan);
  noiseBurst(startTime,.035,volume*.22,"bandpass",Math.min(3200,freq*3),.8,pan);
}
function playWinSound(ratio,freeAwarded){
  const ctx = ensureAudio(); if(!ctx) return;
  const tier = freeAwarded || ratio >= 50 ? 3 : ratio >= 20 ? 2 : ratio >= 5 ? 1 : 0;
  const start = ctx.currentTime + .03;
  const melodies = [
    [659.25,783.99,987.77],
    [659.25,783.99,987.77,1318.51],
    [587.33,739.99,880,1174.66,1479.98],
    [587.33,739.99,880,1174.66,1479.98,1760]
  ];
  const notes = melodies[tier];
  const step = tier >= 2 ? .13 : .15;
  softTone(196,start,1.15,.045,"triangle",-.1);
  softTone(294,start,1.05,.03,"sine",.1);
  notes.forEach((freq,i)=>{
    const pan = notes.length === 1 ? 0 : -.3 + i/(notes.length-1)*.6;
    coinNote(freq,start + i*step,.052 + tier*.006,pan);
    if(tier >= 2 && i >= 2) coinNote(freq/2,start + i*step + .025,.022,-pan*.6);
  });
  const end = start + notes.length*step + .08;
  const chord = tier >= 2 ? [392,493.88,587.33,783.99] : [392,493.88,587.33];
  chord.forEach((freq,i)=>softTone(freq,end,1.15 + tier*.15,.032 + tier*.004,"triangle",-.2 + i*.13));
  if(tier >= 1){
    [1174.66,1318.51,1567.98].slice(0,tier + 1).forEach((freq,i)=>{
      coinNote(freq,end + .12 + i*.11,.026,i%2 ? .26 : -.26);
    });
  }
  if(tier === 3){
    for(let i=0;i<7;i++){
      noiseBurst(end + .05 + i*.075,.06,.018,"bandpass",2200 + (i%3)*350,.9,-.3 + i*.1);
    }
  }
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
        playReelStop(col);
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
  playSpinSound();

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

  if(result.total > 0) playWinSound(result.total / Math.max(1,totalBet),result.freeAwarded);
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
  return "<p>横の列で、同じ図柄が隣同士2つ以上そろうと配当です。3つの横列それぞれで判定し、複数そろえば合計されます。ワイルドはボーナス以外の図柄の代わりになります。倍率は総ベットに対する倍率です。</p>"+
  "<table><thead><tr><th>図柄</th><th>2個</th><th>3個</th><th>4個</th><th>5個</th></tr></thead><tbody>"+rows+"</tbody></table>"+
  "<h3>ボーナス</h3><p>ボーナス図柄が画面内に3個以上出ると無料回転10回に入ります。あわせて総ベットの2倍、4個で10倍、5個以上で50倍を支払います。無料回転中の配当は2倍です。</p>";
}
function helpHTML(){
  return "<ul>"+
  "<li>ベットを選び、「回す」を押します。</li>"+
  "<li>横の列で、同じ図柄が隣同士2つ以上そろうと配当です。3つの横列それぞれで判定します。</li>"+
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
$("betDown").addEventListener("click",()=>{ if(state.betIndex>0){state.betIndex--;saveState();render();playButtonClick(false);} });
$("betUp").addEventListener("click",()=>{ if(state.betIndex<BETS.length-1){state.betIndex++;saveState();render();playButtonClick(true);} });
$("soundBtn").addEventListener("click",()=>{ state.sound=!state.sound;saveState();render(); if(state.sound)playButtonClick(true); });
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
