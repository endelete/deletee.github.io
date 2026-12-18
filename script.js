
'use strict';

/* =========================================
   ENKHRII PHOTO - WEB3FORMS
   ========================================= */

const WEB3FORMS_ACCESS_KEY = '357d7113-b8f9-4006-bfd2-6015110707ff';
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const WEBSITE_URL = 'https://enkhriiphoto.github.io/';

async function sendToStudio(fields) {
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    from_name: 'Enkhrii Photo Website',
    botcheck: '',
    ...fields
  };

  const response = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || 'Хүсэлт илгээхэд алдаа гарлаа.');
  }

  return data;
}

// Facebook fbclid цэвэрлэх
const cleanUrl = new URL(window.location.href);
if (cleanUrl.searchParams.has('fbclid')) {
  cleanUrl.searchParams.delete('fbclid');
  window.history.replaceState({}, document.title,
    cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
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

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.textContent = '☰';
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const year = document.getElementById('year');
if (year) year.textContent = '2026';

// Галерей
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

let filter = 'all';
let page = 0;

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
    b.type = 'button';
    b.className = 'photo-card';
    b.setAttribute('aria-label', p.title + ' томруулах');

    const img = document.createElement('img');
    img.src = p.src;
    img.alt = p.title;
    img.loading = 'lazy';

    const label = document.createElement('span');
    label.textContent = p.title;

    b.append(img, label);

    b.addEventListener('click', () => {
      const big = document.getElementById('largeImage');
      const title = document.getElementById('lightboxTitle');
      const lightbox = document.getElementById('lightbox');

      if (big && title && lightbox) {
        big.src = p.src;
        big.alt = p.title;
        title.textContent = p.title;
        lightbox.showModal();
      }
    });

    gallery.appendChild(b);
  });

  dots.replaceChildren();

  for (let i = 0; i < count; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot' + (page === i ? ' active' : '');
    b.setAttribute('aria-label', (i + 1) + '-р хуудас');
    b.addEventListener('click', () => {
      page = i;
      renderGallery();
    });
    dots.append(b);
  }

  const prev = document.getElementById('prev');
  const next = document.getElementById('next');

  if (prev) prev.disabled = count === 1;
  if (next) next.disabled = count === 1;
}

function chooseFilter(value) {
  filter = value;
  page = 0;

  document.querySelectorAll('[data-filter]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.filter === value));
  });

  renderGallery();
}

document.querySelectorAll('[data-filter]').forEach(b => {
  b.addEventListener('click', () => chooseFilter(b.dataset.filter));
});

document.querySelectorAll('[data-filter-link]').forEach(a => {
  a.addEventListener('click', () => chooseFilter(a.dataset.filterLink));
});

if (gallery && dots) {
  const prevButton = document.getElementById('prev');
  const nextButton = document.getElementById('next');
  const closeButton = document.getElementById('closeLightbox');

  if (prevButton) {
    prevButton.addEventListener('click', () => {
      page--;
      renderGallery();
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      page++;
      renderGallery();
    });
  }

  if (closeButton) {
    closeButton.addEventListener('click', () => {
      document.getElementById('lightbox')?.close();
    });
  }

  renderGallery();
}

let lastMobile = window.innerWidth <= 760;

window.addEventListener('resize', () => {
  const mobile = window.innerWidth <= 760;
  if (mobile !== lastMobile) {
    page = 0;
    lastMobile = mobile;
    renderGallery();
  }
});

// Цаг захиалга
const book = document.getElementById('bookingDialog');
const bookingForm = document.getElementById('bookingForm');
const dateInput = document.getElementById('bookingDate');

let step = 1;
let sendingBooking = false;

const today = () => {
  const n = new Date();
  return new Date(n.getTime() - n.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);
};

if (dateInput) dateInput.min = today();

function showStep(n) {
  step = n;

  for (let i = 1; i <= 4; i++) {
    document.getElementById('step' + i)?.classList.toggle('hidden', i !== step);
  }

  document.querySelectorAll('.step').forEach((element, index) => {
    element.classList.toggle('active', index === n - 1);
  });

  const back = document.getElementById('backBtn');
  const next = document.getElementById('nextBtn');
  const error = document.getElementById('bookingError');

  if (back) back.textContent = n === 1 ? 'Хаах' : 'Буцах';
  if (next) next.textContent = n === 4 ? 'Хүсэлт илгээх ↗' : 'Үргэлжлүүлэх →';
  if (error) error.textContent = '';
}

