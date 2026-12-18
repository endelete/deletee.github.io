'use strict';

// Enkhrii Photo: захиалга болон холбоо барих имэйл хүлээн авах хаяг.
const CONTACT_EMAIL = 'enkhriiphoto@gmail.com';

// 1. Гар утасны цэс
const navLinks = document.getElementById('navLinks');
const toggle = document.getElementById('menuToggle');
if (navLinks && toggle) {
  toggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '×' : '☰';
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰';
  }));
}
// Footer-ийг хэрэглэгч 2026 Enkhrii Photo болгосон тул #year байхгүй байж болно.
const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = '2026';

// 2. Портфолио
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
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  page = (page + pages) % pages;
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
      document.getElementById('largeImage').src = p.src;
      document.getElementById('largeImage').alt = p.title;
      document.getElementById('lightboxTitle').textContent = p.title;
      document.getElementById('lightbox').showModal();
    });
    gallery.appendChild(b);
  });
  dots.replaceChildren();
  for (let i = 0; i < pages; i++) {
    const b = document.createElement('button');
    b.className = 'dot' + (i === page ? ' active' : '');
    b.type = 'button';
    b.setAttribute('aria-label', (i + 1) + '-р хуудас');
    b.addEventListener('click', () => { page = i; renderGallery(); });
    dots.appendChild(b);
  }
  document.getElementById('prev').disabled = pages === 1;
  document.getElementById('next').disabled = pages === 1;
}
function chooseFilter(value) {
  filter = value; page = 0;
  document.querySelectorAll('[data-filter]').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.filter === value)));
  renderGallery();
}
document.querySelectorAll('[data-filter]').forEach(b =>
  b.addEventListener('click', () => chooseFilter(b.dataset.filter)));
document.querySelectorAll('[data-filter-link]').forEach(a =>
  a.addEventListener('click', () => chooseFilter(a.dataset.filterLink)));
if (gallery && dots) {
  document.getElementById('prev').addEventListener('click', () => { page--; renderGallery(); });
  document.getElementById('next').addEventListener('click', () => { page++; renderGallery(); });
  document.getElementById('closeLightbox').addEventListener('click', () =>
    document.getElementById('lightbox').close());
  renderGallery();
}
let lastN = window.innerWidth <= 760;
window.addEventListener('resize', () => {
  const n = window.innerWidth <= 760;
  if (n !== lastN) { page = 0; lastN = n; renderGallery(); }
});

// 3. Цаг захиалгын 4 алхам. Серверт хадгалахгүй, хэрэглэгчийн имэйл апп нээнэ.
const book = document.getElementById('bookingDialog');
const form = document.getElementById('bookingForm');
let step = 1;
const dateInput = document.getElementById('bookingDate');
const now = new Date();
const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
if (dateInput) dateInput.min = localDate;
function showStep(n) {
  step = n;
  for (let i = 1; i <= 4; i++)
    document.getElementById('step' + i).classList.toggle('hidden', i !== n);
  document.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('active', i === n - 1));
  document.getElementById('backBtn').textContent = n === 1 ? 'Хаах' : 'Буцах';
  document.getElementById('nextBtn').textContent = n === 4 ? 'Хүсэлт илгээх ↗' : 'Үргэлжлүүлэх →';
  document.getElementById('bookingError').textContent = '';
}
if (book && form) {
  document.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', () => {
    showStep(1); book.showModal();
    if (navLinks && toggle) {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = '☰';
    }
  }));
  const closeBook = document.querySelector('[data-close-book]');
  if (closeBook) closeBook.addEventListener('click', () => book.close());
  document.getElementById('backBtn').addEventListener('click', () =>
    step === 1 ? book.close() : showStep(step - 1));
  document.getElementById('nextBtn').addEventListener('click', () => {
    const err = document.getElementById('bookingError'); err.textContent = '';
    if (step === 2 && (!dateInput.value || dateInput.value < localDate || !document.getElementById('bookingTime').value)) {
      err.textContent = 'Өнөөдөр эсвэл ирээдүйн огноо болон цаг сонгоно уу.'; return;
    }
    if (step === 3) {
      for (const id of ['clientName', 'clientPhone', 'clientEmail']) {
        const field = document.getElementById(id);
        if (!field.checkValidity()) { field.reportValidity(); return; }
      }
    }
    if (step === 4) {
      const data = new FormData(form);
      const subject = 'Студийн цаг захиалах хүсэлт';
      const body = `Үйлчилгээ: ${data.get('service')}\nОгноо: ${data.get('date')}\nЦаг: ${data.get('time')}\nНэр: ${data.get('clientName')}\nУтас: ${data.get('phone')}\nИмэйл: ${data.get('email')}\nТайлбар: ${data.get('note') || '-'}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      book.close(); return;
    }
    if (step === 3) {
      const d = new FormData(form);
      const rows = [['Үйлчилгээ', d.get('service')], ['Огноо', d.get('date')],
        ['Цаг', d.get('time')], ['Нэр', d.get('clientName')],
        ['Утас', d.get('phone')], ['Имэйл', d.get('email')]];
      const target = document.getElementById('summary'); target.replaceChildren();
      rows.forEach(([k, v]) => {
        const p = document.createElement('p'); const strong = document.createElement('strong');
        strong.textContent = k + ': ';
        p.append(strong, document.createTextNode(v || '')); target.appendChild(p);
      });
    }
    showStep(step + 1);
  });
}

// 4. Холбоо барих маягт
const contactForm = document.getElementById('contactForm');
if (contactForm) contactForm.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Сайтаас ирсэн зурвас')}&body=${encodeURIComponent('Нэр: ' + d.get('name') + '\nИмэйл: ' + d.get('email') + '\n\n' + d.get('message'))}`;
  const feedback = document.getElementById('contactFeedback');
  if (feedback) feedback.textContent = 'Имэйлийн апп руу хүсэлт шилжүүллээ.';
});
