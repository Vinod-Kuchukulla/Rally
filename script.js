// Sample listings: title, location, category, rate in rupees, capacity, description.
const listings = [
  [
    "Badminton",
    "Indiranagar",
    "Courts",
    450,
    4,
    "Court 1 · Synthetic floor"
  ],
  [
    "Pool",
    "Koramangala",
    "Tables",
    320,
    4,
    "Table 2 · Cues included"
  ],
  [
    "Table Tennis",
    "Whitefield",
    "Tables",
    250,
    4,
    "Table 1 · Bats included"
  ],
  [
    "Bowling",
    "Indiranagar",
    "Lanes",
    900,
    6,
    "Lane 4 · Shoes included"
  ],
  [
    "Squash",
    "Whitefield",
    "Courts",
    500,
    2,
    "Court 3 · Glass back"
  ],
  [
    "Carrom",
    "Koramangala",
    "Tables",
    150,
    4,
    "Board 5 · Indoor lounge"
  ]
]
const photos = listings.map((_,i)=>'assets/'+i+'.webp')
const storeKey = 'Rally-local-v1'
const $ = selector=>document.querySelector(selector)
const modal=$('dialog'), start=$('#start'), end=$('#end'), where=$('#where'), people=$('#people'), order=$('#sort')
const money=n=>'₹'+n.toLocaleString('en-IN')
const paths={
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 11h18M8 16h2m4 0h2',
  arrow:'M3 12h18m-7-7 7 7-7 7',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  game:'M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M5 9q7 0 7 11m7-11q-7 0-7 11M12 4v16',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
  sort:'M3 5h18M6 12h12M9 19h6',
  heart:'M12 21 3 12C-3 5 7-1 12 6c5-7 15-1 9 6Z',
  close:'M6 6l12 12M6 18 18 6'
}
const icon=key=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const groups=['All',...new Set(listings.map(p=>p[2]))]
const maxPeople=Math.max(...listings.map(p=>p[4]))
const dayPattern=/^\d{4}-\d{2}-\d{2}$/
function day(n){
  const d=new Date()
  d.setDate(d.getDate()+n)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function numbers(max,current){
  return Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===current?'selected':''}>${i+1}</option>`).join('')
}
function dateInput(value){
  return `<input required id="from" type="date" min="${day(1)}" value="${value}">`
}
let saved=new Set(), bookings=[], filter=0, onlySaved=false, criteria=null
const isId=id=>Number.isInteger(id)&&!!listings[id]
function load(){
  try{
    const data=JSON.parse(localStorage.getItem(storeKey))
    if(data){
      saved=new Set(data.saved.filter(isId))
      bookings=data.bookings.filter(b=>isId(b.id)&&typeof b.from==='string'&&dayPattern.test(b.from)&&
        Number.isInteger(b.party)&&b.party>=1&&b.party<=listings[b.id][4]&&validEnd(b))
    }
  }catch{}
}
function persist(){
  try{localStorage.setItem(storeKey,JSON.stringify({saved:[...saved],bookings}))}catch{}
}
function defaults(){
  where.value=''
  start.min=day(1)
  start.value=day(1)
  people.value='2'
  end.value='18:00'
  syncDates()
}
const hours=Array.from({length:12},(_,i)=>String(i+9).padStart(2,'0')+':00')
where.innerHTML='<option value="">All games</option>'+listings.map(p=>'<option>'+p[0]+'</option>').join('')
end.innerHTML=hours.map(h=>'<option>'+h+'</option>').join('')
function syncDates(){}
function validEnd(b){return hours.includes(b.to)}
function conflict(id,from,to){
  return bookings.some(b=>b.id===id&&from===b.from&&to===b.to)
}
function fields(from,to){
  return `<label>Game date${dateInput(from)}</label>
    <p>Choose a one-hour slot</p><input id="to" type="hidden" value="${to}">
    <div class="times"></div>`
}
function setup(id,to){
  $('#from').onchange=()=>selectTime(id,$('#to').value)
  selectTime(id,to)
}
function selectTime(id,hour){
  const date=$('#from').value
  $('#to').value=hour
  $('.times').innerHTML=hours.map(h=>`<button type="button" aria-pressed="${hour===h}" ${conflict(id,date,h)?'disabled':''} onclick="selectTime(${id},'${h}')">${h}</button>`).join('')
  quote(id)
}
function duration(){return '1 hour · Full venue rate'}
function amount(b){return listings[b.id][3]}
function schedule(b){return b.from+' at '+b.to+' for 1 hour'}

people.innerHTML=numbers(maxPeople,2)
load()
defaults()
function clearAll(){
  filter=0
  onlySaved=false
  criteria=null
  order.value='featured'
  defaults()
  render()
}
function savedView(){
  filter=0
  criteria=null
  onlySaved=true
  render()
  $('#list').scrollIntoView()
}
function toggle(id){
  if(saved.has(id)) saved.delete(id)
  else saved.add(id)
  persist()
  render()
}
function selectGroup(i){
  filter=i
  render()
}
$('#finder').onsubmit=e=>{
  e.preventDefault()
  criteria={where:where.value,from:start.value,to:end.value,party:Number(people.value)}
  filter=0
  onlySaved=false
  render()
  $('#list').scrollIntoView()
}
function results(){
  const ids=listings.map((_,i)=>i).filter(i=>{
    const p=listings[i]
    if(onlySaved&&!saved.has(i)) return false
    if(filter&&groups[filter]!==p[2]) return false
    if(!criteria) return true
    return (!criteria.where||criteria.where===p[0])&&p[4]>=criteria.party&&
      !conflict(i,criteria.from,criteria.to)
  })
  if(order.value==='low'||order.value==='high') ids.sort((a,b)=>(listings[a][3]-listings[b][3])*(order.value==='low'?1:-1))
  return ids
}
function render(){
  $('#count').textContent=saved.size?'('+saved.size+')':''
  $('#heading').textContent=onlySaved?'Saved':criteria?'Search results':'Explore games'
  $('#filters').innerHTML=groups.map((text,i)=>`<button aria-pressed="${i===filter}" onclick="selectGroup(${i})">${text}</button>`).join('')+
    (criteria||onlySaved?'<button onclick="clearAll()">Clear search</button>':'')
  $('#grid').innerHTML=results().map(id=>{
    const [name,place,type,price,max,summary]=listings[id]
    return `<article>
      <button class="cover" aria-label="View ${name}" onclick="book(${id})"><img src="${photos[id]}" alt="${name}"></button>
      <button class="heart" aria-pressed="${saved.has(id)}" aria-label="Save ${name}" onclick="toggle(${id})">${icon('heart')}</button>
      <div class="info">
        <small>${icon('pin')}${place}</small>
        <h3>${name}</h3>
        <small>${summary} · Up to ${max} players</small>
        <div class="row between"><span><b>${money(price)}</b> <small style="display:inline">/ hour</small></span>
          <button onclick="book(${id})">Book now ${icon('arrow')}</button></div>
      </div></article>`
  }).join('')||`<div class="empty">${onlySaved&&!saved.size?'Select the heart on a listing to save it.':'No matches. Try a different date or filter.'}<button class="primary" onclick="clearAll()">Explore all</button></div>`
}
function panel(title,body){
  modal.innerHTML=`<div class="row between top"><h2 id="title">${title}</h2><button class="close" aria-label="Close" onclick="modal.close()">${icon('close')}</button></div>`+body
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}
function book(id){
  const [name,place,type,price,max,summary]=listings[id]
  const from=criteria?.from||day(1)
  const to=criteria?.to||'18:00'
  const party=criteria?.party||2
  panel(name,`<img src="${photos[id]}" alt="${name}">
    <p class="muted">${place} · ${summary}</p>
    <form id="booking">
      ${fields(from,to)}
      <label>Players<select id="party">${numbers(max,party)}</select></label>
      <div id="total" class="row between total" aria-live="polite"></div>
      <div id="error" role="alert"></div>
      <small>Demo only. No payment is taken and no real reservation is made.</small>
      <button class="primary" id="submit">Confirm demo booking</button>
    </form>`)
  setup(id,to)
  $('#booking').onsubmit=e=>{
    e.preventDefault()
    const entry=quote(id)
    if(!entry) return
    bookings.push(entry)
    persist()
    render()
    historyView('Demo booking saved')
  }
}
function quote(id){
  const b={id,from:$('#from').value,to:$('#to').value,party:Number($('#party').value)}
  const invalid=!b.from||b.from<day(1)||!validEnd(b)
  const message=invalid?'Choose a valid date and time slot.':conflict(id,b.from,b.to)?'Already booked. Choose another time slot.':''
  $('#error').textContent=message
  $('#submit').disabled=!!message
  $('#total').innerHTML=message?'':`<span>${duration(b)}</span><b>${money(amount(b))}</b>`
  return message?null:b
}
function cancelBooking(index){
  bookings.splice(index,1)
  persist()
  render()
  historyView()
}
function historyView(title='My bookings'){
  panel(title,'<small>Demo bookings in this browser</small>'+(
    bookings.map((b,i)=>`<div class="booking">
      <div class="row between"><b>${listings[b.id][0]}</b><strong>${money(amount(b))}</strong></div>
      <p>${schedule(b)} · Players ${b.party}</p>
      <button onclick="cancelBooking(${i})">Cancel booking</button></div>`).join('')||'<p>No bookings yet.</p>'))
}
order.onchange=render
render()
