const resources = [
  {id:'housing',category:'housing',title:'Housing Assistance',icon:'⌂',color:'#0e9f60',pale:'#e2f6ed',items:[
    {id:'lifeworks-east',name:'LifeWorks East / Youth Resource Center',address:'835 N. Pleasant Valley Rd.',phone:'512-735-2400',extra:'Resource center: 512-473-9125',hours:'Resource center: Mon–Thu, noon–4 PM (confirm)',help:'Housing referrals, youth support, meals, showers, clothing and hygiene. Confirm minimum age.'},
    {id:'lifeworks-south',name:'LifeWorks South',address:'3700 S. 1st St.',phone:'512-735-2400',hours:'Call ahead',help:'Connections to LifeWorks programs; confirm services at this site.'}
  ]},
  {id:'food',category:'food',title:'Food and Groceries',icon:'♨',color:'#d99b00',pale:'#fff4d2',items:[
    {id:'angel-house',name:'Angel House Soup Kitchen',address:'908 E. Cesar Chavez St.',phone:'512-643-2327; 512-474-2666',phoneNote:'512-643-2327 is labeled “library listing”; the wallet calls 512-474-2666 older.',hours:'Lunch daily 11 AM–12:30 PM; breakfast varies',help:'Free meals; ask about showers and clothing.'},
    {id:'hope-food-pantry',name:'Hope Food Pantry',address:'4001 Speedway',phone:'512-592-3171',phoneNote:'The number is labeled “library listing”.',hours:'Thu, Fri and first Sat, 9–10:30 AM',help:'Groceries; photo ID and proof of address requested.'},
    {id:'st-ignatius',name:'St. Ignatius Martyr Food Pantry',address:'2303 Euclid Ave.',phone:'512-442-0226',hours:'Published hours differ; call first',help:'Food assistance; confirm registration and eligibility.'}
  ]},
  {id:'basic',category:'basic',title:'Basic Needs & General Support',icon:'♡',color:'#ef5057',pale:'#fff0ef',items:[
    {id:'central-presbyterian',name:'Central Presbyterian Church',address:'200 E. 8th St.',phone:'512-472-2445',hours:'Thu morning; confirm exact hours',help:'Breakfast, hygiene supplies and clothing.'},
    {id:'manos-de-cristo',name:'Manos de Cristo',address:'4911 Harmon Ave.',phone:'512-477-7454',hours:'Pantry Mon–Fri 8–11 AM; clothing Tue–Thu 8–11 AM',help:'Food and clothing; confirm ID requirements.'},
    {id:'university-umc',name:'University United Methodist Church',address:'2409 Guadalupe St.',phone:'512-478-9387',hours:'Sat 8–9:30 AM',help:'Brunch, clothing and toiletries.'}
  ]},
  {id:'school',category:'school',title:'School & Youth Support',icon:'◇',color:'#6940b1',pale:'#f1ebff',items:[
    {id:'austin-isd-project-help',name:'Austin ISD Project HELP',address:'2613 Rogers Ave., Room 207',phone:'512-414-3690',hours:'Contact school or program',help:'School enrollment, transportation, meals and referrals for eligible housing-insecure students.'}
  ]},
  {id:'transport',category:'transport',title:'Transportation',icon:'▣',color:'#c41657',pale:'#ffe8f0',items:[
    {id:'capmetro-transit-store',name:'CapMetro Transit Store',address:'1705 Guadalupe St.',phone:'512-474-1200',hours:'Confirm before visiting',help:'Student transit IDs and trip information. Youth 18 and younger may ride free; confirm ID requirements.'}
  ]}
];

