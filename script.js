
'use strict';

/* =====================================================
   JARGAL PHOTOGRAPHER
   MAIN JAVASCRIPT
   ===================================================== */


/* =====================================================
   1. GENERAL SETTINGS
   ===================================================== */

// Холбоо барих имэйл
const CONTACT_EMAIL = 'enkhriiphoto@gmail.com';

// HTML элементүүд
const navLinks = document.getElementById('navLinks');
const toggle = document.getElementById('menuToggle');


/* =====================================================
   2. MOBILE NAVIGATION
   ===================================================== */

toggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');

    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '×' : '☰';
});

// Цэсний холбоос дарахад цэс хаагдана
navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
    });
});


/* =====================================================
   3. FOOTER YEAR
   ===================================================== */

document.getElementById('year').textContent =
    new Date().getFullYear();


/* =====================================================
   4. PORTFOLIO PHOTOS
   ===================================================== */

// Зураг нэмэхдээ энд шинэ мөр нэмнэ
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


/* =====================================================
   5. GALLERY SETTINGS
   ===================================================== */

let filter = 'all';
let page = 0;

const gallery = document.getElementById('gallery');
const dots = document.getElementById('dots');


/* =====================================================
   6. RENDER GALLERY
   ===================================================== */

function renderGallery() {

    // Сонгосон ангиллаар зураг шүүх
    const list = photos.filter(photo =>
        filter === 'all' || photo.type === filter
    );

    // Гар утас болон компьютерийн зурагны тоо
    const perPage = window.innerWidth <= 760 ? 2 : 4;

    const pages = Math.max(
        1,
        Math.ceil(list.length / perPage)
    );

    page = (page + pages) % pages;

    // Өмнөх зургуудыг цэвэрлэх
    gallery.replaceChildren();

    // Зураг харуулах
    list.slice(
        page * perPage,
        (page + 1) * perPage
    ).forEach(photo => {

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

        // Зураг дарахад томруулна
        button.addEventListener('click', () => {

            document.getElementById('largeImage').src =
                photo.src;

            document.getElementById('largeImage').alt =
                photo.title;

            document.getElementById('lightboxTitle').textContent =
                photo.title;

            document.getElementById('lightbox').showModal();

        });

        gallery.appendChild(button);

    });


    /* GALLERY DOTS */

    dots.replaceChildren();

    for (let i = 0; i < pages; i++) {

        const button = document.createElement('button');

        button.className =
            'dot' + (i === page ? ' active' : '');

        button.type = 'button';

        button.setAttribute(
            'aria-label',
            (i + 1) + '-р хуудас'
        );

        button.addEventListener('click', () => {

            page = i;
            renderGallery();

        });

        dots.appendChild(button);

    }


    /* PREVIOUS / NEXT BUTTONS */

    document.getElementById('prev').disabled =
        pages === 1;

    document.getElementById('next').disabled =
        pages === 1;

}


/* =====================================================
   7. GALLERY FILTERS
   ===================================================== */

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


// Ангиллын товч
document.querySelectorAll('[data-filter]').forEach(button => {

    button.addEventListener('click', () => {
        chooseFilter(button.dataset.filter);
    });

});


// Үйлчилгээний хэсгийн ангиллын холбоос
document.querySelectorAll('[data-filter-link]').forEach(link => {

    link.addEventListener('click', () => {
        chooseFilter(link.dataset.filterLink);
    });

});


/* =====================================================
   8. GALLERY PAGINATION
   ===================================================== */

// Өмнөх хуудас
document.getElementById('prev').addEventListener('click', () => {

    page--;
    renderGallery();

});


// Дараагийн хуудас
document.getElementById('next').addEventListener('click', () => {

    page++;
    renderGallery();

});


// Дэлгэцийн хэмжээ өөрчлөгдөхөд дахин тохируулах
let lastN = window.innerWidth <= 760;

window.addEventListener('resize', () => {

    const isMobile = window.innerWidth <= 760;

    if (isMobile !== lastN) {

        page = 0;
        lastN = isMobile;

        renderGallery();

    }

});


/* =====================================================
   9. IMAGE LIGHTBOX
   ===================================================== */

document.getElementById('closeLightbox').addEventListener(
    'click',
    () => {
        document.getElementById('lightbox').close();
    }
);


// Галерейг эхлүүлэх
renderGallery();


/* =====================================================
   10. BOOKING SYSTEM
   4 STEP BOOKING FORM
   ===================================================== */

const book = document.getElementById('bookingDialog');
const form = document.getElementById('bookingForm');

let step = 1;

const dateInput = document.getElementById('bookingDate');


// Өнөөдрөөс өмнөх огноог сонгох боломжгүй болгох
const now = new Date();

const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

dateInput.min = localDate;


/* =====================================================
   11. BOOKING STEP CONTROL
   ===================================================== */