if (book && bookingForm) {
  document.querySelectorAll('[data-book]').forEach(b => {
    b.addEventListener('click', () => {
      if (sendingBooking) return;

      bookingForm.reset();
      if (dateInput) dateInput.min = today();

      showStep(1);
      book.showModal();

      if (navLinks && toggle) {
        navLinks.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    });
  });

  const closeButton = document.querySelector('[data-close-book]');

  if (closeButton) {
    closeButton.addEventListener('click', () => {
      if (!sendingBooking) book.close();
    });
  }

  const backButton = document.getElementById('backBtn');

  if (backButton) {
    backButton.addEventListener('click', () => {
      if (sendingBooking) return;
      step === 1 ? book.close() : showStep(step - 1);
    });
  }

  const nextButton = document.getElementById('nextBtn');

  if (nextButton) {
    nextButton.addEventListener('click', async () => {
      if (sendingBooking) return;

      const err = document.getElementById('bookingError');
      if (!err) return;
      err.textContent = '';

      const timeField = document.getElementById('bookingTime');

      if (step === 2 && (
        !dateInput?.value ||
        dateInput.value < today() ||
        !timeField?.value
      )) {
        err.textContent = 'Огноо болон цаг сонгоно уу.';
        return;
      }

      if (step === 3) {
        for (const id of ['clientName', 'clientPhone', 'clientEmail']) {
          const el = document.getElementById(id);

          if (!el || !el.checkValidity()) {
            el?.reportValidity();
            return;
          }
        }
      }

      if (step === 4) {
        const d = new FormData(bookingForm);

        sendingBooking = true;
        nextButton.disabled = true;
        nextButton.textContent = 'Илгээж байна...';

        try {
          await sendToStudio({
            subject: 'Enkhrii Photo - Цаг захиалах хүсэлт',
            email: d.get('email') || d.get('clientEmail'),
            'Үйлчилгээ': d.get('service'),
            'Огноо': d.get('date'),
            'Цаг': d.get('time'),
            'Нэр': d.get('clientName'),
            'Утас': d.get('phone') || d.get('clientPhone'),
            'Имэйл': d.get('email') || d.get('clientEmail'),
            'Тайлбар': d.get('note') || '-',
            'Сайт': WEBSITE_URL
          });

          bookingForm.reset();
          book.close();

          window.alert('Таны цаг захиалах хүсэлтийг амжилттай илгээлээ. Студиас баталгаажуулж холбогдоно.');

        } catch (e) {
          err.textContent = e.message || 'Сүлжээний алдаа. Дахин оролдоно уу.';

        } finally {
          sendingBooking = false;
          nextButton.disabled = false;
          nextButton.textContent = 'Хүсэлт илгээх ↗';
        }

        return;
      }

      if (step === 3) {
        const d = new FormData(bookingForm);
        const summary = document.getElementById('summary');

        if (summary) {
          summary.replaceChildren();

          [
            ['Үйлчилгээ', d.get('service')],
            ['Огноо', d.get('date')],
            ['Цаг', d.get('time')],
            ['Нэр', d.get('clientName')],
            ['Утас', d.get('phone') || d.get('clientPhone')],
            ['Имэйл', d.get('email') || d.get('clientEmail')]
          ].forEach(([k, v]) => {
            const p = document.createElement('p');
            const b = document.createElement('strong');
            b.textContent = k + ': ';
            p.append(b, document.createTextNode(v || ''));
            summary.append(p);
          });
        }
      }

      showStep(step + 1);
    });
  }
}

// Холбоо барих форм
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    if (!contactForm.reportValidity()) return;

    const d = new FormData(contactForm);
    const feedback = document.getElementById('contactFeedback');
    const btn = contactForm.querySelector('button[type="submit"]');

    if (!btn || !feedback) return;

    btn.disabled = true;
    feedback.textContent = 'Илгээж байна...';

    try {
      await sendToStudio({
        subject: 'Enkhrii Photo - Сайтаас ирсэн зурвас',
        email: d.get('email') || d.get('clientEmail'),
        'Нэр': d.get('name'),
        'Имэйл': d.get('email') || d.get('clientEmail'),
        'Зурвас': d.get('message'),
        'Сайт': WEBSITE_URL
      });

      feedback.textContent = 'Таны зурвасыг амжилттай илгээлээ!';
      feedback.className = 'success';
      contactForm.reset();

    } catch (error) {
      feedback.textContent = error.message || 'Илгээхэд алдаа гарлаа.';
      feedback.className = 'error';

    } finally {
      btn.disabled = false;
    }
  });
}
