
'use strict';

/* =========================================
   ENKHRII PHOTO
   WEB3FORMS CONFIGURATION
   ========================================= */

// ЭНД ӨӨРИЙН WEB3FORMS ACCESS KEY-Г ОРУУЛНА.
const WEB3FORMS_ACCESS_KEY = 'YOUR_ACCESS_KEY_HERE';

const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

const WEBSITE_URL = 'https://enkhriiphoto.github.io/';


/* =========================================
   FACEBOOK URL ЦЭВЭРЛЭХ
   ========================================= */

const cleanUrl = new URL(window.location.href);

if (cleanUrl.searchParams.has('fbclid')) {
  cleanUrl.searchParams.delete('fbclid');

  window.history.replaceState(
    {},
    document.title,
    cleanUrl.pathname + cleanUrl.search + cleanUrl.hash
  );
}


/* =========================================
   WEB3FORMS - ИМЭЙЛ ИЛГЭЭХ
   ========================================= */

async function sendToStudio(fields) {

  if (
    !WEB3FORMS_ACCESS_KEY ||
    WEB3FORMS_ACCESS_KEY === 'YOUR_ACCESS_KEY_HERE'
  ) {
    throw new Error('Web3Forms Access Key оруулна уу.');
  }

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

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error('Серверээс хариу авахад алдаа гарлаа.');
  }

  if (!response.ok || data.success !== true) {
    throw new Error(
      data.message ||
      data.body?.message ||
      'Хүсэлт илгээхэд алдаа гарлаа.'
    );
  }

  return data;
}


/* =========================================
   ГАР УТАСНЫ ЦЭС
   ========================================= */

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


/* =========================================
   FOOTER ОН
   ========================================= */

const year = document.getElementById('year');

if (year) {
  year.textContent = new Date().getFullYear();
}


/* =========================================
   ЗУРГИЙН ГАЛЕРЕЙ
   ========================================= */

const photos = [

  {
    src: 'images/couple.png',
    type: 'maternity',
    title: 'Maternity Couple'
  },

  {
    src: 'images/newborn.png',
    type: 'newborn',
    title: 'Newborn Portrait'
  },

  {
    src: 'images/maternity.png',
    type: 'maternity',
    title: 'Maternity Fine Art'
  },

  {
    src: 'images/family.png',
    type: 'family',
    title: 'Family Portrait'
  },

  {
    src: 'images/hero.png',
    type: 'maternity',
    title: 'Maternity Studio'
  },

  {
    src: 'images/newborn.png',
    type: 'newborn',
    title: 'Soft Newborn'
  },

  {
    src: 'images/family.png',
    type: 'family',
    title: 'New Family'
  },

  {
    src: 'images/couple.png',
    type: 'maternity',
    title: 'Expecting Parents'
  }

];

let filter = 'all';
let page = 0;

const gallery = document.getElementById('gallery');
const dots = document.getElementById('dots');


/* Галерей харуулах */

function renderGallery() {

  if (!gallery || !dots) return;

  const list = photos.filter(photo =>
    filter === 'all' || photo.type === filter
  );

  const perPage = window.innerWidth <= 760 ? 2 : 4;

  const count = Math.max(
    1,
    Math.ceil(list.length / perPage)
  );

  page = (page + count) % count;

  gallery.replaceChildren();

  list
    .slice(page * perPage, (page + 1) * perPage)
    .forEach(photo => {

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'photo-card';

      button.setAttribute(
        'aria-label',
        photo.title + ' томруулах'
      );

      const img = document.createElement('img');

      img.src = photo.src;
      img.alt = photo.title;
      img.loading = 'lazy';

      const label = document.createElement('span');

      label.textContent = photo.title;

      button.append(img, label);

      button.addEventListener('click', () => {

        const big = document.getElementById('largeImage');
        const title = document.getElementById('lightboxTitle');
        const lightbox = document.getElementById('lightbox');

        if (!big || !title || !lightbox) return;

        big.src = photo.src;
        big.alt = photo.title;

        title.textContent = photo.title;

        lightbox.showModal();

      });

      gallery.appendChild(button);

    });


  /* Хуудасны цэгүүд */

  dots.replaceChildren();

  for (let i = 0; i < count; i++) {

    const button = document.createElement('button');

    button.type = 'button';

    button.className =
      'dot' + (page === i ? ' active' : '');

    button.setAttribute(
      'aria-label',
      (i + 1) + '-р хуудас'
    );

    button.addEventListener('click', () => {

      page = i;

      renderGallery();

    });

    dots.append(button);

  }

  const prev = document.getElementById('prev');
  const next = document.getElementById('next');

  if (prev) prev.disabled = count === 1;
  if (next) next.disabled = count === 1;

}