const grid = document.querySelector('#resource-grid');
const select = document.querySelector('#map-location');
const query = document.querySelector('#resource-search');
const flatItems = resources.flatMap(group => group.items.map(item => ({...item, category:group.category, group:group.title, color:group.color, pale:group.pale})));
const phoneMarkup = value => {
  const matches = value.match(/(?:\+?1[-. ]?)?(?:\(?\d{3}\)?[-. ]?)\d{3}[-. ]?\d{4}/g) || [];
  return matches.map(number => {
    const digits = number.replace(/\D/g,'');
    const normalized = digits.length === 10 ? `1${digits}` : digits;
    return `<a class="phone-link" href="tel:+${normalized}">${number}</a>`;
  }).join(' ');
};
const linkedPhoneNote = value => value.replace(/(?:\+?1[-. ]?)?(?:\(?\d{3}\)?[-. ]?)\d{3}[-. ]?\d{4}/g, number => {
  const digits = number.replace(/\D/g,'');
  const normalized = digits.length === 10 ? `1${digits}` : digits;
  return `<a class="phone-note-link" href="tel:+${normalized}">${number}</a>`;
});
function render(){
  grid.innerHTML = resources.map(group => `<article class="resource-card" id="${group.id}" data-category="${group.category}" data-color="${group.color}" style="--accent:${group.color};--pale:${group.pale}"><details><summary><span class="category-icon" aria-hidden="true">${group.icon}</span><span><h3>${group.title}<span class="count">${group.items.length} ${group.items.length===1?'location':'locations'}</span></h3></span></summary><div class="resource-body">${group.items.map(item => {
    const address = encodeURIComponent(`${item.name}, ${item.address}, Austin, TX`);
    const paragraphs = [`<p>${item.address}</p>`, ...(item.hours?[`<p><strong>Hours:</strong> ${item.hours}</p>`]:[]), `<p><strong>Help with:</strong> ${item.help}</p>`, ...(item.extra?[`<p class="phone-note">${linkedPhoneNote(item.extra)}</p>`]:[]), ...(item.phoneNote?[`<p class="phone-note"><strong>Phone listing:</strong> ${linkedPhoneNote(item.phoneNote)}</p>`]:[])];
    return `<div class="resource-item"><h4>${item.name}</h4>${paragraphs.join('')}<div class="phone-links">${phoneMarkup(item.phone)}<a class="directions-small" href="https://www.google.com/maps/search/?api=1&amp;query=${address}" target="_blank" rel="noopener">Map &amp; directions</a></div></div>`;
  }).join('')}</div></details></article>`).join('');
  select.innerHTML = flatItems.map((item,index)=>`<option value="${index}">${item.name} — ${item.address}</option>`).join('');
  updateMap();
}
let activeFilter = 'all';
function filterResources(){
  const term = query.value.trim().toLocaleLowerCase();
  let visible = 0;
  document.querySelectorAll('.resource-card').forEach(card=>{
    const categoryMatch = activeFilter==='all' || card.dataset.category===activeFilter;
    const textMatch = !term || card.textContent.toLocaleLowerCase().includes(term);
    const show = categoryMatch && textMatch;
    card.hidden = !show;
    if(show) visible++;
  });
  document.querySelector('#results-count').textContent = `${visible} ${visible===1?'category':'categories'} shown · ${flatItems.filter(item => (activeFilter==='all'||item.category===activeFilter) && (!term||`${item.name} ${item.address} ${item.help} ${item.group}`.toLowerCase().includes(term))).length} locations`;
  document.querySelector('#empty-state').hidden = visible>0;
}
function updateMap(){
  const item = flatItems[Number(select.value)||0];
  if(!item) return;
  const destination = `${item.name}, ${item.address}, Austin, TX`;
  const encoded = encodeURIComponent(destination);
  document.querySelector('#map-frame').src = `https://maps.google.com/maps?q=${encoded}&output=embed`;
  document.querySelector('#directions-link').href = `https://www.google.com/maps/dir/?api=1&destination=${encoded}`;
  document.querySelector('#map-link').href=`https://www.google.com/maps/search/?api=1&query=${encoded}`;
  document.querySelector('#map-details').innerHTML = `<strong>${item.name}</strong><br>${item.address}<br>${phoneMarkup(item.phone)}${item.extra?`<br>${linkedPhoneNote(item.extra)}`:''}`;
}
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
  activeFilter=button.dataset.filter;
  document.querySelectorAll('.filter').forEach(option=>{const selected=option===button;option.classList.toggle('active',selected);option.setAttribute('aria-pressed',String(selected));});
  filterResources();
}));
query.addEventListener('input',filterResources);
select.addEventListener('change',updateMap);
document.querySelector('.guidance-disclosure').addEventListener('toggle',event=>{
  document.querySelector('#guidance-action').textContent=event.currentTarget.open?'Tap to collapse':'Tap to expand';
});

