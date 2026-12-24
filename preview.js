// Public Web3Forms form key for Alishka's verified inbox.
const formAccessKey = 'a7ce792e-7111-4a7f-bf3e-1ed7cbcf6e40'
const toggle=$('#toggle'), menu=$('#menu')
function openMenu(open){
  menu.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',open)
  toggle.textContent=open?'Close':'Menu'
}
toggle.onclick=()=>openMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==toggle)openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){openMenu(false);toggle.focus()}})
const motion=matchMedia('(prefers-reduced-motion:reduce)'), play=$('#play')
let playing=false
function autoplay(on){
  playing=on
  play.textContent=on?'Ⅱ':'▶'
  play.setAttribute('aria-label',on?'Pause slideshow':'Play slideshow')
}
autoplay(!motion.matches)
play.onclick=()=>autoplay(!playing)
motion.onchange=()=>autoplay(!motion.matches)
track.addEventListener('pointerdown',()=>autoplay(false))
track.addEventListener('focusin',()=>autoplay(false))
setInterval(()=>{
  const box=track.getBoundingClientRect()
  if(playing&&!document.hidden&&!modal.open&&!track.matches(':hover')&&box.top<innerHeight&&box.bottom>0)slide(1)
},4500)
if(!motion.matches){
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    observer.disconnect()
    const start=performance.now(), values=document.querySelectorAll('.metrics strong')
    const followers=parseFloat(values[0].textContent)
    function count(now){
      let t=1-Math.pow(1-Math.min(1,(now-start)/900),3)
      values[0].textContent=Number((followers*t).toFixed(1))+'K'
      values[1].textContent=Math.round(brands.length*t)
      if(t<1)requestAnimationFrame(count)
    }
    requestAnimationFrame(count)
  })
  observer.observe($('.metrics'))
}
const form=$('form'), result=$('#result'), statusLine=$('#result strong'), manual=$('#result textarea')
const delivery=$('#delivery'), send=form.querySelector('[value=email]')
const choice=form.elements.namedItem('package'), budget=form.elements.namedItem('budget')
let lastPrice=''
function setPlan(){
  const price=choice.selectedOptions[0].dataset.price
  if(!budget.value || budget.value===lastPrice)budget.value=price
  lastPrice=price
  choice.dispatchEvent(new Event('input',{bubbles:true}))
}
choice.onchange=setPlan
document.querySelectorAll('[data-plan]').forEach(link=>link.onclick=e=>{
  if(send.disabled){e.preventDefault();return}
  choice.value=link.dataset.plan
  setPlan()
  const details=form.elements.namedItem('details')
  const ask='Please share recent Instagram reach, average views and audience demographics.'
  if(link.hasAttribute('data-insights')&&!details.value)details.value=ask
  else if(!link.hasAttribute('data-insights')&&details.value===ask)details.value=''
  e.preventDefault()
  location.hash='contact'
  choice.focus({preventScroll:true})
  form.scrollIntoView({block:'start'})
})
if(!formAccessKey){
  send.textContent='Prepare proposal'
  form.querySelector('small').textContent='Direct email delivery is awaiting setup. Prepare a copy for aliishhflexin@gmail.com or send it via Instagram.'
}
form.oninput=e=>{
  delivery.textContent=''
  result.hidden=true
  e.target.setCustomValidity('')
}
form.onsubmit=async e=>{
  e.preventDefault()
  for(const field of form.querySelectorAll('[required]')){
    if(!field.value.trim()){
      field.setCustomValidity('Please enter a value.')
      field.reportValidity()
      return
    }
  }
  const data=new FormData(form), get=key=>data.get(key).trim()
  const subject='Collaboration enquiry from '+get('brand')
  const brief=['Hi Alishka!', '',subject,'Name: '+get('person'),'Email: '+get('email'),'Package: '+get('package'),'Budget: ₹'+get('budget'),'','Campaign details',get('details')].join('\r\n')
  result.hidden=true
  delivery.textContent=''
  if(e.submitter?.value!=='dm'){
    if(send.disabled || get('_honey'))return
    if(!formAccessKey){
      delivery.textContent='Email delivery is awaiting setup. Copy your proposal below and send it to aliishhflexin@gmail.com, or use Instagram.'
      manual.value=brief
      result.hidden=false
      return
    }
    const controls=[...form.querySelectorAll('input,textarea,button,select')]
    controls.forEach(el=>el.disabled=true)
    send.textContent='Sending…'
    delivery.textContent='Submitting your proposal…'
    const controller=new AbortController()
    const waiting=setTimeout(()=>{delivery.textContent='Still waiting for the email service. Please keep this page open.'},12000)
    const timer=setTimeout(()=>controller.abort(),45000)
    try{
      const response=await fetch('https://api.web3forms.com/submit',{
        method:'POST',signal:controller.signal,
        headers:{Accept:'application/json'},
        body:new URLSearchParams({
          access_key:formAccessKey,subject,
          name:get('person'),brand:get('brand'),email:get('email'),
          package:get('package'),budget:'₹'+get('budget'),message:get('details')
        })
      })
      const reply=await response.json()
      if(!response.ok || reply.success!==true)throw Error('Submission unconfirmed')
      delivery.textContent='Thank you! Your proposal has been submitted.'
      form.reset()
    }catch{
      delivery.textContent='We couldn’t confirm submission. Your details are still here. You can copy the proposal below or use Instagram.'
      statusLine.textContent='Copy your proposal below.'
      manual.value=brief
      result.hidden=false
    }finally{
      clearTimeout(waiting)
      clearTimeout(timer)
      controls.forEach(el=>el.disabled=false)
      send.textContent='Send proposal ↗'
    }
    return
  }
  result.hidden=false
  manual.value=brief
  try{
    const copy=navigator.clipboard.writeText(brief)
    window.open('https://ig.me/m/thealliishh','_blank','noopener,noreferrer')
    await copy
    statusLine.textContent='Proposal copied. Paste it into a DM to @thealliishh and press Send. If Instagram didn’t open, use the link below.'
  }catch{
    statusLine.textContent='Copy the selected proposal, then open Instagram below and paste it into a DM to @thealliishh.'
    manual.focus()
    manual.select()
  }
}