/* Галерейн шүүлтүүр */

function chooseFilter(value) {

  filter = value;
  page = 0;

  document.querySelectorAll('[data-filter]').forEach(button => {

    button.setAttribute(
      'aria-pressed',
      String(button.dataset.filter === value)
    );

  });

  renderGallery();

}


/* Шүүлтүүрийн товч */

document.querySelectorAll('[data-filter]').forEach(button => {

  button.addEventListener('click', () => {

    chooseFilter(button.dataset.filter);

  });

});


/* Шүүлтүүрийн холбоос */

document.querySelectorAll('[data-filter-link]').forEach(link => {

  link.addEventListener('click', () => {

    chooseFilter(link.dataset.filterLink);

  });

});


/* Галерейн удирдлага */

if (gallery && dots) {

  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const closeLightbox = document.getElementById('closeLightbox');

  if (prev) {

    prev.addEventListener('click', () => {

      page--;

      renderGallery();

    });

  }

  if (next) {

    next.addEventListener('click', () => {

      page++;

      renderGallery();

    });

  }

  if (closeLightbox) {

    closeLightbox.addEventListener('click', () => {

      document.getElementById('lightbox')?.close();

    });

  }

  renderGallery();

}


/* Дэлгэцийн хэмжээ өөрчлөгдөх */

let lastMobile = window.innerWidth <= 760;

window.addEventListener('resize', () => {

  const mobile = window.innerWidth <= 760;

  if (mobile !== lastMobile) {

    page = 0;
    lastMobile = mobile;

    renderGallery();

  }

});


/* =========================================
   ЦАГ ЗАХИАЛГА - 4 АЛХАМ
   ========================================= */

const book = document.getElementById('bookingDialog');
const bookingForm = document.getElementById('bookingForm');
const dateInput = document.getElementById('bookingDate');

let step = 1;
let sendingBooking = false;


/* Өнөөдрийн огноо */

const today = () => {

  const now = new Date();

  return new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);

};

if (dateInput) {
  dateInput.min = today();
}


/* Алхам солих */

function showStep(n) {

  step = n;

  for (let i = 1; i <= 4; i++) {

    const panel = document.getElementById('step' + i);

    if (panel) {
      panel.classList.toggle('hidden', i !== step);
    }

  }

  document.querySelectorAll('.step').forEach((element, index) => {

    element.classList.toggle(
      'active',
      index === n - 1
    );

  });

  const backBtn = document.getElementById('backBtn');
  const nextBtn = document.getElementById('nextBtn');
  const error = document.getElementById('bookingError');

  if (backBtn) {

    backBtn.textContent = n === 1 ? 'Хаах' : 'Буцах';

  }

  if (nextBtn) {

    nextBtn.textContent =
      n === 4 ? 'Хүсэлт илгээх ↗' : 'Үргэлжлүүлэх →';

  }

  if (error) {
    error.textContent = '';
  }

}


/* Захиалгын цонх */

