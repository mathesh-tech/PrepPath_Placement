const $=s=>document.querySelector(s),app=$('#app'),box=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m4 0h2m-8 3h2','M3 4q5-2 9 1q4-3 9-1v16q-5-2-9 1q-4-3-9-1zM12 5v16','M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16','M3 7h18v14H3zM8 7V4h8v3M3 12q9 4 18 0M12 12v3','M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0','M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v6l4 2','M5 3h15v18H5zM3 8h4M3 16h4M10 8h6M10 12h4','M12 3a9 9 0 1 0 .01 0M12 7v5l3 2','M14 6l-6 6 6 6','M10 6l6 6-6 6','M9 4h6l1 3 3 1 2 5-3 2v4l-5 2-2-2-4 1-3-5 2-3-2-3 3-4 2 1zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9','M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z','M12 3a9 9 0 1 0 0 18c1.5 0 2.5-1 2.5-2.2 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5 0-1.2 1-2.2 2.2-2.2H18a3 3 0 0 0 3-3c0-4.4-4-7.6-9-7.6z']
function icon(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
const authBox=$('#auth'),sidebar=$('#sidebar'),shell=$('#shell')
sidebar.querySelector('.foot:not(.logout)').insertAdjacentHTML('afterbegin',icon(11))
sidebar.querySelector('.logout').insertAdjacentHTML('afterbegin',icon(12))
const pages=['Dashboard','90-day plan','Learning paths','Question bank','Infosys DSE','SQL practice','Revision','Mistake log'],statuses=['Not started','Practicing','Completed'],colors=['#e6eceb','#f6b64e','#008569']
const USERS_KEY='preppath_users',SESSION_KEY='preppath_session',dataKey=email=>'preppath_data_'+email
const IDB_NAME='preppath_store',IDB_STORE='kv'
let _idbPromise=null
function openIDB(){
if(_idbPromise)return _idbPromise
if(!globalThis.indexedDB)return Promise.resolve(null)
_idbPromise=new Promise(resolve=>{
try{
let req=indexedDB.open(IDB_NAME,1)
req.onupgradeneeded=()=>{let d=req.result;if(!d.objectStoreNames.contains(IDB_STORE))d.createObjectStore(IDB_STORE)}
req.onsuccess=()=>resolve(req.result)
req.onerror=()=>resolve(null)
}catch{resolve(null)}
})
return _idbPromise
}
function persistSet(k,v){
try{localStorage.setItem(k,v)}catch{try{toast('Browser storage full — export a backup')}catch{}}
openIDB().then(d=>{if(!d)return;try{d.transaction(IDB_STORE,'readwrite').objectStore(IDB_STORE).put(v,k)}catch{}})
}
function persistRemove(k){
try{localStorage.removeItem(k)}catch{}
openIDB().then(d=>{if(!d)return;try{d.transaction(IDB_STORE,'readwrite').objectStore(IDB_STORE).delete(k)}catch{}})
}
async function hydrateFromIDB(){
let d=await openIDB();if(!d)return
let all=await new Promise(resolve=>{
try{
let tx=d.transaction(IDB_STORE,'readonly'),st=tx.objectStore(IDB_STORE)
let ks=st.getAllKeys(),vs=st.getAll()
tx.oncomplete=()=>{let out={};for(let i=0;i<ks.result.length;i++)out[ks.result[i]]=vs.result[i];resolve(out)}
tx.onerror=()=>resolve({})
}catch{resolve({})}
})
if(typeof all[USERS_KEY]==='string'){
let idbUsers={};try{idbUsers=JSON.parse(all[USERS_KEY])||{}}catch{}
let lsUsers=readJSON(USERS_KEY,{}),merged={...idbUsers,...lsUsers},changed=false
for(let k of Object.keys(idbUsers))if(!lsUsers[k]){merged[k]=idbUsers[k];changed=true}
if(changed||!localStorage.getItem(USERS_KEY)){try{localStorage.setItem(USERS_KEY,JSON.stringify(merged))}catch{}}
}
for(let [k,v] of Object.entries(all)){
if(k!==USERS_KEY&&typeof v==='string'&&!localStorage.getItem(k)){try{localStorage.setItem(k,v)}catch{}}
}
// Mirror any localStorage-only data into IndexedDB
try{
let lsU=localStorage.getItem(USERS_KEY)
if(lsU&&!all[USERS_KEY])persistSet(USERS_KEY,lsU)
let lsS=localStorage.getItem(SESSION_KEY)
if(lsS&&!all[SESSION_KEY])persistSet(SESSION_KEY,lsS)
for(let i=0;i<localStorage.length;i++){
let k=localStorage.key(i)
if(k&&k.startsWith('preppath_data_')&&!all[k])persistSet(k,localStorage.getItem(k))
}
}catch{}
}
const ACCENTS={
emerald:{label:'Emerald',main:'#00795c',dark:'#005d48',soft:'#e1f5ed',ring:'#d3eee3',dsoft:'#15382f',dring:'#1c473c'},
ocean:{label:'Ocean',main:'#0b63ce',dark:'#084b9e',soft:'#e5f0ff',ring:'#cfe2ff',dsoft:'#142d4d',dring:'#1a3d66'},
violet:{label:'Violet',main:'#6d4aff',dark:'#5230db',soft:'#eeeaff',ring:'#dfd8ff',dsoft:'#291f52',dring:'#37296e'},
amber:{label:'Amber',main:'#b45309',dark:'#8f4007',soft:'#fef3c7',ring:'#fde68a',dsoft:'#3d2a11',dring:'#523815'},
rose:{label:'Rose',main:'#be123c',dark:'#940d2f',soft:'#ffe4e6',ring:'#fecdd3',dsoft:'#401822',dring:'#57202e'}
}
const SOCIALS=[
['github','GitHub','username or URL','https://github.com/'],
['leetcode','LeetCode','username or URL','https://leetcode.com/u/'],
['hackerrank','HackerRank','username or URL','https://www.hackerrank.com/profile/'],
['linkedin','LinkedIn','username or URL','https://www.linkedin.com/in/'],
['gfg','GeeksforGeeks','username or URL','https://www.geeksforgeeks.org/user/'],
['website','Portfolio / Website','https://yoursite.com','']
]
const sysDark=matchMedia('(prefers-color-scheme: dark)')
function effectiveTheme(u){let t=u?.theme||'light';return t==='system'?(sysDark.matches?'dark':'light'):t}
function applyAppearance(u=currentUser){
let th=effectiveTheme(u),ac=ACCENTS[u?.accent]||ACCENTS.emerald,r=document.documentElement
r.dataset.theme=th
r.style.setProperty('--accent',ac.main)
r.style.setProperty('--accent-dark',ac.dark)
r.style.setProperty('--accent-soft',th==='dark'?ac.dsoft:ac.soft)
r.style.setProperty('--accent-ring',th==='dark'?ac.dring:ac.ring)
}
sysDark.addEventListener('change',()=>{if(currentUser?.theme==='system')applyAppearance()})
function avatarHtml(u=currentUser){
if(u?.avatar)return '<span class=avatar><img src="'+esc(u.avatar)+'" alt="'+esc(u.name||'Profile')+'"></span>'
let ch=(u?.name||'M').trim().charAt(0).toUpperCase()||'M'
return '<span class=avatar>'+esc(ch)+'</span>'
}
function normUrl(k,val){
let v=String(val||'').trim();if(!v)return''
if(/^https?:\/\//i.test(v))return v
if(k==='website')return 'https://'+v
let base=SOCIALS.find(s=>s[0]===k)?.[3]||''
return base+encodeURIComponent(v.replace(/^@/,''))
}
const cloudOn=()=>Boolean(globalThis.PPSupabase?.enabled)
let _cloudSaveTimer=null,_syncState='idle',_syncError='',_dirtyDay=false,_dirtyItems=new Set(),_dirtyChecks=new Set(),_isFlushing=false,_bootDone=false,_authSub=null
function setSyncState(state,err=''){
_syncState=state;_syncError=err
let el=$('#sync-badge')
if(!el)return
if(!cloudOn()){el.hidden=true;return}
el.hidden=false
if(state==='saving'){el.className='pill sync-pill saving';el.innerHTML='Saving…'}
else if(state==='saved'){el.className='pill sync-pill saved';el.innerHTML='Synced'}
else if(state==='error'){el.className='pill sync-pill err';el.innerHTML='<button type=button class=link style="color:inherit;font-size:12px" onclick="retryCloudSync()">Sync failed · Retry</button>';el.title=err||'Click to retry'}
else if(state==='loading'){el.className='pill sync-pill saving';el.innerHTML='Syncing…'}
else{el.className='pill sync-pill';el.innerHTML='Cloud'}
}
function syncBadgeHtml(){
if(!cloudOn())return''
if(_syncState==='saving')return '<span id=sync-badge class="pill sync-pill saving">Saving…</span>'
if(_syncState==='saved')return '<span id=sync-badge class="pill sync-pill saved">Synced</span>'
if(_syncState==='error')return '<span id=sync-badge class="pill sync-pill err" title="'+esc(_syncError)+'"><button type=button class=link style="color:inherit;font-size:12px" onclick="retryCloudSync()">Sync failed · Retry</button></span>'
if(_syncState==='loading')return '<span id=sync-badge class="pill sync-pill saving">Syncing…</span>'
return '<span id=sync-badge class="pill sync-pill">Cloud</span>'
}
function queueItemSync(i){
if(!cloudOn()||!currentUser?.uid)return
_dirtyItems.add(Number(i))
scheduleCloudFlush()
}
function queueCheckSync(d,i){
if(!cloudOn()||!currentUser?.uid)return
_dirtyChecks.add(d+'-'+i)
scheduleCloudFlush()
}
function queueDaySync(){
if(!cloudOn()||!currentUser?.uid)return
_dirtyDay=true
scheduleCloudFlush()
}
function scheduleCloudFlush(ms=350){
setSyncState('saving')
clearTimeout(_cloudSaveTimer)
_cloudSaveTimer=setTimeout(()=>flushCloudQueue(),ms)
}
async function flushCloudQueue(){
if(!cloudOn()||!currentUser?.uid||_isFlushing)return
if(!_dirtyDay&&!_dirtyItems.size&&!_dirtyChecks.size)return
_isFlushing=true
setSyncState('saving')
let uid=currentUser.uid
let doDay=_dirtyDay,itemIds=[..._dirtyItems],checkKeys=[..._dirtyChecks]
try{
if(doDay){await PPSupabase.saveStateDay(uid,db.day??day);_dirtyDay=false}
for(let qIdx of itemIds){
await PPSupabase.saveQuestionItem(uid,qIdx,db.items[qIdx]||{s:0})
_dirtyItems.delete(qIdx)
}
for(let ck of checkKeys){
let [dStr,qStr]=ck.split('-'),dIdx=Number(dStr),qIdx=Number(qStr)
await PPSupabase.saveDailyCheck(uid,dIdx,qIdx,Boolean(db.checks[ck]))
_dirtyChecks.delete(ck)
}
setSyncState('saved')
}catch(err){
setSyncState('error',PPSupabase.friendlyError(err))
}finally{
_isFlushing=false
}
}
async function retryCloudSync(){
if(!cloudOn()||!currentUser?.uid)return
if(!_dirtyDay&&!_dirtyItems.size&&!_dirtyChecks.size){
setSyncState('saving')
try{
await PPSupabase.saveFullSnapshot(currentUser.uid,{...db,day})
setSyncState('saved');toast('Synced to Supabase')
}catch(err){
setSyncState('error',PPSupabase.friendlyError(err));toast('Sync failed — check connection')
}
return
}
await flushCloudQueue()
if(_syncState==='saved')toast('Synced to Supabase')
}
window.addEventListener('online',()=>{if(cloudOn()&&currentUser?.uid&&(_dirtyDay||_dirtyItems.size||_dirtyChecks.size))flushCloudQueue()})
function syncProfileToCloud(patch){
if(!cloudOn()||!currentUser?.uid)return
setSyncState('saving')
PPSupabase.saveProfile(currentUser.uid,currentUser.email,patch)
.then(()=>setSyncState('saved'))
.catch(err=>{setSyncState('error',PPSupabase.friendlyError(err));toast('Profile save failed — retry in Settings')})
}
function updateUser(patch){
if(!currentUser)return
let allU=users(),email=currentUser.email
allU[email]={...(allU[email]||currentUser),...patch}
currentUser=allU[email]
persistSet(USERS_KEY,JSON.stringify(allU))
applyAppearance(currentUser)
syncProfileToCloud(patch)
}
function toast(msg){
let el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el)
setTimeout(()=>el.remove(),2100)
}
let menuOpen=false
function toggleMenu(e){
e?.stopPropagation();menuOpen=!menuOpen
let m=$('#pmenu'),b=$('.avatar-btn')
if(m)m.hidden=!menuOpen;if(b)b.setAttribute('aria-expanded',menuOpen)
}
function closeMenu(){menuOpen=false;let m=$('#pmenu'),b=$('.avatar-btn');if(m)m.hidden=true;if(b)b.setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(menuOpen&&!e.target.closest('.pwrap'))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)closeMenu()})
function setTheme(mode){updateUser({theme:mode});render();if(box.open&&box.dataset.modal==='profile')openProfile('appearance')}
function setAccent(key){updateUser({accent:key});render();if(box.open&&box.dataset.modal==='profile')openProfile('appearance')}
function profileMenuHtml(){
let u=currentUser||{},done=all.filter(i=>item(i).s==2).length,links=u.links||{}
let chips=SOCIALS.filter(([k])=>links[k]).map(([k,label])=>'<a class=pm-chip target=_blank rel=noopener href="'+esc(normUrl(k,links[k]))+'">'+label+' ↗</a>').join('')
let th=u.theme||'light',ac=u.accent||'emerald'
return `<div id=pmenu class=pmenu ${menuOpen?'':'hidden'}>
<div class=pm-head>${avatarHtml(u)}<div><strong>${esc(u.name||'User')}</strong><small>${esc(u.headline||u.email||'')}</small></div></div>
<div class=pm-stats><div class=pm-stat><b>${done} / ${Q.length}</b>Solved</div><div class=pm-stat><b>Day ${day+1}</b>of 90</div></div>
${chips?'<div class=pm-links>'+chips+'</div>':''}
<div class=pm-sep></div>
<div class=pm-sec><span class=pm-sec-t>Appearance</span>
<div class=pm-modes>${[['light','Light'],['dark','Dark'],['system','Auto']].map(([m,l])=>'<button type=button class="'+(th===m?'on':'')+'" onclick="setTheme(\''+m+'\')">'+l+'</button>').join('')}</div>
<div class=swatches>${Object.entries(ACCENTS).map(([k,c])=>'<button type=button aria-label="'+c.label+'" title="'+c.label+'" class="sw '+(ac===k?'on':'')+'" style="background:'+c.main+'" onclick="setAccent(\''+k+'\')"></button>').join('')}</div>
</div>
<div class=pm-sep></div>
<button type=button class=pm-item onclick="closeMenu();openProfile('profile')">${icon(13)} Edit profile &amp; links</button>
<button type=button class=pm-item onclick="closeMenu();openProfile('appearance')">${icon(14)} Color &amp; theme</button>
<button type=button class=pm-item onclick="closeMenu();settings()">${icon(11)} Settings &amp; backup</button>
<div class=pm-sep></div>
<button type=button class="pm-item danger" onclick="closeMenu();logout()">${icon(12)} Log out</button>
</div>`}
function openProfile(tab='profile'){
let u=currentUser||{},links=u.links||{},th=u.theme||'light',ac=u.accent||'emerald'
box.dataset.modal='profile'
let body=`<div class=p-tabs><button type=button class="${tab==='profile'?'on':''}" onclick="openProfile('profile')">Profile &amp; links</button><button type=button class="${tab==='appearance'?'on':''}" onclick="openProfile('appearance')">Color &amp; appearance</button></div>`
if(tab==='profile'){
body+=`<form onsubmit="saveProfile(event)">
<div class=pic-row>${avatarHtml(u)}<div><strong>Profile picture</strong><div class=p-note>PNG, JPG or WebP. Automatically resized for fast local storage.</div>
<div class=pic-actions><label class=btn-soft style="margin:0">Change photo<input type=file accept="image/*" hidden onchange="uploadAvatar(this)"></label>${u.avatar?'<button type=button class=btn-soft onclick="removeAvatar()">Remove</button>':''}</div></div></div>
<div class=p-grid>
<label>Full name<input name=name required value="${esc(u.name||'')}"></label>
<label>College / Company<input name=org placeholder="e.g. ABC Engineering" value="${esc(u.org||'')}"></label>
<label class=p-full>Headline / Bio<input name=headline placeholder="e.g. Final-year CS · Preparing for Infosys DSE" value="${esc(u.headline||'')}"></label>
</div>
<h3 style="margin:18px 0 2px">Coding &amp; social profiles</h3>
<p class=p-note style="margin-bottom:4px">Enter a username or full profile URL. Saved links appear in your profile menu.</p>
<div class=p-grid>
${SOCIALS.map(([k,label,ph])=>'<label>'+label+'<input name="link_'+k+'" placeholder="'+ph+'" value="'+esc(links[k]||'')+'"></label>').join('')}
</div>
<div class=split style="margin-top:20px"><button type=submit class=primary>Save profile</button><button type=button class=link onclick="box.close()">Close</button></div></form>`
}else{
body+=`<h3 style="margin-bottom:4px">Theme mode</h3><p class=p-note>Choose how PrepPath looks across every page.</p>
<div class=app-grid>
<button type=button class="mode-card ${th==='light'?'on':''}" onclick="setTheme('light')">Light<small>Clean bright workspace</small></button>
<button type=button class="mode-card ${th==='dark'?'on':''}" onclick="setTheme('dark')">Dark<small>Easy on the eyes at night</small></button>
<button type=button class="mode-card ${th==='system'?'on':''}" onclick="setTheme('system')">Auto (System)<small>Matches your device</small></button>
</div>
<h3 style="margin:22px 0 4px">Accent color</h3><p class=p-note>Pick a highlight color for buttons, active tabs and progress indicators.</p>
<div class=swatches style="margin-top:12px;gap:12px;flex-wrap:wrap">
${Object.entries(ACCENTS).map(([k,c])=>'<button type=button class="btn-soft" style="'+(ac===k?'border-color:'+c.main+';color:'+c.main:'')+'" onclick="setAccent(\''+k+'\')"><span class="sw '+(ac===k?'on':'')+'" style="width:18px;height:18px;background:'+c.main+'"></span>'+c.label+'</button>').join('')}
</div>
<div class=split style="margin-top:22px"><span class=p-note>Changes are saved automatically.</span><button type=button class=primary onclick="box.close()">Done</button></div>`
}
modal('Account & Profile',body)
}
function uploadAvatar(el){
let f=el.files?.[0];el.value='';if(!f)return
if(!f.type.startsWith('image/'))return toast('Choose a valid image file')
let reader=new FileReader()
reader.onerror=()=>toast('Could not read that image file')
reader.onload=()=>{
let img=new Image()
img.onerror=()=>toast('Could not load that image file')
img.onload=()=>{
let c=document.createElement('canvas'),sz=160;c.width=sz;c.height=sz
let ctx=c.getContext('2d'),side=Math.min(img.width,img.height),sx=(img.width-side)/2,sy=(img.height-side)/2
ctx.drawImage(img,sx,sy,side,side,0,0,sz,sz)
updateUser({avatar:c.toDataURL('image/jpeg',0.86)})
render();openProfile('profile');toast('Profile picture updated')
}
img.src=reader.result
}
reader.readAsDataURL(f)
}
function removeAvatar(){updateUser({avatar:''});render();openProfile('profile');toast('Profile picture removed')}
function saveProfile(e){
e.preventDefault()
let fd=new FormData(e.target),name=String(fd.get('name')||'').trim()
if(name.length<2)return toast('Please enter your name')
let links={};for(let [k] of SOCIALS){let v=String(fd.get('link_'+k)||'').trim();if(v)links[k]=v}
updateUser({name,org:String(fd.get('org')||'').trim(),headline:String(fd.get('headline')||'').trim(),links})
render();toast('Profile saved');box.close()
}
function readJSON(k,fallback){try{let v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:fallback}catch{return fallback}}
function users(){return readJSON(USERS_KEY,{})}
let currentUser=null,db={items:{},checks:{}},day=0,page=0,filter='',search='',authMode='login'
const uidDataKey=uid=>'preppath_data_uid_'+uid
function activeDataKey(u=currentUser){return u?.uid?uidDataKey(u.uid):dataKey(u?.email||'')}
function loadDb(email,uid=''){
let saved=uid?readJSON(uidDataKey(uid),null):null
if(!saved&&!uid)saved=readJSON(dataKey(email),null)
db=saved&&saved.items&&typeof saved.items==='object'&&!Array.isArray(saved.items)&&saved.checks&&typeof saved.checks==='object'&&!Array.isArray(saved.checks)?saved:{items:{},checks:{}}
day=Number.isInteger(db.day)&&db.day>=0&&db.day<plan.length?db.day:0
}
function item(i){return db.items[i]??={s:0}}
function save(){if(!currentUser)return;persistSet(activeDataKey(currentUser),JSON.stringify(db))}
function nameFromEmail(email){
let raw=String(email||'').split('@')[0].replace(/[._-]+/g,' ').trim()
return raw?raw.replace(/\b\w/g,c=>c.toUpperCase()):'User'
}
function djb2(raw){let h=5381;for(let c of raw)h=((h<<5)+h)^c.charCodeAt(0);return (h>>>0).toString(16)}
async function hashPw(pw,salt,algo){
let raw=salt+':'+pw
if(algo!=='djb2'&&globalThis.crypto?.subtle){
let buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))
return {hash:[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join(''),algo:'sha256'}
}
return {hash:djb2(raw),algo:'djb2'}
}
function makeSalt(){
if(globalThis.crypto?.getRandomValues){let a=new Uint8Array(12);crypto.getRandomValues(a);return [...a].map(b=>b.toString(16).padStart(2,'0')).join('')}
return Math.random().toString(36).slice(2)
}
function goForgot(){
let em=authBox.querySelector('input[name=email]')?.value||''
renderAuth('forgot','',{email:em.trim()})
}
async function resendVerify(email){
email=String(email||'').trim().toLowerCase()
if(!email)return renderAuth('login','Enter your email address first.')
renderAuth('login','',{email},true)
try{
await PPSupabase.resendVerification(email)
renderAuth('login','',{email,ok:'Verification email sent! Please check your inbox and spam folder.'})
}catch(err){
renderAuth('login',PPSupabase.friendlyError(err),{email,showResend:true})
}
}
function renderAuth(mode='login',err='',prefill={},loading=false){
let cloud=cloudOn()
authMode=mode;authBox.hidden=false;sidebar.hidden=true;shell.hidden=true
let signup=mode==='signup',forgot=mode==='forgot',recover=mode==='recovery'
let heading=recover?'Set new password':forgot?'Reset password':signup?'Create your account':'Welcome back'
let sub=recover?'Enter a new password for your account.':forgot?(cloud?'Enter your email to receive a password reset link.':'Enter your email and set a new password.'):signup?'Sign up to start your 90-day plan.':(cloud?'Log in to access your personal progress across all devices.':'Log in to continue where you left off.')
let btnText=loading?'Please wait…':recover?'Update password':forgot?(cloud?'Send reset link':'Update password & log in'):signup?'Create account':'Log in'
let footText=cloud?'Individual student accounts · Synced securely with Supabase.':'Accounts and progress are stored locally in this browser.'
let showTabs=!recover
let noteHtml=recover?'<button type=button onclick="renderAuth(\'login\')">Back to Log in</button>':forgot?'Remembered your password? <button type=button onclick="renderAuth(\'login\')">Back to Log in</button>':signup?'Already have an account? <button type=button onclick="renderAuth(\'login\')">Log in</button>':'New to PrepPath? <button type=button onclick="renderAuth(\'signup\')">Create an account</button>'
let resendBtn=(cloud&&(prefill.showResend||String(err||'').toLowerCase().includes('verify your email')))?' <button type=button class=link style="display:inline;margin-left:6px" onclick="resendVerify(\''+esc(prefill.email||'').replaceAll("'","&#39;")+'\')">Resend verification</button>':''
authBox.innerHTML=`<div class=auth-art><div class=logo><svg viewBox="0 0 36 36"><rect width="36" height="36" rx="10" fill="#00795c"/><path d="M7 24L16 10H22L13 24ZM17 24L24 13L30 24Z" fill="white"/></svg>PrepPath</div><div class=auth-copy><div class=label>90-day placement roadmap</div><h1>Build consistency in Java, DSA &amp; SQL</h1><p>Track daily checklists, save code drafts, log mistakes and revisit weak topics in one calm workspace.</p></div><img src=hills.svg alt=""></div>
<div class=auth-panel><div class=auth-card>${showTabs?`<div class=auth-tabs><button type=button class="${mode==='login'?'active':''}" onclick="renderAuth('login')">Log in</button><button type=button class="${signup?'active':''}" onclick="renderAuth('signup')">Sign up</button></div>`:''}
<h2>${heading}</h2><p class=sub>${sub}</p>
<form onsubmit="submitAuth(event,'${mode}')" autocomplete=off>${signup?`<label>Full name<input name=name type=text placeholder="Your name" required autocomplete=name value="${esc(prefill.name||'')}"></label>`:''}
${recover?'':`<label>Email<input name=email type=email placeholder="you@example.com" required autocomplete=email value="${esc(prefill.email||'')}"></label>`}
${forgot&&cloud?'':`<label>${forgot||recover?'New password':'Password'}<input name=password type=password placeholder="${signup||forgot||recover?'At least 6 characters':'Enter password'}" required autocomplete="${signup||forgot||recover?'new-password':'current-password'}" value=""></label>`}
${mode==='login'?'<div style="text-align:right;margin-top:6px"><button type=button class=link style="font-size:13px" onclick="goForgot()">Forgot password?</button></div>':''}
${signup||recover||(forgot&&!cloud)?`<label>${forgot||recover?'Confirm new password':'Confirm password'}<input name=confirm type=password placeholder="${forgot||recover?'Re-enter new password':'Re-enter password'}" required autocomplete=new-password value=""></label>`:''}
${err?`<div class=auth-err role=alert>${esc(err)}${prefill.showSignupBtn&&!cloud?` <button type=button class=link style="display:inline;margin-left:6px" onclick="renderAuth('signup','',{email:'${esc(prefill.email||'').replaceAll("'","&#39;")}'})">Sign up</button>`:''}${resendBtn}</div>`:''}
${prefill.ok?`<div class=auth-ok role=status>${esc(prefill.ok)}${prefill.showResend?resendBtn:''}</div>`:''}
<button type=submit class=primary ${loading?'disabled':''}>${btnText}</button></form>
<p class=auth-note>${noteHtml}</p>
<p class=auth-foot>${footText}</p></div></div>`
}
async function enterCloudSession(uid,email){
email=String(email||'').trim().toLowerCase()
await hydrateFromIDB()
// Clear any previous user's in-memory state/queues to prevent cross-account leakage
clearTimeout(_cloudSaveTimer)
_dirtyDay=false;_dirtyItems.clear();_dirtyChecks.clear()
db={items:{},checks:{}};day=0;page=0
let allUsers=users()
let localProfile=(allUsers[email]&&(!allUsers[email].uid||allUsers[email].uid===uid))?allUsers[email]:{}
// Strictly isolate local cache by authenticated user ID (uid).
// Only migrate email-keyed legacy cache if no other uid already claimed it.
let localDb=readJSON(uidDataKey(uid),null)
let claimKey='preppath_migrated_email_'+email
let claimedBy=localStorage.getItem(claimKey)
if(!localDb&&(!claimedBy||claimedBy===uid)){
let emailLegacy=readJSON(dataKey(email),null)
if(emailLegacy){localDb=emailLegacy;try{localStorage.setItem(claimKey,uid)}catch{}}
}
let cloudProfile=null,cloudProgress={day:0,items:{},checks:{},hasCloudData:false}
try{
[cloudProfile,cloudProgress]=await Promise.all([
PPSupabase.loadProfile(uid,email),
PPSupabase.loadAllProgress(uid)
])
}catch(err){
setSyncState('error',PPSupabase.friendlyError(err))
let merged={...localProfile,uid,email,name:(localProfile.name||nameFromEmail(email))}
allUsers[email]=merged
persistSet(USERS_KEY,JSON.stringify(allUsers))
enterApp(email,uid)
toast('Offline mode — showing your cached progress')
return
}
// Safely migrate ONLY this user's localStorage data when cloud has no records yet
try{
let mig=await PPSupabase.migrateLocalIfNeeded(uid,email,localProfile,localDb,{profile:cloudProfile,progress:cloudProgress})
if(mig.migratedProfile)cloudProfile=await PPSupabase.loadProfile(uid,email)
if(mig.migratedProgress){
cloudProgress=await PPSupabase.loadAllProgress(uid)
try{localStorage.setItem(claimKey,uid)}catch{}
toast('Your local progress migrated to Supabase')
}
}catch(err){
setSyncState('error',PPSupabase.friendlyError(err))
}
let merged={...localProfile,...(cloudProfile||{}),uid,email,name:(cloudProfile?.name||localProfile.name||nameFromEmail(email))}
allUsers[email]=merged
persistSet(USERS_KEY,JSON.stringify(allUsers))
let finalDb=cloudProgress.hasCloudData?{day:cloudProgress.day,items:cloudProgress.items,checks:cloudProgress.checks}:{day:0,items:{},checks:{}}
persistSet(uidDataKey(uid),JSON.stringify(finalDb))
setSyncState('saved')
enterApp(email,uid)
}
async function submitAuth(e,mode='login'){
e.preventDefault()
let fd=new FormData(e.target),name=String(fd.get('name')||'').trim(),email=String(fd.get('email')||'').trim().toLowerCase(),pw=String(fd.get('password')||''),confirmPw=String(fd.get('confirm')||'')
if(cloudOn()){
if(mode==='recovery'){
if(pw.length<6)return renderAuth('recovery','New password must be at least 6 characters.')
if(pw!==confirmPw)return renderAuth('recovery','New passwords do not match.')
renderAuth('recovery','',{},true)
try{
await PPSupabase.updatePassword(pw)
let sess=await PPSupabase.getSession()
toast('Password updated successfully')
if(sess?.user)return await enterCloudSession(sess.user.id,sess.user.email)
return renderAuth('login','',{ok:'Password updated. You can now log in.'})
}catch(err){
return renderAuth('recovery',PPSupabase.friendlyError(err))
}
}
if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return renderAuth(mode,'Enter a valid email address.',{name,email})
if(mode==='forgot'){
renderAuth('forgot','',{email},true)
try{
await PPSupabase.resetPassword(email)
return renderAuth('login','',{email,ok:'Password reset email sent. Check your inbox.'})
}catch(err){
return renderAuth('forgot',PPSupabase.friendlyError(err),{email})
}
}
if(mode==='signup'){
if(name.length<2)return renderAuth('signup','Please enter your full name.',{name,email})
if(pw.length<6)return renderAuth('signup','Password must be at least 6 characters.',{name,email})
if(pw!==confirmPw)return renderAuth('signup','Passwords do not match.',{name,email})
renderAuth('signup','',{name,email},true)
try{
let data=await PPSupabase.signUp(name,email,pw)
if(data?.session?.user){
return await enterCloudSession(data.session.user.id,data.session.user.email||email)
}
return renderAuth('login','',{email,showResend:true,ok:'Account created! Please check your email to verify your account before logging in.'})
}catch(err){
return renderAuth('signup',PPSupabase.friendlyError(err),{name,email})
}
}
if(!pw)return renderAuth('login','Enter your password.',{email})
renderAuth('login','',{email},true)
try{
let data=await PPSupabase.signIn(email,pw)
return await enterCloudSession(data.user.id,data.user.email||email)
}catch(err){
return renderAuth('login',PPSupabase.friendlyError(err),{email})
}
}
if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return renderAuth(mode,'Enter a valid email address.',{name,email})
if(!pw)return renderAuth(mode,'Enter your password.',{name,email})
await hydrateFromIDB()
let allUsers=users()
if(mode==='signup'){
if(name.length<2)return renderAuth(mode,'Please enter your name.',{name,email})
if(pw.length<6)return renderAuth(mode,'Password must be at least 6 characters.',{name,email})
if(pw!==confirmPw)return renderAuth(mode,'Passwords do not match.',{name,email})
if(allUsers[email])return renderAuth(mode,'An account with this email already exists. Try logging in.',{email})
let salt=makeSalt(),{hash,algo}=await hashPw(pw,salt)
allUsers[email]={name,email,salt,hash,hashAlgo:algo,created:Date.now()}
persistSet(USERS_KEY,JSON.stringify(allUsers))
enterApp(email)
}else if(mode==='forgot'){
if(pw.length<6)return renderAuth(mode,'New password must be at least 6 characters.',{email})
if(pw!==confirmPw)return renderAuth(mode,'New passwords do not match.',{email})
let u=allUsers[email]
if(!u)return renderAuth(mode,'No account found for this email. Please sign up first.',{email,showSignupBtn:true})
let salt=makeSalt(),{hash,algo}=await hashPw(pw,salt)
allUsers[email]={...u,salt,hash,hashAlgo:algo,updated:Date.now()}
persistSet(USERS_KEY,JSON.stringify(allUsers))
enterApp(email)
toast('Password updated successfully')
}else{
let u=allUsers[email]
if(!u)return renderAuth(mode,'No account found for this email. Please sign up first.',{email,showSignupBtn:true})
if(!u.hash){
if(pw.length<6)return renderAuth(mode,'Password must be at least 6 characters.',{email})
let salt=makeSalt(),{hash,algo}=await hashPw(pw,salt)
allUsers[email]={...u,salt,hash,hashAlgo:algo,updated:Date.now()}
persistSet(USERS_KEY,JSON.stringify(allUsers))
enterApp(email)
return toast('Password saved for this account')
}
let {hash}=await hashPw(pw,u.salt,u.hashAlgo)
if(hash!==u.hash&&djb2(u.salt+':'+pw)!==u.hash)return renderAuth(mode,'Incorrect password. Please enter the correct password.',{email})
enterApp(email)
}
}
function enterApp(email,uid=''){
email=String(email||'').trim().toLowerCase()
let u=users()[email]
if(!u)return renderAuth()
currentUser=u;persistSet(SESSION_KEY,email)
applyAppearance(u)
loadDb(email,uid||u.uid||'');page=0;filter=search='';menuOpen=false
authBox.hidden=true;sidebar.hidden=false;shell.hidden=false
render();scrollTo(0,0)
}
async function logout(){
if(box.open)box.close()
if(cloudOn()){try{await PPSupabase.signOut()}catch{}}
clearTimeout(_cloudSaveTimer)
_dirtyDay=false;_dirtyItems.clear();_dirtyChecks.clear()
currentUser=null;db={items:{},checks:{}};day=0;page=0;menuOpen=false;persistRemove(SESSION_KEY)
applyAppearance(null)
renderAuth()
}
function go(p,d=day){let changed=d!==day;page=p;day=d;db.day=d;save();if(changed)queueDaySync();filter=search='';render();scrollTo(0,0)}
const phase=d=>['Learn & solve','Revisit & test','Timed practice'][Math.floor(d/30)],title=d=>d%30>=28?'Mixed mock '+(d%30-27):topics[Q[plan[d][0]].t]+(d%30===0?' & traversal':'')
const key=(d,i)=>d+'-'+i,checked=(d,i)=>!!db.checks[key(d,i)],count=d=>plan[d].filter(i=>checked(d,i)).length,full=d=>count(d)==plan[d].length
function status(i,v,d){let x=item(i),next=+v;if(d>=0){db.checks[key(d,i)]=next===2;queueCheckSync(d,i)}if(next===2){if(x.s!==2||!x.review){x.review=Date.now();x.round=0}}else delete x.review;x.s=next;save();queueItemSync(i);render()}
function select(i,d){return '<select aria-label="Status for '+esc(Q[i].name)+'" class=s'+item(i).s+' onchange="status('+i+',this.value,'+d+')">'+statuses.map((s,j)=>'<option value='+j+(item(i).s==j?' selected':'')+'>'+s+'</option>').join('')+'</select>'}
function task(i,d=-1){
let q=Q[i],x=item(i),sql=q.t===19
return '<article class=task>'+(d>=0?'<input type=checkbox aria-label="Complete '+esc(q.name)+'" '+(checked(d,i)?'checked':'')+' onchange="status('+i+',this.checked?2:1,'+d+')">':'')+'<button onclick="openQ('+i+','+d+')"><span class="tile '+(sql?'sql':'')+'">'+icon(sql?5:3)+'</span><span>'+q.name+'<small>'+ (sql?'SQL':'Java · '+topics[q.t])+(x.time?' · '+esc(x.time):'')+(x.weak?' · Weak':'')+'</small></span></button>'+select(i,d)+'</article>'}
const rows=ids=>ids.map(i=>task(i)).join(''),all=Q.map((_,i)=>i)
function dashboard(){
let week=Math.floor(day/7),ids=plan[day],n=all.filter(i=>item(i).s==2).length,p=n/Q.length*100,m=all.filter(i=>item(i).s==1).length
return `<div class=hero><img src=hills.svg alt=""><section><div class=label>${esc(currentUser?.name||'Student')} &nbsp; · &nbsp; Day ${String(day+1).padStart(2,'0')} of 90 &nbsp; · &nbsp; Month ${1+Math.floor(day/30)}</div><h2>${title(day)}</h2><div class=meta>${icon(2)} ${ids.length} questions &nbsp; · &nbsp; ${icon(8)} ${ids.length*30} min</div><button class=primary onclick="openQ(${ids.find(i=>!checked(day,i))??ids[0]},day)">${icon(3)} ${full(day)?'Review':count(day)?'Continue':'Start'} practice</button></section></div>
<div class=card><div class=split><div class=row><h2>Week ${week+1}</h2><button aria-label="Previous week" class=square onclick="go(0,${week*7-7})" ${!week?'disabled':''}>${icon(9)}</button><button aria-label="Next week" class=square onclick="go(0,${week*7+7})" ${week==12?'disabled':''}>${icon(10)}</button></div><button class=link onclick="go(1)">View full plan</button></div><div class=week>${plan.map((_,d)=>Math.floor(d/7)==week?'<button class="'+(day==d?'chosen':'')+'" onclick="go(0,'+d+')">'+(full(d)?'✓':'<i class=circle></i>')+' Day '+(d+1)+'</button>':'').join('')}</div></div>
<div class=grid><div class=card><div class=split><h2>${day===0?"Day 1":'Day '+(day+1)} checklist</h2><span class=pill>${count(day)} / ${ids.length} done</span></div><p class=sub>${phase(day)} · ${['Trace the sample before coding.','Add a boundary case and explain your fix.','Try each problem in 30 minutes without hints.'][Math.floor(day/30)]}</p>${ids.map(i=>task(i,day)).join('')}${full(day)&&day<89?'<button class=primary onclick="go(0,day+1)">Next day</button>':''}</div>
<div class=card><h2>Overall progress</h2><div class=ring style="background:conic-gradient(var(--accent) ${p}%,#f6b64e 0 ${p+m/Q.length*100}%,var(--border) 0)"><div><b>${Math.round(p)}%</b><small>Completed</small></div></div>${[2,1,0].map(j=>'<div class="split stat"><span><i style="background:'+(j===2?'var(--accent)':j===0?'var(--border)':colors[j])+'"></i>'+statuses[j]+'</span><b>'+[Q.length-n-m,m,n][j]+'</b></div>').join('')}</div></div>`}
function group(name,ids,desc=''){return '<details><summary>'+name+' · '+ids.filter(i=>item(i).s==2).length+' / '+ids.length+'</summary><p>'+desc+'</p>'+rows(ids)+'</details>'}
function bank(){return rows(all.filter(i=>(!filter||item(i).s==filter-1)&&(Q[i].name+' '+topics[Q[i].t]).toLowerCase().includes(search.toLowerCase())))||'<p>No matches. Try another topic or status.</p>'}
function link(slug,title){return '<a target=_blank rel=noopener href="https://www.geeksforgeeks.org/interview-experiences/'+slug+'/">'+title+'</a>'}
function render(){
$('nav').innerHTML=pages.map((v,i)=>(i==3||i==6?'<div class=label>'+(i==3?'Practice':'Review')+'</div>':'')+'<button class="'+(page==i?'active':'')+'" onclick="go('+i+')">'+icon(i)+v+'</button>').join('')
let html=''
if(!page)html=dashboard()
if(page==1)html='<p>'+plan.filter((_,d)=>full(d)).length+' of 90 days completed. Choose any day to resume there.</p>'+[0,30,60].map(start=>'<details '+(day>=start&&day<start+30?'open':'')+'><summary>Month '+(1+start/30)+' · '+phase(start)+'</summary>'+plan.map((a,d)=>d>=start&&d<start+30?'<article class=task><button onclick="go(0,'+d+')">Day '+(d+1)+' · '+title(d)+(a.some(i=>i>=34)?' + SQL':'')+'</button><small>'+count(d)+' / '+a.length+'</small></article>':'').join('')+'</details>').join('')
if(page==2)html='<p>Follow the topics in order. Open a question to learn the pattern and practise.</p>'+topics.map((t,j)=>group(t,all.filter(i=>Q[i].t==j),Q.find(x=>x.t==j).hint)).join('')
if(page==3)html='<div class=card><div class="row wrap"><input placeholder="Search title or topic" value="'+esc(search)+'" oninput="search=this.value;document.querySelector(\'#results\').innerHTML=bank()"><select aria-label="Filter status" onchange="filter=this.value;render()"><option value="">All statuses</option>'+statuses.map((s,i)=>'<option value='+(i+1)+(filter==i+1?' selected':'')+'>'+s+'</option>').join('')+'</select></div><div id=results>'+bank()+'</div></div>'
if(page==4)html='<div class=card><h2>Infosys Digital Specialist Engineer</h2><p>Start with sorting, trees and dynamic programming. A '+link('infosys-interview-experience-for-dse-3','candidate report')+' describes these topics. These practice sets are original and the timings are suggested.</p><p>For each mock, spend 10 minutes reading, 65 coding and 15 testing. Explain your complexity aloud and log failed cases.</p></div>'+group('Foundations',[6,15,23,25,30])+group('Mock 1 · 90 min',[10,24,31])+group('Mock 2 · 90 min',[13,28,33])+group('Repeated company questions',[3,20,32],'Maximum subarray appears in two Amazon reports — '+link('amazon-interview-experience-hyderabad-8-months-experienced','Hyderabad')+' and '+link('amazon-interview-experience-for-sde-1-30','SDE 1')+'. Also practise '+link('amazon-interview-experience-for-sde-1-off-campus','window maximum')+' and the simpler version of an '+link('infosys-bridge-program-power-programmer-interview-experience-wave-23','Infosys LIS variation')+'.')
if(page==5)html='<div class=card><h2>SQL playground</h2><p>Use SQLite syntax. Write each query, predict the rows, then compare with the solution.</p><details><summary>Sample tables and setup script</summary><pre>'+schema+'\n\n'+sqlSetup+'</pre></details></div>'+group('Select, filter and sort',all.slice(34,39))+group('Aggregates and grouping',all.slice(39,42))+group('Joins and subqueries',all.slice(42,47))+group('Window functions',all.slice(47))
if(page==6){let pending=all.filter(i=>item(i).review&&(item(i).round||0)<3).sort((a,b)=>due(a)-due(b));html='<div class=card><h2>Weak topics</h2><p>Flag questions during practice. Try them again without opening the hint.</p>'+rows(all.filter(i=>item(i).weak))+'</div><div class=card><h2>Spaced revision</h2><p>Review 1, 3 and 7 days after completion. Mark each review after solving again.</p>'+pending.map(i=>task(i)+'<div class=split><small>'+(due(i)<=Date.now()?'Due now':new Date(due(i)).toLocaleDateString())+'</small><button class=link onclick="item('+i+').round=(item('+i+').round||0)+1;save();queueItemSync('+i+');render()">Mark reviewed</button></div>').join('')+(!pending.length?'No scheduled reviews yet.':'')+'</div>'}
if(page==7)html='<div class=card><h2>Learn from mistakes</h2><p>Record the failing input, why it failed and how you fixed it inside each question.</p>'+all.filter(i=>item(i).note).map(i=>task(i)+'<pre>'+esc(item(i).note)+'</pre>').join('')+'<button class=link onclick="go(3)">Browse questions</button></div>'
app.innerHTML='<header><h1>'+pages[page]+'</h1><div class=meta>'+syncBadgeHtml()+icon(1)+new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'<div class=pwrap><button type=button class=avatar-btn aria-label="Account menu" aria-expanded="'+menuOpen+'" onclick="toggleMenu(event)">'+avatarHtml(currentUser)+'</button>'+profileMenuHtml()+'</div></div></header>'+html}
const due=i=>item(i).review+[1,3,7][item(i).round||0]*86400000
const sqlSetup="CREATE TABLE Employees(id INTEGER,name TEXT,dept INTEGER,pay INTEGER);\nINSERT INTO Employees VALUES (1,'Ana',10,500),(2,'Ravi',20,700),(3,'Mia',10,600),(4,'Dev',NULL,700);\nCREATE TABLE Teams(id INTEGER,title TEXT);\nINSERT INTO Teams VALUES (10,'Data'),(20,'Web'),(30,'QA');"
function modal(name,body){box.innerHTML='<div class=split><h2>'+name+'</h2><button class=close aria-label=Close onclick="box.close()">×</button></div>'+body;if(!box.open)box.showModal();box.scrollTop=0}
box.addEventListener('close',()=>{delete box.dataset.modal})
function edit(i,k,v){item(i)[k]=v;save();queueItemSync(i)}
function lcLink(i){
let lc=typeof LC!=='undefined'&&LC[i]
if(!lc)return''
return `<a class=btn-soft style="margin-top:10px;text-decoration:none;border-color:#f59e0b66" target=_blank rel=noopener href="https://leetcode.com/problems/${esc(lc[1])}/">${icon(3)} Practice on LeetCode: <b>${esc(lc[0])}</b> ↗</a>`
}
function openQ(i,d=-1){
let q=Q[i],x=item(i),sql=q.t==19,e=q.extra,starter=sql?sqlSetup+'\n-- Write your query here':java(q,false)
let desc=sql?'Sample tables':e==='s'?'Enter one word.':e==='sb'?'Enter two words separated by a space.':'Enter n followed by n integers'+(e=='k'?' and then k':'')+'. Use 1–1,000 items with values between −1,000 and 1,000. Indices start at zero.'
modal(q.name,`<p class=sub>${topics[q.t]} · ${sql?'SQLite':'Java with Scanner'} ${d>=0?'· '+phase(d):''}</p><div class=split>${select(i,d)}<button class=link onclick="this.textContent=item(${i}).weak?'Flag as weak':'Remove weak flag';edit(${i},'weak',!item(${i}).weak)">${x.weak?'Remove weak flag':'Flag as weak'}</button></div>
${lcLink(i)}
<p>${q.task}</p><small>${desc}</small><pre>${q.input}\n\nExpected output\n${q.out}</pre>
<div class=split><h3>Your attempt</h3><button class=link onclick="copyAttempt(this)">Copy code</button></div>
<textarea id=attempt aria-label="Your code" rows=10 spellcheck=false oninput="edit(${i},'draft'+${d},this.value)">${esc(x['draft'+d]??starter)}</textarea>
<small>Draft saved in this browser. Paste into a ${sql?'SQLite editor':'Java compiler'} to run.</small>
<details><summary>Show hint</summary><p>${q.hint}</p><details><summary>Reveal solution</summary><pre>${esc(sql?q.code:java(q,true))}</pre>${sql?'Cost depends on indexes and the query plan. Try EXPLAIN QUERY PLAN before the query.':'Time · O('+q.time+') for the algorithm after input. Hash operations assume average case.'}</details></details>
<label>${sql?'Query plan notes':'My time complexity'}<input placeholder="${sql?'Scan or index':'O(n)'}" value="${esc(x.time)}" oninput="edit(${i},'time',this.value)"></label>
<label>Mistake log<textarea rows=3 placeholder="Failing input, cause and fix" oninput="edit(${i},'note',this.value)">${esc(x.note)}</textarea></label>
<div class=split><button class=primary onclick="status(${i},2,${d});box.close()">Mark completed</button><button class=link onclick="box.close()">Save & close</button></div>`)}
async function copyAttempt(btn){let a=$('#attempt');a.select();try{await navigator.clipboard.writeText(a.value);btn.textContent='Copied'}catch{btn.textContent='Selected · press Ctrl+C'}}
box.onclose=render
function settings(){
delete box.dataset.modal
let msg=cloudOn()?'Signed in as <b>'+esc(currentUser?.name||'')+'</b> ('+esc(currentUser?.email||'')+'). Progress syncs permanently to Supabase with a local offline backup.':'Signed in as <b>'+esc(currentUser?.name||'')+'</b> ('+esc(currentUser?.email||'')+'). Progress and code stay in this browser. Export a backup before switching devices or clearing browser data.'
modal('Settings','<p>'+msg+'</p><div class="row wrap"><button class=primary onclick="backup()">Export progress</button>'+(cloudOn()?'<button class=btn-soft onclick="retryCloudSync()">Sync now</button>':'')+'<button class=link onclick="openProfile(\'profile\')">Edit profile</button><button class=link onclick="logout()">Log out</button></div><label>Restore backup<input type=file accept=".json" onchange="restore(this)"></label><p>Starting again clears this account’s progress'+(cloudOn()?' in Supabase and this browser':' in this browser')+'.</p><button class=link onclick="restartPlan()">Restart plan</button>')
}
async function restartPlan(){
if(!confirm('Clear all progress, notes and drafts?'))return
if(cloudOn()&&currentUser?.uid){
try{setSyncState('saving');await PPSupabase.deleteAllProgress(currentUser.uid);setSyncState('saved')}
catch(err){setSyncState('error',PPSupabase.friendlyError(err));return toast('Could not clear cloud progress')}
}
db={items:{},checks:{},day:0};save();box.close();go(0,0)
}
function backup(){let url=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='PrepPath.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function restore(el){if(!el.files||!el.files[0])return;try{let b=JSON.parse(await el.files[0].text());if(!b||!b.items||typeof b.items!=='object'||Array.isArray(b.items)||!b.checks||typeof b.checks!=='object'||Array.isArray(b.checks)||!Number.isInteger(b.day??0)||!plan[b.day??0]||Object.values(b.items).some(x=>!x||![0,1,2].includes(x.s)))throw Error();if(confirm('Replace current progress with this backup?')){db=b;save();if(cloudOn()&&currentUser?.uid){try{setSyncState('saving');await PPSupabase.saveFullSnapshot(currentUser.uid,b);setSyncState('saved');toast('Backup restored & synced to Supabase')}catch(err){setSyncState('error',PPSupabase.friendlyError(err));toast('Restored locally — sync failed, click Retry')}}box.close();go(0,b.day??0)}}catch{alert('Choose a valid PrepPath backup.')}finally{el.value=''}}
async function clearLegacyAccountsOnce(){
const FLAG='preppath_cleared_v1'
try{
if(localStorage.getItem(FLAG))return
localStorage.removeItem(USERS_KEY)
localStorage.removeItem(SESSION_KEY)
let d=await openIDB()
if(d){
await new Promise(resolve=>{
try{
let tx=d.transaction(IDB_STORE,'readwrite'),st=tx.objectStore(IDB_STORE)
st.delete(USERS_KEY);st.delete(SESSION_KEY)
tx.oncomplete=tx.onerror=()=>resolve()
}catch{resolve()}
})
}
localStorage.setItem(FLAG,'1')
}catch{}
}
async function boot(){
if(cloudOn()){
renderAuth('login','',{},true)
try{
let session=await PPSupabase.getSession()
if(!_authSub){
let sub=await PPSupabase.onAuthStateChange(async(event,sess)=>{
if(event==='PASSWORD_RECOVERY')return renderAuth('recovery')
if(event==='SIGNED_IN'&&sess?.user&&!_bootDone){_bootDone=true;return await enterCloudSession(sess.user.id,sess.user.email)}
if(event==='SIGNED_OUT'&&currentUser){currentUser=null;applyAppearance(null);renderAuth('login')}
})
_authSub=sub?.data?.subscription||true
}
if(session?.user){
_bootDone=true
await enterCloudSession(session.user.id,session.user.email)
}else{
_bootDone=true
renderAuth('login')
}
return
}catch(err){
_bootDone=true
return renderAuth('login',PPSupabase.friendlyError(err))
}
}
await clearLegacyAccountsOnce()
try{await hydrateFromIDB()}catch{}
try{navigator.storage?.persist?.()}catch{}
let activeSession=(localStorage.getItem(SESSION_KEY)||'').trim().toLowerCase()
if(activeSession&&users()[activeSession])enterApp(activeSession);else renderAuth()
}
boot()
