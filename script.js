'use strict';

/* ENKHRII PHOTO: FormSubmit AJAX. Хэрэглэгчийн имэйл апп нээгдэхгүй. */
const CONTACT_EMAIL = 'enkhriiphoto@gmail.com';
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

// Facebook-ийн fbclid хаягийн мөр дээр харагдахыг арилгана.
const cleanUrl = new URL(window.location.href);
if (cleanUrl.searchParams.has('fbclid')) {
  cleanUrl.searchParams.delete('fbclid');
  window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
}

// Хүсэлтийг гаднын FormSubmit үйлчилгээгээр дамжуулж шууд илгээнэ.
async function sendToStudio(fields) {
  const response = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
    body: JSON.stringify(fields)
  });
  const data = await response.json();
  // FormSubmit-ийн зарим хариунд success нь 'true'/'false' string байдаг.
  if (!response.ok || (data.success !== true && data.success !== 'true')) {
    throw new Error(data.message || 'Хүсэлт илгээхэд алдаа гарлаа.');
  }
  return data;
}

// Гар утасны цэс
const navLinks = document.getElementById('navLinks');
const toggle = document.getElementById('menuToggle');
if (navLinks && toggle) {
  toggle.addEventListener('click', () => {
    const opened = navLinks.classList.toggle('open');
    toggle.textContent = opened ? '×' : '☰';
    toggle.setAttribute('aria-expanded', String(opened));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    toggle.textContent = '☰';
    toggle.setAttribute('aria-expanded','false');
  }));
}
const year = document.getElementById('year');
if (year) year.textContent = '2026';

// Зургийн галерей
const photos = [
  {src:'images/couple.png', type:'maternity', title:'Maternity Couple'},
  {src:'images/newborn.png', type:'newborn', title:'Newborn Portrait'},
  {src:'images/maternity.png', type:'maternity', title:'Maternity Fine Art'},
  {src:'images/family.png', type:'family', title:'Family Portrait'},
  {src:'images/hero.png', type:'maternity', title:'Maternity Studio'},
  {src:'images/newborn.png', type:'newborn', title:'Soft Newborn'},
  {src:'images/family.png', type:'family', title:'New Family'},
  {src:'images/couple.png', type:'maternity', title:'Expecting Parents'}
];
let filter = 'all', page = 0;
const gallery = document.getElementById('gallery');
const dots = document.getElementById('dots');
function renderGallery() {
  if (!gallery || !dots) return;
  const list = photos.filter(p => filter === 'all' || p.type === filter);
  const perPage = window.innerWidth <= 760 ? 2 : 4;
  const count = Math.max(1, Math.ceil(list.length / perPage));
  page = (page + count) % count;
  gallery.replaceChildren();
  list.slice(page * perPage, (page + 1) * perPage).forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'photo-card';
    b.setAttribute('aria-label', p.title + ' томруулах');
    const img = document.createElement('img');
    img.src = p.src; img.alt = p.title; img.loading = 'lazy';
    const label = document.createElement('span'); label.textContent = p.title;
    b.append(img, label);
    b.addEventListener('click', () => {
      const big = document.getElementById('largeImage');
      big.src = p.src; big.alt = p.title;
      document.getElementById('lightboxTitle').textContent = p.title;
      document.getElementById('lightbox').showModal();
    });
    gallery.appendChild(b);
  });
  dots.replaceChildren();
  for (let i=0; i<count; i++) {
    const b=document.createElement('button');
    b.type='button';b.className='dot'+(page===i?' active':'');
    b.setAttribute('aria-label',(i+1)+'-р хуудас');
    b.addEventListener('click',()=>{page=i;renderGallery();});
    dots.append(b);
  }
  const prev=document.getElementById('prev'),next=document.getElementById('next');
  if(prev) prev.disabled=count===1;
  if(next) next.disabled=count===1;
}
function chooseFilter(value) {
  filter=value;page=0;
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.filter===value)));
  renderGallery();
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>chooseFilter(b.dataset.filter)));
document.querySelectorAll('[data-filter-link]').forEach(a=>a.addEventListener('click',()=>chooseFilter(a.dataset.filterLink)));
if (gallery && dots) {
  document.getElementById('prev').addEventListener('click',()=>{page--;renderGallery();});
  document.getElementById('next').addEventListener('click',()=>{page++;renderGallery();});
  document.getElementById('closeLightbox').addEventListener('click',()=>document.getElementById('lightbox').close());
  renderGallery();
}
let lastMobile=window.innerWidth<=760;
window.addEventListener('resize',()=>{
  const mobile=window.innerWidth<=760;
  if(mobile!==lastMobile){page=0;lastMobile=mobile;renderGallery();}
});