if (book && bookingForm) {

  /* Захиалга эхлүүлэх */

  document.querySelectorAll('[data-book]').forEach(button => {

    button.addEventListener('click', () => {

      if (sendingBooking) return;

      bookingForm.reset();

      if (dateInput) {
        dateInput.min = today();
      }

      showStep(1);

      book.showModal();

      if (navLinks && toggle) {

        navLinks.classList.remove('open');

        toggle.setAttribute('aria-expanded', 'false');

        toggle.textContent = '☰';

      }

    });

  });


  /* Захиалгын цонх хаах */

  const closeButton = document.querySelector('[data-close-book]');

  if (closeButton) {

    closeButton.addEventListener('click', () => {

      if (!sendingBooking) {
        book.close();
      }

    });

  }


  /* Буцах товч */

  const backBtn = document.getElementById('backBtn');

  if (backBtn) {

    backBtn.addEventListener('click', () => {

      if (sendingBooking) return;

      if (step === 1) {

        book.close();

      } else {

        showStep(step - 1);

      }

    });

  }


  /* Үргэлжлүүлэх / Илгээх */

  const nextBtn = document.getElementById('nextBtn');

  if (nextBtn) {

    nextBtn.addEventListener('click', async () => {

      if (sendingBooking) return;

      const error = document.getElementById('bookingError');

      if (error) {
        error.textContent = '';
      }


      /* 2-р алхам: Огноо, цаг шалгах */

      if (step === 2) {

        const timeInput = document.getElementById('bookingTime');

        if (
          !dateInput?.value ||
          dateInput.value < today() ||
          !timeInput?.value
        ) {

          if (error) {

            error.textContent = 'Огноо болон цаг сонгоно уу.';

          }

          return;

        }

      }


      /* 3-р алхам: Хэрэглэгчийн мэдээлэл шалгах */

      if (step === 3) {

        for (const id of [
          'clientName',
          'clientPhone',
          'clientEmail'
        ]) {

          const element = document.getElementById(id);

          if (element && !element.checkValidity()) {

            element.reportValidity();

            return;

          }

        }

      }


      /* 4-р алхам: Захиалга илгээх */

      if (step === 4) {

        const formData = new FormData(bookingForm);

        sendingBooking = true;

        nextBtn.disabled = true;

        nextBtn.textContent = 'Илгээж байна...';

        try {

          await sendToStudio({

            subject: 'Enkhrii Photo - Цаг захиалах хүсэлт',

            email: formData.get('email'),

            'Үйлчилгээ': formData.get('service'),

            'Огноо': formData.get('date'),

            'Цаг': formData.get('time'),

            'Нэр': formData.get('clientName'),

            'Утас': formData.get('phone'),

            'Имэйл': formData.get('email'),

            'Тайлбар': formData.get('note') || '-',

            'Сайт': WEBSITE_URL

          });

          bookingForm.reset();

          book.close();

          window.alert(
            'Таны цаг захиалах хүсэлтийг амжилттай илгээлээ. Студиас баталгаажуулж холбогдоно.'
          );

        } catch (e) {

          if (error) {

            error.textContent =
              e.message || 'Сүлжээний алдаа. Дахин оролдоно уу.';

          }

        } finally {

          sendingBooking = false;

          nextBtn.disabled = false;

          nextBtn.textContent = 'Хүсэлт илгээх ↗';

        }

        return;

      }


      /* 3-р алхам: Захиалгын мэдээллийг нэгтгэх */

      if (step === 3) {

        const formData = new FormData(bookingForm);

        const summary = document.getElementById('summary');

        if (summary) {

          summary.replaceChildren();

          const items = [

            ['Үйлчилгээ', formData.get('service')],

            ['Огноо', formData.get('date')],

            ['Цаг', formData.get('time')],

            ['Нэр', formData.get('clientName')],

            ['Утас', formData.get('phone')],

            ['Имэйл', formData.get('email')]

          ];

          items.forEach(([key, value]) => {

            const p = document.createElement('p');

            const strong = document.createElement('strong');

            strong.textContent = key + ': ';

            p.append(
              strong,
              document.createTextNode(value || '')
            );

            summary.append(p);

          });

        }

      }

      showStep(step + 1);

    });

  });

}


/* =========================================
   ХОЛБОО БАРИХ FORM
   ========================================= */

const contactForm = document.getElementById('contactForm');

if (contactForm) {

  contactForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);

    const feedback = document.getElementById('contactFeedback');

    const button = contactForm.querySelector(
      'button[type="submit"]'
    );

    if (!feedback || !button) return;

    button.disabled = true;

    feedback.textContent = 'Илгээж байна...';

    feedback.className = '';

    try {

      await sendToStudio({

        subject: 'Enkhrii Photo - Сайтаас ирсэн зурвас',

        email: formData.get('email'),

        'Нэр': formData.get('name'),

        'Имэйл': formData.get('email'),

        'Зурвас': formData.get('message'),

        'Сайт': WEBSITE_URL

      });

      feedback.textContent =
        'Таны зурвасыг амжилттай илгээлээ!';

      feedback.className = 'success';

      contactForm.reset();

    } catch (error) {

      feedback.textContent =
        error.message || 'Илгээхэд алдаа гарлаа.';

      feedback.className = 'error';

    } finally {

      button.disabled = false;

    }

  });

}
