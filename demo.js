const $=s=>document.querySelector(s),ru=document.documentElement.lang==='ru',t=(r,e)=>ru?r:e
const language=$('#language')
function switchLink(){language.href='../'+language.lang+'/'+location.search+location.hash}
switchLink();addEventListener('hashchange',switchLink)
language.onclick=()=>{try{localStorage.sweepyLanguage=language.lang}catch{}}
const modal=$('dialog'),media=$('#media'),position=$('#position')
const screens=[...document.querySelectorAll('.screens button')]
const features=[...document.querySelectorAll('.benefits button')]
let active,index
function showItem(i){
 index=(i+active.length)%active.length
 const tile=active[index]
 position.textContent=(index+1)+' / '+active.length
 if(active===screens){
  const img=tile.querySelector('img').cloneNode()
  img.loading='eager'
  img.removeAttribute('height')
  img.removeAttribute('width')
  media.replaceChildren(img)
 }else{
  const art=tile.querySelector('svg').cloneNode(true)
  // Use unique references so the dialog artwork does not depend on the page behind it.
  art.querySelectorAll('[id]').forEach(node=>{
   const id=node.id
   node.id='viewer-'+id
   for(const image of art.querySelectorAll('image')){
    for(const attr of ['clip-path','filter']){
     if(image.getAttribute(attr)==='url(#'+id+')')image.setAttribute(attr,'url(#'+node.id+')')
    }
   }
  })
  media.replaceChildren(art,$('#detail'+tile.dataset.detail).content.cloneNode(true))
 }
 modal.scrollTop=0
}
for(const group of [screens,features]){
 group.forEach((b,i)=>b.onclick=()=>{
  active=group
  const screen=active===screens
  modal.setAttribute('aria-label',screen?t('Снимки экрана','Screenshots'):'Sweepy Pro')
  $('#previous').setAttribute('aria-label',t('Назад','Previous'))
  $('#next').setAttribute('aria-label',t('Вперёд','Next'))
  showItem(i)
  modal.showModal()
 })
}
$('#close').onclick=()=>modal.close()
$('#previous').onclick=()=>showItem(index-1)
$('#next').onclick=()=>showItem(index+1)
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  showItem(index+(e.key==='ArrowRight'?1:-1))
 }
}
let pageStart
media.ontouchstart=e=>{pageStart=e.touches.length===1?e.touches[0]:null}
media.ontouchend=e=>{
 if(!pageStart)return
 const dx=e.changedTouches[0].clientX-pageStart.clientX
 const dy=e.changedTouches[0].clientY-pageStart.clientY
 if(Math.abs(dx)>Math.max(45,1.3*Math.abs(dy)))showItem(index+(dx<0?1:-1))
 pageStart=null
}
media.ontouchcancel=()=>{pageStart=null}
function cost(){if(location.hash==='#cost')$('#cost').open=true}
cost();addEventListener('hashchange',cost)
const pic=$('#pic'),review=$('#review'),phone=$('.phone'),photos=[287,237,270],historyList=[],reduce=matchMedia('(prefers-reduced-motion: reduce)')
let busy=false,start=null
function src(i){return '../'+photos[i]+'.jpg'}
photos.forEach((v,i)=>{new Image().src=src(i)})
const photoNames=t(['Горная долина','Щенок','Пирс на закате'],['Mountain valley','Puppy','Pier at sunset'])
const albums=[...document.querySelectorAll('[data-album]')]
const names=albums.map(b=>b.textContent)
const notice=$('.result')
let timer
function draw(){
 const n=historyList.length,done=n===photos.length
 $('.stage').classList.toggle('done',done)
 $('#undo').disabled=!n
 $('#count').textContent=Math.min(n+1,3)+' / 3'
 review.hidden=!done
 tip.textContent=done?t("Демо без доступа к вашей галерее","This demo never accesses your photos"):(matchMedia("(pointer: coarse)").matches?touchTip:mouseTip)
 pic.hidden=done
 notice.textContent=''
 const totals=albums.map((button,i)=>{
   const count=historyList.filter(v=>v===names[i]).length
   button.querySelector('b').textContent=count||''
   button.setAttribute('aria-label',names[i]+(count?' · '+count:''))
   return count?names[i]+' · '+count:''
 }).filter(Boolean)
 if(!done){
 pic.firstChild.src=src(n);pic.firstChild.alt=photoNames[n]
 review.replaceChildren();return
 }
 const list=historyList.map((v,i)=>v?'':'<img alt="'+photoNames[i]+'" src="'+src(i)+'">').join('')
 review.innerHTML='<h3>'+(list?t('Проверьте выбор','Review selection'):t('Вы оставили все фото','You kept all photos'))+'</h3>'+list+'<p>'+(list?t('Для удаления нужно подтверждение.','Confirm in the app to delete these photos.'):t('Удалять нечего','Nothing to delete'))+'</p><p class="totals">'+totals.join('<br>')+'</p><button>'+t('Начать заново','Try again')+'</button>'
 review.querySelector('button').onclick=()=>{historyList.length=0;draw();phone.focus()}
}
function resetDrag(){
 clearTimeout(holdTimer)
 start=null
 pic.style.transform=''
 phone.classList.remove('toward-trash','toward-keep')
 albums.forEach(b=>b.classList.remove('over'))
}
async function swipe(keep){
 if(busy||historyList.length===3)return
 busy=true
 const album=names.indexOf(keep)
 const from=pic.style.transform||'none'
 resetDrag()
 const to=album<0?'translateX('+(keep?115:-115)+'%) rotate('+(keep?16:-16)+'deg)':'translate('+(album?20:-20)+'%,-30%) scale(.08)'
 if(!reduce.matches)await pic.animate([{transform:from},{transform:to}],{duration:245,easing:'ease-in'}).finished
 historyList.push(keep);draw();busy=false
 if(album>=0){
 clearTimeout(timer)
 notice.textContent='✓ '+t('Добавлено в «'+keep+'»','Added to '+keep)
 timer=setTimeout(()=>notice.textContent='',1800)
 }
 if(review.hidden===false)review.querySelector('button').focus({preventScroll:true})
}
albums.forEach((b,i)=>b.onclick=()=>swipe(names[i]))
$('#trash').onclick=()=>swipe(false);$('#keep').onclick=()=>swipe(true)
$('#undo').onclick=()=>{if(!busy){resetDrag();historyList.pop();draw()}}
document.querySelectorAll('.tag').forEach(b=>b.onclick=()=>$('#'+b.dataset.for).click())
phone.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();swipe(e.key==='ArrowRight')}}
const tip=$('.tip span')
const touchTip=t('Нажмите на альбом или зажмите и перетащите фото','Tap an album or hold the photo and drag it to one')
const mouseTip=tip.textContent
let holdTimer
function begin(point,id){
 start={x:point.clientX,y:point.clientY,id,dragging:id!=='touch'}
 if(id==='touch'){
  holdTimer=setTimeout(()=>{
   if(start?.id!=='touch')return
   start.dragging=true
   if(!reduce.matches)pic.style.transform='scale(.91)'
  },230)
 }
}
function target(e){
 return albums.findIndex(b=>{
  const r=b.getBoundingClientRect()
  return e.clientX>=r.left-2&&e.clientX<=r.right+2&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10
 })
}
function move(point){
 const dx=point.clientX-start.x,dy=point.clientY-start.y,i=target(point)
 albums.forEach((b,j)=>b.classList.toggle('over',j===i))
 const horizontal=i<0&&Math.abs(dx)>Math.max(40,Math.abs(dy))
 phone.classList.toggle('toward-trash',horizontal&&dx<0)
 phone.classList.toggle('toward-keep',horizontal&&dx>0)
 const scale=Math.max(.35,1+Math.min(0,dy)/pic.offsetHeight*1.6)
 pic.style.transform='translate('+dx+'px,'+dy+'px) rotate('+dx/12+'deg) scale('+scale+')'
}
function release(point){
 const dx=point.clientX-start.x,dy=point.clientY-start.y,i=target(point)
 if(start.dragging&&i>=0)swipe(names[i])
 else if(Math.abs(dx)>Math.max(40,Math.abs(dy)))swipe(dx>0)
 else resetDrag()
}
pic.onpointerdown=e=>{
 if(busy||!e.isPrimary||e.button!==0||e.pointerType==='touch')return
 begin(e,e.pointerId)
 pic.setPointerCapture(e.pointerId)
}
pic.onpointermove=e=>{if(start?.id===e.pointerId)move(e)}
pic.onpointerup=e=>{if(start?.id===e.pointerId)release(e)}
pic.onpointercancel=pic.onlostpointercapture=e=>{if(start?.id===e.pointerId)resetDrag()}
// A fast vertical swipe belongs to the page. A long press picks up the photo.
pic.addEventListener('touchstart',e=>{
 if(busy||e.touches.length!==1){resetDrag();return}
 begin(e.touches[0],'touch')
},{passive:true})
pic.addEventListener('touchmove',e=>{
 if(start?.id!=='touch')return
 if(!e.cancelable||e.touches.length!==1){resetDrag();return}
 const point=e.touches[0]
 if(!start.dragging){
  const dx=Math.abs(point.clientX-start.x),dy=Math.abs(point.clientY-start.y)
  if(dy>dx){resetDrag();return}
  clearTimeout(holdTimer)
  start.dragging=true
 }
 e.preventDefault()
 move(point)
},{passive:false})
pic.addEventListener('touchend',e=>{if(start?.id==='touch')release(e.changedTouches[0])})
pic.addEventListener('touchcancel',resetDrag)
pic.oncontextmenu=e=>e.preventDefault()
draw()
for(const [id,path] of [['undo','M9 4 3 10l6 6M3 10h10a7 7 0 0 1 7 7v2'],['trash','M5 5l14 14M5 19 19 5'],['keep','M3 12l6 6L21 5']]){
 document.getElementById(id).innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
}
const feedback=$('#feedback'),message=$('#message'),reply=$('#reply')
const feedbackHint=$('#feedback-hint'),submit=feedback.querySelector('[type=submit]')
const fallback=$('#feedback-fallback'),copyStatus=$('#copy-status')
const sendLabel=submit.textContent
const preview=location.origin==='http://127.0.0.1:8787'
const endpoint=preview?'/feedback/sweepy':'https://nikapi.mihalych-connect.ru/feedback/sweepy'
let sending=false,requestID
feedback.oninput=()=>{
 if(sending)return
 requestID=undefined
 message.setCustomValidity('')
 reply.setCustomValidity('')
 submit.disabled=false
 submit.textContent=sendLabel
 feedbackHint.textContent=''
 fallback.hidden=true
 copyStatus.textContent=''
 $('#feedback-count').textContent=message.value.length+' / '+message.maxLength
}
feedback.onsubmit=async event=>{
 event.preventDefault()
 if(sending||submit.disabled)return
 if(!message.value.trim()){
  message.setCustomValidity(t('Введите сообщение.','Enter a message.'))
  message.reportValidity()
  return
 }
 if(!reply.value.includes('.',reply.value.lastIndexOf('@'))){
  reply.setCustomValidity(t('Проверьте адрес почты.','Check your email address.'))
  reply.reportValidity()
  return
 }
 sending=true
 submit.disabled=true
 reply.readOnly=message.readOnly=true
 submit.textContent=t('Отправляем…','Sending…')
 feedbackHint.textContent=''
 fallback.hidden=true
 copyStatus.textContent=''
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),20000)
 let delivered=false
 try{
  requestID??=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
  const response=await fetch(endpoint,{
   method:'POST',headers:{'Content-Type':'application/json'},
   credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
   signal:controller.signal,
   body:JSON.stringify({id:requestID,email:reply.value.trim(),message:message.value.trim(),
    language:ru?'ru':'en',website:$('#website').value})
  })
  if(response.status===429){
   feedbackHint.textContent=t('Слишком много попыток. Попробуйте позже или напишите на почту.','Too many attempts. Try again later or send an email.')
  }else if(response.status===400){
   feedbackHint.textContent=t('Проверьте адрес почты и текст сообщения.','Check your email address and message.')
  }else if(response.ok&&(await response.json()).ok===true){
   delivered=true
   feedbackHint.textContent=t('Спасибо! Сообщение доставлено в Telegram.','Thank you! Your message was delivered via Telegram.')
  }else{
   throw new Error()
  }
 }catch{
  feedbackHint.textContent=t('Не удалось подтвердить отправку. Попробуйте ещё раз или напишите на почту.','Delivery wasn’t confirmed. Try again or send an email.')
 }finally{
  clearTimeout(timer)
  sending=false
  reply.readOnly=message.readOnly=false
  submit.disabled=delivered
  submit.textContent=delivered?t('Отправлено ✓','Sent ✓'):sendLabel
  fallback.hidden=delivered
  feedbackHint.scrollIntoView({block:'nearest'})
 }
}
$('#copy-message').onclick=async()=>{
 const text=message.value
 try{
  await navigator.clipboard.writeText(text)
  if(!fallback.hidden&&message.value===text)copyStatus.textContent=t('Сообщение скопировано.','Message copied.')
 }catch{
  if(fallback.hidden||message.value!==text)return
  message.focus()
  message.select()
  copyStatus.textContent=t('Скопируйте текст из поля «Сообщение» вручную.','Copy the text from the Message field manually.')
 }
}
feedback.hidden=!(preview||location.origin==='https://sweepy.nik-kov.com')
