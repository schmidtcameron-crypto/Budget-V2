const DEFAULT_BUCKETS = [
  {name:'Rent',limit:775,color:'blue',keywords:['rent','landlord','zelle rent']},
  {name:'Electric',limit:75,color:'orange',keywords:['electric','power','fpl','florida power']},
  {name:'Internet',limit:50,color:'teal',keywords:['spectrum','internet','xfinity']},
  {name:'Phone',limit:60,color:'teal',keywords:['phone','verizon','att','t-mobile','venmo mom']},
  {name:'Subscriptions',limit:30,color:'purple',keywords:['netflix','spotify','hulu','youtube premium']},
  {name:'Car insurance',limit:170,color:'red',keywords:['geico','progressive','state farm','car insurance']},
  {name:'Gas',limit:240,color:'orange',keywords:['wawa','shell','racetrac','exxon','chevron','sunoco']},
  {name:'Groceries',limit:400,color:'green',keywords:['publix','aldi','winn-dixie','grocery','sams club']},
  {name:'Household supplies',limit:100,color:'green',keywords:['home depot','lowes','household','cleaning']},
  {name:'Dog expenses',limit:100,color:'purple',keywords:['chewy','petsmart','petco','vet']},
  {name:'Personal care',limit:75,color:'purple',keywords:['haircut','barber','toiletries','cvs']},
  {name:'Car maintenance',limit:150,color:'red',keywords:['autozone','advance auto','oil change','tire']},
  {name:'Medical',limit:75,color:'red',keywords:['doctor','dental','pharmacy','prescription']},
  {name:'Dates / fun',limit:250,color:'purple',keywords:['movie','amc','restaurant','concert','bowling']},
  {name:'Miscellaneous',limit:150,color:'gray',keywords:['misc']},
  {name:'Debt minimums',limit:1455,color:'red',keywords:['orion','snap-on','student loan','synchrony','loan payment']},
  {name:'Emergency / house savings',limit:300,color:'green',keywords:['savings','emergency fund','house fund']},
  {name:'Extra debt payoff',limit:645,color:'blue',keywords:['extra debt','principal payment']}
];
const KEY='smartBudgetV2.data';
const $=id=>document.getElementById(id);
const today=()=>new Date().toISOString().slice(0,10);
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0);
let state=load();
function load(){try{return {...{baseIncome:4600,extraRule:'cover-overages',buckets:DEFAULT_BUCKETS,transactions:[],paychecks:[]},...(JSON.parse(localStorage.getItem(KEY))||{})}}catch{return {baseIncome:4600,extraRule:'cover-overages',buckets:DEFAULT_BUCKETS,transactions:[],paychecks:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function id(){return crypto.randomUUID?.()||String(Date.now()+Math.random())}
function spentFor(name){return state.transactions.filter(t=>t.category===name).reduce((s,t)=>s+Number(t.amount),0)}
function assigned(){return state.buckets.reduce((s,b)=>s+Number(b.limit),0)}
function spent(){return state.transactions.reduce((s,t)=>s+Number(t.amount),0)}
function paycheckTotal(){return state.paychecks.reduce((s,p)=>s+Number(p.amount),0)}
function actualIncome(){return Math.max(state.baseIncome,paycheckTotal())}
function extraIncome(){return Math.max(0,paycheckTotal()-state.baseIncome)}
function overages(){return state.buckets.reduce((s,b)=>s+Math.max(0,spentFor(b.name)-Number(b.limit)),0)}
function covered(){return state.extraRule==='cover-overages'?Math.min(extraIncome(),overages()):0}
function available(){return state.baseIncome+extraIncome()}
function remaining(){return available()-spent()}
function suggest(desc){const d=desc.toLowerCase();let best=null;for(const b of state.buckets){for(const k of b.keywords||[]){if(k&&d.includes(k.toLowerCase())){if(!best||k.length>best.k.length)best={name:b.name,k}}}}return best?.name||null}
function render(){
 $('monthLabel').textContent=new Date().toLocaleDateString(undefined,{month:'long',year:'numeric'});
 $('baseIncomeDisplay').textContent=money(state.baseIncome);$('paycheckTotal').textContent=money(paycheckTotal());
 $('extraIncomeDisplay').textContent=money(extraIncome());$('overageCoveredDisplay').textContent=money(covered());
 const deficit=Math.max(0,overages()-covered());$('uncoveredOverageDisplay').textContent=deficit?`${money(deficit)} still uncovered`:'No uncovered overages';
 $('availableIncomeDisplay').textContent=money(available());$('assignedDisplay').textContent=money(assigned());$('spentDisplay').textContent=money(spent());$('remainingDisplay').textContent=money(remaining());
 $('paycheckDelta').textContent=paycheckTotal()>=state.baseIncome?`${money(extraIncome())} above base income`:`${money(state.baseIncome-paycheckTotal())} remaining to confirm`;
 renderSelect();renderBuckets();renderTransactions();renderPaychecks();
}
function renderSelect(){const s=$('txnCategory'),cur=s.value;s.innerHTML=state.buckets.map(b=>`<option>${esc(b.name)}</option>`).join('');if(state.buckets.some(b=>b.name===cur))s.value=cur}
function renderBuckets(){$('bucketGrid').innerHTML=state.buckets.map(b=>{const sp=spentFor(b.name),pct=b.limit?Math.min(100,sp/b.limit*100):0,over=sp>b.limit;return `<article class="bucket ${over?'over':''}"><div class="bucket-top"><span class="bucket-name">${esc(b.name)}</span><span class="bucket-amount">${money(sp)} / ${money(b.limit)}</span></div><div class="progress"><div style="width:${pct}%"></div></div><div class="bucket-foot"><span>${Math.round(b.limit?sp/b.limit*100:0)}% used</span><span>${over?money(sp-b.limit)+' over':money(b.limit-sp)+' left'}</span></div></article>`}).join('')}
function renderTransactions(){const list=$('transactionList');if(!state.transactions.length){list.innerHTML='<p class="muted">No expenses yet.</p>';return}list.innerHTML=[...state.transactions].reverse().slice(0,20).map(t=>`<div class="activity-row"><div><strong>${esc(t.category)}</strong><small>${esc(t.description)} · ${t.date}</small></div><strong class="expense">-${money(t.amount)}</strong><button class="delete-btn" data-tx="${t.id}">×</button></div>`).join('');list.querySelectorAll('[data-tx]').forEach(b=>b.onclick=()=>{state.transactions=state.transactions.filter(t=>t.id!==b.dataset.tx);save();render()})}
function renderPaychecks(){const list=$('paycheckList');if(!state.paychecks.length){list.innerHTML='<p class="muted">No paychecks entered yet.</p>';return}list.innerHTML=[...state.paychecks].reverse().map(p=>`<div class="activity-row"><div><strong>Paycheck</strong><small>${esc(p.note||'Income')} · ${p.date}</small></div><strong class="income">+${money(p.amount)}</strong><button class="delete-btn" data-pay="${p.id}">×</button></div>`).join('');list.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{state.paychecks=state.paychecks.filter(p=>p.id!==b.dataset.pay);save();render()})}
function esc(s=''){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
$('txnDate').value=today();$('payDate').value=today();
$('txnDescription').addEventListener('input',e=>{const s=suggest(e.target.value);$('categorySuggestion').textContent=s?`Suggested: ${s}`:'No match yet';if(s)$('txnCategory').value=s});
$('addExpenseBtn').onclick=()=>{const amount=Number($('txnAmount').value),description=$('txnDescription').value.trim();if(!amount||!description)return alert('Enter an amount and description.');state.transactions.push({id:id(),amount,description,date:$('txnDate').value||today(),category:$('txnCategory').value});$('txnAmount').value='';$('txnDescription').value='';save();render()};
$('addPaycheckBtn').onclick=()=>{const amount=Number($('payAmount').value);if(!amount)return alert('Enter a paycheck amount.');state.paychecks.push({id:id(),amount,date:$('payDate').value||today(),note:$('payNote').value.trim()});$('payAmount').value='';$('payNote').value='';save();render()};
$('settingsBtn').onclick=()=>{$('baseIncomeInput').value=state.baseIncome;$('extraRuleInput').value=state.extraRule;$('settingsDialog').showModal()};
$('saveSettingsBtn').onclick=e=>{e.preventDefault();state.baseIncome=Number($('baseIncomeInput').value)||4600;state.extraRule=$('extraRuleInput').value;save();render();$('settingsDialog').close()};
$('editBucketsBtn').onclick=()=>{renderEditor();$('bucketDialog').showModal()};
function renderEditor(){$('bucketEditor').innerHTML=state.buckets.map((b,i)=>`<div class="editor-row"><input data-name="${i}" value="${esc(b.name)}"><input data-limit="${i}" type="number" min="0" value="${b.limit}"><input data-keywords="${i}" value="${esc((b.keywords||[]).join(', '))}" placeholder="keywords, separated, by commas"><button class="remove-bucket" data-remove="${i}" value="cancel">×</button></div>`).join('');document.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=e=>{e.preventDefault();state.buckets.splice(Number(btn.dataset.remove),1);renderEditor()})}
$('addBucketBtn').onclick=e=>{e.preventDefault();state.buckets.push({name:'New bucket',limit:0,color:'blue',keywords:[]});renderEditor()};
$('saveBucketsBtn').onclick=e=>{e.preventDefault();state.buckets=state.buckets.map((b,i)=>({...b,name:document.querySelector(`[data-name="${i}"]`).value.trim()||b.name,limit:Number(document.querySelector(`[data-limit="${i}"]`).value)||0,keywords:document.querySelector(`[data-keywords="${i}"]`).value.split(',').map(x=>x.trim()).filter(Boolean)}));save();render();$('bucketDialog').close()};
$('clearExpensesBtn').onclick=()=>{if(confirm('Clear all expenses?')){state.transactions=[];save();render()}};$('clearPaychecksBtn').onclick=()=>{if(confirm('Clear all paychecks?')){state.paychecks=[];save();render()}};
render();