const reader=document.createElement('dialog')
reader.id='pdf-reader'
reader.setAttribute('aria-labelledby','pdf-title')
reader.innerHTML=`
  <div class="reader-bar">
    <h3 id="pdf-title"></h3>
    <a target="_blank" rel="noopener">Open PDF ↗</a>
    <button aria-label="Close preview" autofocus>×</button>
  </div>
  <div class="reader-pages" tabindex="0" role="region" aria-label="Document pages"></div>`
document.body.append(reader)
const pages=reader.querySelector('.reader-pages')
reader.querySelector('button').onclick=()=>reader.close()
reader.onclick=e=>{if(e.target===reader)reader.close()}
reader.onclose=()=>pages.replaceChildren()
document.querySelectorAll('a[href$=".pdf"]').forEach(link=>{
  link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return
    // Preserve the browser's native download. View-only links just show the preview.
    if(!link.hasAttribute('download'))e.preventDefault()
    const stem=link.getAttribute('href').slice(0,-4)
    const kit=stem==='Alishka-Media-Kit'
    const title=kit?'Media kit':'Rate card'
    const labels=kit?['Introduction','Instagram audience','Brand features','Partnerships']:['Packages','Individual services and add-ons']
    reader.querySelector('h3').textContent=title
    reader.querySelector('a').href=link.href
    pages.replaceChildren(...labels.map((label,i)=>{
      const img=new Image()
      img.alt=label+' · page '+(i+1)+' of '+labels.length
      img.src=stem+'-'+(i+1)+'.webp'
      img.onerror=()=>{img.replaceWith(document.createTextNode('Preview unavailable. Use Open PDF above.'))}
      return img
    }))
    reader.showModal()
    pages.scrollTop=0
  })
})
