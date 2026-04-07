
/* ══════════════════════════════════════
   VIKAS SINGH — script.js
   Loads data from data.json, powers all
   sections & navigation
══════════════════════════════════════ */


const DAYS   = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const COLORS = ['#5a8c5c','#7aba7c','#aee0a0','#3d5c3f'];


let state     = {};
let tips      = [];
let chartData = {};
let community = {};


let mainChart   = null;
let mainChart2  = null;
let donutChart  = null;
let donutChart2 = null;


async function loadData() {
  try {
    const res  = await fetch('data.json');
    const json = await res.json();
    state     = json.state;
    tips      = json.tips;
    chartData = json.chartData;
    community = json.community;
  } catch (e) {
    
    state = {
      carbon:4.2, water:115, meals:11, km:34, waste:87, streak:18, score:82,
      emissions:{Food:1.8,Transport:1.1,Home:0.9,Shopping:0.4},
      habits:[
        {name:'🥦 Plant-based meals',days:[1,1,1,2,1,1,0],streak:18},
        {name:'🚲 Car-free commute', days:[1,1,2,1,0,1,0],streak:12},
        {name:'♻️ Zero single-use',  days:[2,1,0,2,1,0,0],streak:7 },
        {name:'💡 Lights off early', days:[1,1,1,1,1,1,0],streak:25}
      ],
      weekScores:[98,91,74,88,65,41,null],
      tipIdx:0
    };
    tips = [
      {text:'Swapping beef for lentils once a week saves roughly 330g CO₂ — like unplugging your fridge for 3 hours.',src:'— Verdant Research, 2026'},
      {text:'A 5-minute shorter shower every day saves around 3,650 litres of water over the year.',src:'— Water Conservation Trust'},
      {text:'Walking or cycling for trips under 3 km eliminates nearly all transport emissions for those journeys.',src:'— Sustainable Transport Lab'},
      {text:'Composting food scraps can divert up to 30% of household waste away from landfill.',src:'— Zero Waste Alliance'}
    ];
    chartData = {
      carbon:{title:'Carbon footprint',sub:'Monthly emissions vs goal · kg CO₂e',labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'],curr:[6.1,5.8,5.2,4.9,4.7,4.2,4.5,4.1,3.9,4.2],prev:[7.4,7.0,6.8,6.5,6.0,5.7,5.5,5.3,5.0,4.8],goal:[5,5,5,5,5,5,5,5,5,5],unit:'kg CO₂e'},
      water: {title:'Water usage',sub:'Daily consumption vs goal · litres/day',labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'],curr:[155,148,142,138,145,130,128,121,119,115],prev:[180,175,170,168,162,158,152,148,144,141],goal:[140,140,140,140,140,140,140,140,140,140],unit:'litres/day'},
      waste: {title:'Waste diversion',sub:'Monthly recycling & composting rate',labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'],curr:[62,68,71,75,79,84,82,86,87,87],prev:[50,53,55,58,60,62,63,65,67,68],goal:[80,80,80,80,80,80,80,80,80,80],unit:'% diverted'}
    };
    community = {
      members:1284,
      posts:[
        {user:'Priya S.',avatar:'🌿',text:'Switched to a bamboo toothbrush this month — small step but feels great!',likes:34,time:'2h ago'},
        {user:'Aryan M.',avatar:'🚲',text:'Cycled to work every day this week. 42 km car-free! 🎉',likes:58,time:'5h ago'},
        {user:'Neha R.',avatar:'♻️',text:'Started composting — already diverted 3kg of food waste from landfill.',likes:41,time:'1d ago'},
        {user:'Rohan K.',avatar:'💡',text:'Switched all lights to LED. Monthly electricity bill down by 18%!',likes:27,time:'2d ago'}
      ]
    };
  }
  init();
}


function showSection(name) {
  
  document.querySelectorAll('.section-page').forEach(s => s.style.display = 'none');

  
  const target = document.getElementById('sec-' + name);
  if (target) target.style.display = 'block';

  
  document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active-link'));
  const map = {dashboard:0, habits:1, reports:2, community:3};
  const links = document.querySelectorAll('.nav-link');
  if (links[map[name]]) links[map[name]].classList.add('active-link');

  
  if (name === 'habits')    renderHabitsSection();
  if (name === 'reports')   { setTimeout(() => initReportsSection(), 60); }
  if (name === 'community') renderCommunityFeed();
}


const cur   = document.getElementById('cur');
const cring = document.getElementById('cring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
(function loop(){
  cur.style.left   = (mx-4)  + 'px';
  cur.style.top    = (my-4)  + 'px';
  rx += (mx-rx)*0.12;
  ry += (my-ry)*0.12;
  cring.style.left = (rx-16) + 'px';
  cring.style.top  = (ry-16) + 'px';
  requestAnimationFrame(loop);
})();


function toggleMobile(){
  document.getElementById('mobileMenu').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}
function closeMobile(){
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}


function openModal(){
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(){
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
function handleOverlayClick(e){
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}
document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });
function toggleHabit(el){ el.classList.toggle('checked'); }


function submitLog(){
  const carbon = parseFloat(document.getElementById('rCarbon').value);
  const water  = parseInt(document.getElementById('rWater').value);
  const meals  = parseInt(document.getElementById('fMeals').value) || 0;
  const km     = parseInt(document.getElementById('fKm').value) || 0;
  const waste  = parseInt(document.getElementById('rWaste').value);

  state.carbon = carbon;
  state.water  = water;
  state.km    += km;
  state.meals += meals;
  state.waste  = waste;

  const newScore = Math.min(100, Math.round(
    (1 - carbon/15)*40 + (1 - water/300)*20 + Math.min(meals/3,1)*20 + waste/100*20
  ));
  state.score = newScore;
  state.weekScores[6] = newScore;

  const checked = document.querySelectorAll('.habit-toggle.checked');
  checked.forEach((_,i) => { if(state.habits[i]) state.habits[i].days[6]=1; });

  state.emissions.Food      = parseFloat((carbon*0.43).toFixed(1));
  state.emissions.Transport = parseFloat((km*0.021).toFixed(1));

  updateAll();
  closeModal();
  showToast('Logged! Your eco score is now ' + newScore + '/100 🌿');
}


function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}


function updateAll(){
  document.getElementById('heroScore').innerHTML  = state.score + '<span class="score-denom">/100</span>';
  document.getElementById('badgeCO2').textContent  = state.carbon.toFixed(1) + 'kg';
  document.getElementById('badgeStreak').textContent = state.streak + 'd';
  document.getElementById('badgeWaste').textContent  = state.waste + '%';
  document.getElementById('mCarbon').innerHTML = state.carbon.toFixed(1) + '<span class="metric-unit">kg</span>';
  document.getElementById('mMeals').innerHTML  = state.meals + '<span class="metric-unit">/wk</span>';
  document.getElementById('mKm').innerHTML     = state.km + '<span class="metric-unit">km</span>';
  document.getElementById('mWaste').innerHTML  = state.waste + '<span class="metric-unit">%</span>';
  document.getElementById('donutPct').textContent = Object.values(state.emissions).reduce((a,b)=>a+b,0).toFixed(1);
  renderWeek();
  renderHabits();
  renderDonutLegend('donutLegend');
}


function renderWeek(){
  renderWeekInto('weekDays');
}
function renderWeekInto(containerId){
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = state.weekScores.map((s,i) => {
    const cls   = s===null ? 'ws-low' : s>=80 ? 'ws-high' : s>=60 ? 'ws-mid' : 'ws-low';
    const today = i===6 ? ' ws-today' : '';
    return `<div class="wday">
      <div class="wday-name">${DAYS[i].slice(0,2)}</div>
      <div class="wday-score ${cls}${today}" title="${DAYS[i]}: ${s??'Not yet logged'}">${s??'—'}</div>
    </div>`;
  }).join('');
}


function renderHabits(){
  renderHabitsInto('habitsContainer', false);
}
function renderHabitsInto(containerId, refreshFn){
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = state.habits.map((h,hi) => {
    const dots = h.days.map((d,di) => {
      const cls = d===2 ? 'full' : d===1 ? 'filled' : '';
      const cb  = refreshFn
        ? `cycleHabit(${hi},${di});${refreshFn}()`
        : `cycleHabit(${hi},${di})`;
      return `<div class="habit-dot ${cls}" onclick="${cb}" title="${DAYS[di]}"></div>`;
    }).join('');
    return `<div class="habit-row">
      <div class="habit-top">
        <span class="habit-name">${h.name}</span>
        <span class="habit-days">${h.streak} <span>days</span></span>
      </div>
      <div class="habit-track">${dots}</div>
    </div>`;
  }).join('');
}
function cycleHabit(hi,di){
  state.habits[hi].days[di] = (state.habits[hi].days[di]+1)%3;
  renderHabits();
}


function renderTips(){
  renderTipsInto('tipsWrap','tipNav');
}
function renderTipsInto(wrapId, navId, prefix=''){
  const wrap = document.getElementById(wrapId);
  const nav  = document.getElementById(navId);
  if (!wrap || !nav) return;
  wrap.innerHTML = tips.map((t,i) =>
    `<div class="tip-slide${i===0?' active':''}">
      <p class="tip-leaf">${t.text}</p>
      <div class="tip-source">${t.src}</div>
    </div>`
  ).join('');
  nav.innerHTML = tips.map((_,i) =>
    `<button class="tip-dot${i===0?' on':''}" onclick="goTip(${i},'${wrapId}','${navId}')"></button>`
  ).join('');
}
function goTip(i, wrapId, navId){
  state.tipIdx = i;
  document.querySelectorAll('#'+wrapId+' .tip-slide').forEach((s,j) => s.classList.toggle('active', j===i));
  document.querySelectorAll('#'+navId+' .tip-dot').forEach((d,j) => d.classList.toggle('on', j===i));
}
setInterval(() => {
  const next = (state.tipIdx+1) % tips.length;
  goTip(next,'tipsWrap','tipNav');
}, 6000);


function renderDonut(){
  const keys = Object.keys(state.emissions);
  const vals = Object.values(state.emissions);
  renderDonutLegend('donutLegend');
  donutChart = new Chart(document.getElementById('donutChart'),{
    type:'doughnut',
    data:{labels:keys,datasets:[{data:vals,backgroundColor:COLORS,borderColor:'#1c2a1e',borderWidth:3,hoverOffset:6}]},
    options:{responsive:true,maintainAspectRatio:true,cutout:'68%',
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1c2a1e',titleColor:'#aee0a0',bodyColor:'#f0ead8',borderColor:'rgba(122,186,124,.3)',borderWidth:1}}}
  });
}
function renderDonutLegend(legendId){
  const el = document.getElementById(legendId);
  if (!el) return;
  const keys = Object.keys(state.emissions);
  const vals = Object.values(state.emissions);
  el.innerHTML = keys.map((k,i) =>
    `<div class="dl-row">
      <div class="dl-left"><div class="dl-swatch" style="background:${COLORS[i]}"></div>${k}</div>
      <div class="dl-val">${vals[i].toFixed(1)}kg</div>
    </div>`
  ).join('');
}


function buildMain(key){
  const d = chartData[key];
  document.getElementById('chartTitle').textContent = d.title;
  document.getElementById('chartSub').textContent   = d.sub;
  if(mainChart) mainChart.destroy();
  mainChart = buildLineChart('mainChart', d);
}
function switchTab(el, key){
  document.querySelectorAll('#sec-dashboard .ctab').forEach(t => t.classList.remove('on'));
  el.classList.add('on');
  buildMain(key);
}


function initReportsSection(){
  buildMain2('carbon');
  renderDonut2();
  renderTipsInto('tipsWrap2','tipNav2');
}
function buildMain2(key){
  const d = chartData[key];
  document.getElementById('chartTitle2').textContent = d.title;
  document.getElementById('chartSub2').textContent   = d.sub;
  if(mainChart2) mainChart2.destroy();
  mainChart2 = buildLineChart('mainChart2', d);
}
function switchTab2(el, key){
  document.querySelectorAll('#sec-reports .ctab').forEach(t => t.classList.remove('on'));
  el.classList.add('on');
  buildMain2(key);
}
function renderDonut2(){
  const keys = Object.keys(state.emissions);
  const vals = Object.values(state.emissions);
  renderDonutLegend('donutLegend2');
  if(donutChart2) donutChart2.destroy();
  donutChart2 = new Chart(document.getElementById('donutChart2'),{
    type:'doughnut',
    data:{labels:keys,datasets:[{data:vals,backgroundColor:COLORS,borderColor:'#1c2a1e',borderWidth:3,hoverOffset:6}]},
    options:{responsive:true,maintainAspectRatio:true,cutout:'68%',
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1c2a1e',titleColor:'#aee0a0',bodyColor:'#f0ead8',borderColor:'rgba(122,186,124,.3)',borderWidth:1}}}
  });
}


function buildLineChart(canvasId, d){
  return new Chart(document.getElementById(canvasId),{
    type:'line',
    data:{labels:d.labels,datasets:[
      {label:'This year',data:d.curr,borderColor:'#7aba7c',backgroundColor:'rgba(122,186,124,.08)',pointBackgroundColor:'#7aba7c',pointRadius:4,tension:.45,fill:true,borderWidth:2},
      {label:'Last year',data:d.prev,borderColor:'rgba(90,140,92,.5)',backgroundColor:'transparent',pointRadius:2,tension:.45,fill:false,borderWidth:1.5,borderDash:[5,4]},
      {label:'Goal',     data:d.goal,borderColor:'rgba(200,169,106,.4)',backgroundColor:'transparent',pointRadius:0,tension:0,fill:false,borderWidth:1.5,borderDash:[8,5]}
    ]},
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1c2a1e',borderColor:'rgba(122,186,124,.3)',borderWidth:1,titleColor:'#aee0a0',bodyColor:'#f0ead8',
        callbacks:{label:ctx=>`${ctx.dataset.label}: ${ctx.parsed.y} ${d.unit}`}}},
      scales:{
        x:{grid:{color:'rgba(90,140,92,.08)'},ticks:{color:'rgba(90,140,92,.7)',font:{size:11}}},
        y:{grid:{color:'rgba(90,140,92,.08)'},ticks:{color:'rgba(90,140,92,.7)',font:{size:11}}}
      }
    }
  });
}


function renderHabitsSection(){
  renderHabitsInto('habitsContainer2', 'renderHabitsSection');
  renderWeekInto('weekDays2');
}


function renderCommunityFeed(){
  const feed = document.getElementById('communityFeed');
  if (!feed) return;
  feed.innerHTML = community.posts.map(p => `
    <div style="display:flex;gap:1rem;align-items:flex-start;padding:1rem;background:var(--moss);border-radius:12px">
      <div style="font-size:28px;flex-shrink:0">${p.avatar}</div>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.3rem">
          <span style="font-size:13px;font-weight:500;color:var(--leaf)">${p.user}</span>
          <span style="font-size:11px;color:rgba(240,234,216,.35)">${p.time}</span>
        </div>
        <p style="font-size:14px;color:rgba(240,234,216,.75);line-height:1.55">${p.text}</p>
        <div style="margin-top:.6rem;font-size:12px;color:var(--fern)">❤️ ${p.likes} likes</div>
      </div>
    </div>
  `).join('');
}


function setDateLabels(){
  const now          = new Date();
  const startOfYear  = new Date(now.getFullYear(),0,1);
  const week         = Math.ceil(((now-startOfYear)/86400000+startOfYear.getDay()+1)/7);
  const mo           = now.toLocaleString('en',{month:'long',year:'numeric'});
  document.getElementById('heroWeekLabel').textContent = `Week ${week} · ${mo}`;
  document.getElementById('modalDate').textContent     =
    now.toLocaleDateString('en',{weekday:'long',month:'long',day:'numeric'}) + ` · Week ${week}`;
}

function init(){
  setDateLabels();
  buildMain('carbon');
  renderWeek();
  renderHabits();
  renderTips();
  renderDonut();
  
  showSection('dashboard');
}


loadData();
