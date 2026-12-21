"use strict";
const BETS = [20,40,60,100,200,400,600,1000,2000,5000];
const SYMBOLS = {
  lemon:{name:"レモン",weight:32,pays:[0,1.05,1.6,4],svg:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="57" rx="33" ry="24" fill="#d9a41f" stroke="#6e4f0e" stroke-width="4" transform="rotate(-22 50 57)"/><ellipse cx="50" cy="57" rx="24" ry="16" fill="none" stroke="#8a5f10" stroke-width="2.5" transform="rotate(-22 50 57)"/><path d="M34 44l32 26M66 44L34 70" stroke="#8a5f10" stroke-width="2.5"/><path d="M63 30c6-10 17-14 25-13-1 8-7 17-19 19z" fill="#0f3d27"/></svg>'},
  cherry:{name:"チェリー",weight:30,pays:[0,1.05,1.6,4],svg:'<svg viewBox="0 0 100 100"><path d="M36 60C44 38 60 24 80 17M63 68c1-19 7-36 17-51" fill="none" stroke="#33250f" stroke-width="4" stroke-linecap="round"/><path d="M68 15c9-8 21-9 26-7-3 8-12 16-24 15z" fill="#0f3d27"/><circle cx="34" cy="71" r="19" fill="#9c1710" stroke="#4a0b06" stroke-width="4"/><circle cx="66" cy="75" r="18" fill="#b51f16" stroke="#4a0b06" stroke-width="4"/><circle cx="27" cy="63" r="4" fill="#ffd9b0" opacity=".95"/><circle cx="59" cy="67" r="3.5" fill="#ffd9b0" opacity=".95"/></svg>'},
  star:{name:"スター",weight:11,pays:[0,1.2,2.4,8],svg:'<svg viewBox="0 0 100 100"><path d="M50 8l12 27 29 3-22 19 7 29-26-16-26 16 7-29L9 38l29-3z" fill="#c08a12" stroke="#5e4208" stroke-width="4" stroke-linejoin="round"/><path d="M50 22l7 15 16 2-12 11 4 16-15-9-15 9 4-16-12-11 16-2z" fill="none" stroke="#ffe9a8" stroke-width="2.5" stroke-linejoin="round"/></svg>'},
  bell:{name:"ベル",weight:7,pays:[0,1.5,3.6,14],svg:'<svg viewBox="0 0 100 100"><circle cx="50" cy="17" r="6" fill="none" stroke="#5e4208" stroke-width="4"/><path d="M50 25c16 0 27 12 27 31l6 17H17l6-17c0-19 11-31 27-31z" fill="#c08a12" stroke="#5e4208" stroke-width="4"/><path d="M50 25c16 0 27 12 27 31l6 17H50z" fill="#8a5f10"/><path d="M24 64h52" stroke="#5e4208" stroke-width="4"/><circle cx="50" cy="84" r="7" fill="#5e4208"/></svg>'},
  bar:{name:"BAR",weight:9,pays:[0,1.2,2.4,8],svg:'<svg viewBox="0 0 100 100"><rect x="7" y="27" width="86" height="46" fill="#100e0a" stroke="#8a5f10" stroke-width="4"/><rect x="13" y="33" width="74" height="34" fill="none" stroke="#8a5f10" stroke-width="2"/><text x="52" y="61" text-anchor="middle" font-family="Georgia,serif" font-size="25" font-weight="700" fill="#ffe9a8" letter-spacing="5">BAR</text></svg>'},
  diamond:{name:"ダイヤ",weight:4,pays:[0,2.5,8,37.5],svg:'<svg viewBox="0 0 100 100"><path d="M27 18h46l16 24-39 46L11 42z" fill="#5ea3ad" stroke="#1f565e" stroke-width="4" stroke-linejoin="round"/><path d="M27 18l14 24 9-24 9 24 14-24M11 42h78M41 42l9 46 9-46" fill="none" stroke="#eafcff" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 42l9-24h14l16 24z" fill="#357d89"/></svg>'},
  seven:{name:"7",weight:2,pays:[0,7,30,180],svg:'<svg viewBox="0 0 100 100"><text x="53" y="84" text-anchor="middle" font-family="Georgia,serif" font-size="86" font-weight="700" fill="#241605">7</text><text x="50" y="81" text-anchor="middle" font-family="Georgia,serif" font-size="86" font-weight="700" fill="#9c1710" stroke="#8a5f10" stroke-width="2">7</text></svg>'},
  wild:{name:"ワイルド",weight:3,pays:[0,15,70,450],svg:'<svg viewBox="0 0 100 100"><path d="M50 6l38 44-38 44L12 50z" fill="#0f3d27" stroke="#8a5f10" stroke-width="4" stroke-linejoin="round"/><path d="M50 16l29 34-29 34-29-34z" fill="none" stroke="#8a5f10" stroke-width="2" stroke-linejoin="round"/><text x="51" y="56" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#ffe9a8" letter-spacing="2">WILD</text></svg>'},
  scatter:{name:"ボーナス",weight:2,pays:null,svg:'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="41" fill="#4a0b06" stroke="#8a5f10" stroke-width="4"/><circle cx="50" cy="50" r="33" fill="none" stroke="#8a5f10" stroke-width="2"/><circle cx="50" cy="50" r="27" fill="none" stroke="#ffe9a8" stroke-width="1.5" stroke-dasharray="3 4" opacity=".9"/><text x="51" y="56" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#ffe9a8" letter-spacing="2">BONUS</text></svg>'}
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
const PAY_LINES = [
  [[0,0],[0,1],[0,2],[0,3],[0,4]],
  [[1,0],[1,1],[1,2],[1,3],[1,4]],
  [[2,0],[2,1],[2,2],[2,3],[2,4]]
];
const SUPER_CHANCE = 1/260;
function evaluate(grid,totalBet,multiplier){
  const wins=[]; let total=0;
  PAY_LINES.forEach((line,lineIndex)=>{
    const seq=line.map(([row,col])=>grid[row][col]);
    let col=0;
    while(col<5){
      if(seq[col]==="scatter"){ col++; continue; }
      let symbol=null, count=0, end=col;
      while(end<5){
        const key=seq[end];
        if(key==="scatter") break;
        if(symbol===null){
          if(key!=="wild") symbol=key;
          count++; end++;
        }else if(key===symbol || key==="wild"){
          count++; end++;
        }else break;
      }
      if(symbol===null && count>=3) symbol="wild";
      if(symbol && count>=3){
        const amount=SYMBOLS[symbol].pays[count-2]*totalBet*multiplier;
        wins.push({row:lineIndex+1,symbol,count,amount,cells:line.slice(col,end)});
        total+=amount;
        col=end;
      }else col++;
    }
  });
  const scatterCells=[];
  grid.forEach((row,r)=>row.forEach((key,c)=>{if(key==="scatter")scatterCells.push([r,c]);}));
  let scatterWin=0,freeAwarded=0;
  if(scatterCells.length>=3){
    const mult=scatterCells.length===3?2:scatterCells.length===4?10:50;
    scatterWin=totalBet*mult*multiplier; freeAwarded=10; total+=scatterWin;
  }
  return {wins,scatterCells,scatterWin,freeAwarded,total};
}
function makeSuperGrid(){
  for(let attempt=0;attempt<1000;attempt++){
    const grid=makeGrid();
    grid[1]=["diamond","diamond","diamond","diamond","diamond"];
    for(const row of [0,2]) for(let col=0;col<5;col++) if(grid[row][col]==="scatter") grid[row][col]="lemon";
    if(evaluate(grid,1,1).total===43.5) return grid;
  }
  return [["bell","bell","bell","bell","lemon"],["diamond","diamond","diamond","diamond","diamond"],["star","star","star","star","lemon"]];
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
let audioUnlocked = false;
let noiseBuffer = null;
function ensureAudio(){
  if(!state.sound) return null;
  try{
    try{ if(navigator.audioSession) navigator.audioSession.type = "playback"; }catch(e){}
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
      master.gain.value = .8;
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
function unlockAudio(){
  if(!state.sound) return;
  const ctx = ensureAudio();
  if(!ctx) return;
  if(ctx.state === "suspended") ctx.resume();
  if(!audioUnlocked){
    audioUnlocked = true;
    try{
      const source = ctx.createBufferSource();
      source.buffer = ctx.createBuffer(1,1,ctx.sampleRate);
      source.connect(ctx.destination);
      source.start(0);
    }catch(e){}
  }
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
function playReachSound(){
  const ctx = ensureAudio(); if(!ctx) return;
  const t = ctx.currentTime;
  softTone(523.25,t,.5,.035,"triangle",0,659.25);
  softTone(783.99,t + .16,.55,.03,"triangle",0,987.77);
}
function playTick(step){
  const ctx = ensureAudio(); if(!ctx) return;
  const t = ctx.currentTime;
  noiseBurst(t,.03,.028,"bandpass",1500 + step*90,.9,0);
  softTone(880 + step*55,t,.06,.016,"sine",0);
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
function isReach(grid,col){
  let scatters = 0;
  for(let row=0;row<3;row++) for(let c=0;c<col;c++) if(grid[row][c]==="scatter") scatters++;
  if(scatters===2) return true;
  for(let row=0;row<3;row++){
    let symbol=null,count=0;
    for(let c=col-1;c>=0;c--){
      const key=grid[row][c];
      if(key==="scatter") break;
      if(symbol===null){
        if(key!=="wild") symbol=key;
        count++;
      }else if(key===symbol || key==="wild"){
        count++;
      }else break;
    }
    if(count>=2) return true;
  }
  return false;
}
function animateReels(grid,superWin){
  return new Promise(resolve=>{
    const reels = [...$("reels").children];
    finalCells = [[],[],[]];
    let finished = 0;
    const durations = [1200,1900,2600,3400,4300];
    const reach = [false,false,false,isReach(grid,3),isReach(grid,4)];
    if(reach[3]){ durations[3] += 1500; durations[4] += 1500; }
    if(reach[4]){ durations[4] += reach[3] ? 1200 : 1800; }
    if(superWin){ durations[4] += 1200; }
    const decels = [650,700,750,850,950];
    const startTime = performance.now();
    reels.forEach((reel,col)=>{
      const strip = reel.firstElementChild;
      const duration = durations[col];
      const decel = decels[col] + (reach[col] ? 350 : 0);
      const accel = 300;
      const extra = Math.max(6,Math.round(8*(duration-(accel+decel)/2)/1000));
      let html = "";
      for(let i=0;i<extra;i++) html += cellHTML(randomSymbol());
      for(let row=0;row<3;row++) html += cellHTML(grid[row][col]);
      strip.innerHTML = html;
      [...strip.children].slice(-3).forEach((el,row)=>{ finalCells[row][col] = el; });
      strip.style.transition = "none";
      strip.style.transform = "translateY(0)";
      reel.classList.remove("reach","stopped");
      reel.classList.add("spinning");
      const cellHeight = strip.children[0].getBoundingClientRect().height;
      const distance = extra * cellHeight;
      const velocity = distance / (duration - (accel+decel)/2);
      let blurCleared = false;
      function frame(now){
        const t = Math.min(duration, now - startTime);
        let x;
        if(t < accel){
          const s = t/accel;
          x = velocity*accel*(s/2 - Math.sin(Math.PI*s)/(2*Math.PI));
        }else if(t < duration-decel){
          x = velocity*(accel/2 + t-accel);
        }else{
          const s = (t-(duration-decel))/decel;
          x = velocity*(accel/2 + duration-accel-decel) + velocity*decel*(s/2 + Math.sin(Math.PI*s)/(2*Math.PI));
        }
        strip.style.transform = "translateY(-"+x+"px)";
        if(!blurCleared && t >= duration-decel*0.6){
          blurCleared = true;
          reel.classList.remove("spinning");
        }
        if(t < duration){
          requestAnimationFrame(frame);
        }else{
          strip.style.transform = "translateY(-"+distance+"px)";
          reel.classList.remove("reach","spinning");
          reel.classList.add("stopped");
          setTimeout(()=>reel.classList.remove("stopped"),320);
          playReelStop(col);
          finished++;
          if(finished === 5) resolve();
        }
      }
      requestAnimationFrame(frame);
      if(reach[col]){
        const startAt = durations[col-1] + 30;
        setTimeout(()=>{
          reel.classList.add("reach");
          setMessage(superWin && col===4 ? "超リーチ" : "リーチ");
          playReachSound();
        },startAt);
        const ticks = Math.floor((duration - startAt) / 260);
        for(let i=0;i<ticks;i++){
          setTimeout(()=>playTick(i),startAt + 300 + i*260);
        }
      }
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
    const start = performance.now(), duration = Math.min(2300,850 + amount / Math.max(1,bet()) * 55);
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
  unlockAudio();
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

  const superWin = !isFree && Math.random() < SUPER_CHANCE;
  const grid = superWin ? makeSuperGrid() : makeGrid();
  const multiplier = isFree ? 2 : 1;
  const result = evaluate(grid,totalBet,multiplier);
  result.superWin = superWin;
  await animateReels(grid,superWin);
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
  if(result.superWin){
    setMessage("超当たり　+"+fmt(result.total));
  }else if(result.freeAwarded){
    setMessage("ボーナス");
  }else if(result.wins.length){
    const best = result.wins.reduce((a,b)=>a.amount>b.amount?a:b);
    setMessage("+"+fmt(result.total));
  }else if(result.total > 0){
    setMessage("+"+fmt(result.total));
  }else{
    setMessage(isFree ? "無料回転　残り"+state.freeSpins+"回" : "はずれ");
  }

  if(result.total > 0){
    const isBig = result.superWin || result.total >= totalBet*20;
    $("bigWinTitle").textContent = result.superWin ? "超当たり" : result.freeAwarded ? "ボーナス" : isBig ? "大当たり" : "当たり";
    $("bigWinDetail").textContent = result.superWin ? "ダイヤ5個" : result.freeAwarded ? "無料回転10回" : "";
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
    "<tr><td><div class='pay-symbol'>"+s.svg+"<span>"+s.name+"</span></div></td><td>"+s.pays[1]+"倍</td><td>"+s.pays[2]+"倍</td><td>"+s.pays[3]+"倍</td></tr>").join("");
  return "<p>横3列に同じ図柄が3つ以上並ぶと配当。斜めは配当になりません。ワイルドはボーナス以外の代わり。</p>"+
  "<table><thead><tr><th>図柄</th><th>3個</th><th>4個</th><th>5個</th></tr></thead><tbody>"+rows+"</tbody></table>"+
  "<h3>ボーナス</h3><p>ボーナス図柄が画面内に3個以上出ると無料回転10回に入ります。あわせて総ベットの2倍、4個で10倍、5個以上で50倍を支払います。無料回転中の配当は2倍です。</p>"+
  "<h3>超当たり</h3><p>通常回転では低確率で最後のリールが長く回り、ダイヤ5個の超当たり（総ベットの43.5倍）になります。</p>";
}
function helpHTML(){
  return "<ul>"+
  "<li>ベットを選び、「回す」を押します。</li>"+
  "<li>横3列に同じ図柄が3つ以上並ぶと配当。斜めは配当になりません。</li>"+
  "<li>低確率で最後のリールが長く回ると、ダイヤ5個の超当たりの合図です。</li>"+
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

document.addEventListener("pointerdown",unlockAudio,{passive:true});
document.addEventListener("touchend",unlockAudio,{passive:true});
$("spinBtn").addEventListener("click",spin);
$("betDown").addEventListener("click",()=>{ if(state.betIndex>0){state.betIndex--;saveState();render();playButtonClick(false);} });
$("betUp").addEventListener("click",()=>{ if(state.betIndex<BETS.length-1){state.betIndex++;saveState();render();playButtonClick(true);} });
$("soundBtn").addEventListener("click",()=>{ state.sound=!state.sound;saveState();render(); if(state.sound){ unlockAudio(); playButtonClick(true); } });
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