const promptCards = [
  {title:"Not sure where you're staying next?",front:"Staying with friends? Moving between houses? Worried about where you'll sleep next week? You don't have to wait until you're on the streets to ask for help.",backTitle:'Your next step starts here.',back:"Need somewhere to stay? — Housing\nNeed help at school? — School Support\nNeed food or supplies? — Basic Needs\nNervous about asking? — Know Before You Go\nNeed a ride? — Map & Transit\n\nTake whichever step feels right for you.",color:'#193e50'},
  {title:'Need a more stable place to stay?',front:'Even if you have somewhere to sleep tonight, you can still ask for housing assistance. You can explore your options before your current living arrangement ends.',backTitle:'Where to start',back:'LifeWorks Austin — Youth housing and support\nAustin ISD Project HELP — Housing-related school assistance\n\nAsk about emergency shelter, housing stability, and other safe living options. See the resource map for locations and contact information.',color:'#245b4d'},
  {title:'Your school may be able to help.',front:"If you're staying with other people because you don't have stable housing, you may qualify for extra support at school.",backTitle:'Ask your school counselor about:',back:"Staying enrolled in school; transportation to school; school supplies and basic needs; connections to housing assistance.\n\nAsk to speak with your school's homeless education liaison or Project HELP representative. You can start by asking about your options.",color:'#554a7f'},
  {title:'Need food or everyday essentials?',front:'You deserve access to basic necessities without being pressured to do something in return.',backTitle:'Help may be available for:',back:'Meals and groceries; clothing and hygiene supplies; showers and laundry; school supplies.\n\nCheck your resource map for nearby organizations and their requirements.',color:'#8c5324'},
  {title:'Nervous about asking for help?',front:"It's okay to have questions about what will happen when you reach out. You can ask how a service works before sharing personal details.",backTitle:'Questions you can ask:',back:'Do you help people my age?\nDo I need money or an ID?\nWhat happens when I arrive?\nWill my parents be contacted?\nWhat information must you share with others?\n\nStaff may be legally required to report certain safety concerns. Ask them to explain those rules.',color:'#367287'},
  {title:"Don't know what to say?",front:"You don't need to have everything figured out before asking for help. You can use the words on the back of this card to start a conversation.",backTitle:'Try saying:',back:'“I’ve been staying with different people and need help finding somewhere stable.”\n\n“I’m worried about where I’ll stay next.”\n\n“Can you explain my options and what happens if I ask for help?”\n\nYou can also show someone this card if speaking feels difficult.',color:'#704d78'},
  {title:"Help shouldn't come with strings attached.",front:'Someone offering you food, money, a ride, or a place to stay should never pressure you into sexual activity or threaten your safety.',backTitle:'You deserve to feel safe.',back:"Reach out if someone is threatening you, controlling where you go, or pressuring you to do something sexual. You can ask for help even if you're unsure about what's happening.\n\nImmediate danger: Call 911.\nNational Runaway Safeline: 1-800-RUNAWAY (1-800-786-2929).",color:'#7e4145'},
  {title:'Need a way to get there?',front:'18 & under ride free. CapMetro offers free transportation for youth. K–12 students can show a valid student ID when boarding.',backTitle:"Don't have a student ID?",back:'Ask CapMetro about getting a student transit ID.\n\nCapMetro Transit Store: 1705 Guadalupe St.\nTrip planning: 512-474-1200 | capmetro.org\n\nUse the map to locate resources.',color:'#355f86'}
];
const promptCard=document.querySelector('#prompt-card');
const promptDots=document.querySelector('#prompt-dots');
let promptIndex=0;
function showPrompt(index){
  promptIndex=(index+promptCards.length)%promptCards.length;
  const prompt=promptCards[promptIndex];
  document.querySelector('#prompt-title').textContent=prompt.title;
  document.querySelector('#prompt-front').textContent=prompt.front;
  document.querySelector('#prompt-back-kind').textContent=prompt.backTitle;
  document.querySelector('#prompt-back').textContent=prompt.back;
  document.querySelector('#prompt-count').textContent=`${promptIndex+1} of ${promptCards.length}`;
  promptCard.style.setProperty('--card-color',prompt.color);
  promptCard.setAttribute('aria-label',`Flip card ${promptIndex+1}: ${prompt.title}`);
  promptCard.classList.remove('is-flipped');
  promptCard.setAttribute('aria-pressed','false');
  [...promptDots.children].forEach((dot,i)=>{
    const active=i===promptIndex;
    dot.classList.toggle('active',active);
    dot.setAttribute('aria-pressed',String(active));
  });
}
promptDots.innerHTML=promptCards.map((prompt,i)=>`<button type="button" class="carousel-dot${i===0?' active':''}" data-prompt-index="${i}" aria-label="Show card ${i+1}: ${prompt.title}" aria-pressed="${i===0}"></button>`).join('');
promptCard.addEventListener('click',()=>{
  const flipped=promptCard.classList.toggle('is-flipped');
  promptCard.setAttribute('aria-pressed',String(flipped));
  promptCard.setAttribute('aria-label',flipped?'Show the front of this card':'Flip this card');
});
document.querySelector('#prompt-previous').addEventListener('click',()=>showPrompt(promptIndex-1));
document.querySelector('#prompt-next').addEventListener('click',()=>showPrompt(promptIndex+1));
promptDots.addEventListener('click',event=>{
  const dot=event.target.closest('[data-prompt-index]');
  if(dot) showPrompt(Number(dot.dataset.promptIndex));
});
showPrompt(0);
render();
filterResources();