// Цаг захиалгын 4 алхам
const book=document.getElementById('bookingDialog');
const bookingForm=document.getElementById('bookingForm');
const dateInput=document.getElementById('bookingDate');
let step=1, sendingBooking=false;
const today=()=>{const n=new Date();return new Date(n.getTime()-n.getTimezoneOffset()*60000).toISOString().slice(0,10);};
if(dateInput) dateInput.min=today();
function showStep(n) {
  step=n;
  for(let i=1;i<=4;i++) document.getElementById('step'+i).classList.toggle('hidden',i!==step);
  document.querySelectorAll('.step').forEach((s,i)=>s.classList.toggle('active',i===n-1));
  document.getElementById('backBtn').textContent=n===1?'Хаах':'Буцах';
  document.getElementById('nextBtn').textContent=n===4?'Хүсэлт илгээх ↗':'Үргэлжлүүлэх →';
  document.getElementById('bookingError').textContent='';
}
if (book && bookingForm) {
  document.querySelectorAll('[data-book]').forEach(b=>b.addEventListener('click',()=>{
    if(sendingBooking) return;
    bookingForm.reset();
    if(dateInput) dateInput.min=today();
    showStep(1);book.showModal();
    if(navLinks&&toggle){navLinks.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';}
  }));
  const closeButton=document.querySelector('[data-close-book]');
  if(closeButton) closeButton.addEventListener('click',()=>{if(!sendingBooking)book.close();});
  document.getElementById('backBtn').addEventListener('click',()=>{
    if(sendingBooking) return;
    step===1?book.close():showStep(step-1);
  });
  document.getElementById('nextBtn').addEventListener('click',async()=>{
    if(sendingBooking)return;
    const err=document.getElementById('bookingError');err.textContent='';
    if(step===2&&(!dateInput.value||dateInput.value<today()||!document.getElementById('bookingTime').value)){
      err.textContent='Огноо болон цаг сонгоно уу.';return;
    }
    if(step===3){
      for(const id of ['clientName','clientPhone','clientEmail']){
        const el=document.getElementById(id);
        if(!el.checkValidity()){el.reportValidity();return;}
      }
    }
    if(step===4){
      const d=new FormData(bookingForm);
      const btn=document.getElementById('nextBtn');
      sendingBooking=true;btn.disabled=true;btn.textContent='Илгээж байна...';
      try {
        await sendToStudio({
          _subject:'Enkhrii Photo - Цаг захиалах хүсэлт',
          _replyto:d.get('email'),
          'Үйлчилгээ':d.get('service'),
          'Огноо':d.get('date'),
          'Цаг':d.get('time'),
          'Нэр':d.get('clientName'),
          'Утас':d.get('phone'),
          'Имэйл':d.get('email'),
          'Тайлбар':d.get('note')||'-',
          'Сайт':'https://enkhriiphoto.github.io/'
        });
        bookingForm.reset();book.close();
        window.alert('Таны цаг захиалах хүсэлтийг амжилттай илгээлээ. Студиас баталгаажуулж холбогдоно.');
      } catch(e) {
        err.textContent=e.message||'Сүлжээний алдаа. Дахин оролдоно уу.';
      } finally {
        sendingBooking=false;btn.disabled=false;btn.textContent='Хүсэлт илгээх ↗';
      }
      return;
    }
    if(step===3){
      const d=new FormData(bookingForm), summary=document.getElementById('summary');
      summary.replaceChildren();
      [['Үйлчилгээ',d.get('service')],['Огноо',d.get('date')],['Цаг',d.get('time')],['Нэр',d.get('clientName')],['Утас',d.get('phone')],['Имэйл',d.get('email')]].forEach(([k,v])=>{
        const p=document.createElement('p'),b=document.createElement('strong');
        b.textContent=k+': ';p.append(b,document.createTextNode(v||''));summary.append(p);
      });
    }
    showStep(step+1);
  });
}

// Холбоо барих: имэйл апп нээхгүйгээр шууд илгээх
const contactForm=document.getElementById('contactForm');
if(contactForm)contactForm.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!contactForm.reportValidity())return;
  const d=new FormData(contactForm), feedback=document.getElementById('contactFeedback');
  const btn=contactForm.querySelector('button[type="submit"]');
  btn.disabled=true;feedback.textContent='Илгээж байна...';
  try {
    await sendToStudio({
      _subject:'Enkhrii Photo - Сайтаас ирсэн зурвас',
      _replyto:d.get('email'),
      'Нэр':d.get('name'),
      'Имэйл':d.get('email'),
      'Зурвас':d.get('message'),
      'Сайт':'https://enkhriiphoto.github.io/'
    });
    feedback.textContent='Таны зурвасыг амжилттай илгээлээ!';
    feedback.className='success';contactForm.reset();
  } catch(error) {
    feedback.textContent=error.message||'Илгээхэд алдаа гарлаа.';
    feedback.className='error';
  } finally {btn.disabled=false;}
});