function showStep(n) {

    step = n;

    // Алхам харуулах
    for (let i = 1; i <= 4; i++) {

        document.getElementById('step' + i)
            .classList.toggle('hidden', i !== n);

    }

    // Алхамны тэмдэглэгээ
    document.querySelectorAll('.step').forEach((item, i) => {

        item.classList.toggle('active', i === n - 1);

    });

    // Буцах товч
    document.getElementById('backBtn').textContent =
        n === 1 ? 'Хаах' : 'Буцах';

    // Үргэлжлүүлэх товч
    document.getElementById('nextBtn').textContent =
        n === 4
            ? 'Хүсэлт илгээх ↗'
            : 'Үргэлжлүүлэх →';

    // Алдааны мэдэгдэл цэвэрлэх
    document.getElementById('bookingError').textContent = '';

}


/* =====================================================
   12. OPEN BOOKING DIALOG
   ===================================================== */

document.querySelectorAll('[data-book]').forEach(button => {

    button.addEventListener('click', () => {

        showStep(1);

        book.showModal();

        navLinks.classList.remove('open');

        toggle.setAttribute('aria-expanded', 'false');

        toggle.textContent = '☰';

    });

});


/* =====================================================
   13. CLOSE BOOKING DIALOG
   ===================================================== */

document.querySelector('[data-close-book]').addEventListener(
    'click',
    () => {
        book.close();
    }
);


// Буцах товч
document.getElementById('backBtn').addEventListener('click', () => {

    if (step === 1) {

        book.close();

    } else {

        showStep(step - 1);

    }

});


/* =====================================================
   14. BOOKING NEXT BUTTON
   ===================================================== */

document.getElementById('nextBtn').addEventListener('click', () => {

    const err = document.getElementById('bookingError');

    err.textContent = '';


    // STEP 2: Огноо болон цаг шалгах
    if (step === 2) {

        if (
            !dateInput.value ||
            dateInput.value < localDate ||
            !document.getElementById('bookingTime').value
        ) {

            err.textContent =
                'Ирээдүйн огноо болон цаг сонгоно уу.';

            return;

        }

    }


    // STEP 3: Хэрэглэгчийн мэдээлэл шалгах
    if (step === 3) {

        for (const id of [
            'clientName',
            'clientPhone',
            'clientEmail'
        ]) {

            const field = document.getElementById(id);

            if (!field.checkValidity()) {

                field.reportValidity();
                return;

            }

        }

    }


    // STEP 4: Имэйл илгээх
    if (step === 4) {

        if (CONTACT_EMAIL === 'YOUR_EMAIL@example.com') {

            err.textContent =
                'Эзэмшигч: эхлээд JS дотор CONTACT_EMAIL хаягаа солино уу.';

            return;

        }

        const data = new FormData(form);

        const subject = 'Студийн цаг захиалах хүсэлт';

        const body = `
Үйлчилгээ: ${data.get('service')}
Огноо: ${data.get('date')}
Цаг: ${data.get('time')}
Нэр: ${data.get('clientName')}
Утас: ${data.get('phone')}
Имэйл: ${data.get('email')}
Тайлбар: ${data.get('note') || '-'}
        `.trim();

        window.location.href =
            `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        book.close();

        return;

    }


    // STEP 3: Захиалгын мэдээллийг нэгтгэх
    if (step === 3) {

        const data = new FormData(form);

        const rows = [
            ['Үйлчилгээ', data.get('service')],
            ['Огноо', data.get('date')],
            ['Цаг', data.get('time')],
            ['Нэр', data.get('clientName')],
            ['Утас', data.get('phone')],
            ['Имэйл', data.get('email')]
        ];

        const target = document.getElementById('summary');

        target.replaceChildren();

        rows.forEach(([key, value]) => {

            const p = document.createElement('p');

            const strong = document.createElement('strong');

            strong.textContent = key + ': ';

            p.append(
                strong,
                document.createTextNode(value || '')
            );

            target.appendChild(p);

        });

    }


    // Дараагийн алхам
    showStep(step + 1);

});


/* =====================================================
   15. CONTACT FORM
   ===================================================== */

document.getElementById('contactForm').addEventListener(
    'submit',
    event => {

        event.preventDefault();

        const feedback =
            document.getElementById('contactFeedback');


        // Имэйл шалгах
        if (CONTACT_EMAIL === 'enkhriiphoto@gmail.com') {

            feedback.textContent =
                'Эхлээд CONTACT_EMAIL тохиргоог өөрийн имэйлээр солино уу.';

            return;

        }


        const data = new FormData(event.target);


        // Имэйл бэлдэх
        const subject = 'Сайтаас ирсэн зурвас';

        const body =
            'Нэр: ' + data.get('name') +
            '\nИмэйл: ' + data.get('email') +
            '\n\n' + data.get('message');


        // Имэйл апп нээх
        window.location.href =
            `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;


        feedback.textContent =
            'Имэйлийн апп руу хүсэлт шилжүүллээ.';

    }

);


/* =====================================================
   16. CLEAN FACEBOOK URL
   Remove fbclid parameter
   ===================================================== */

(function () {

    const url = new URL(window.location.href);

    // Facebook-ийн fbclid байгаа эсэхийг шалгах
    if (url.searchParams.has('fbclid')) {

        // Зөвхөн fbclid устгах
        url.searchParams.delete('fbclid');

        // Хуудас дахин ачаалахгүйгээр URL шинэчлэх
        window.history.replaceState(
            {},
            document.title,
            url.pathname + url.search + url.hash
        );

    }

})();
