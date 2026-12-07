/* =========================================================
   Gandz — интерактив страницы
   ========================================================= */

(function () {
  'use strict';

  var WHATSAPP_NUMBER = '79297874114';

  /* ---------- Год в подвале ---------- */

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Шапка при скролле ---------- */

  var header = document.getElementById('header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  }

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобильное меню ---------- */

  var navToggle = document.getElementById('nav-toggle');
  var siteNav = document.getElementById('site-nav');

  function closeNav() {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
    siteNav.classList.remove('is-open');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    siteNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });

    document.addEventListener('click', function (event) {
      if (!siteNav.classList.contains('is-open')) return;
      if (siteNav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });
  }

  /* ---------- Появление блоков при скролле ---------- */

  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (el) { observer.observe(el); });

    // Элементы, уже попавшие в первый экран, показываем сразу
    window.requestAnimationFrame(function () {
      revealItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9) el.classList.add('is-visible');
      });
    });
  }

  /* ---------- Форма бронирования ---------- */

  var form = document.getElementById('booking-form');
  if (!form) return;

  var nameInput = document.getElementById('name');
  var phoneInput = document.getElementById('phone');
  var dateInput = document.getElementById('date');
  var timeInput = document.getElementById('time');
  var guestsInput = document.getElementById('guests');
  var commentInput = document.getElementById('comment');
  var successEl = document.getElementById('form-success');

  /* Дата: не раньше сегодняшнего дня */
  if (dateInput) {
    var now = new Date();
    var todayIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
    dateInput.min = todayIso;
  }

  /* Маска телефона: +7 (999) 123-45-67 */
  function formatPhone(raw) {
    var digits = String(raw).replace(/\D/g, '');

    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);

    var out = '+7';
    var rest = digits.slice(1);

    if (rest.length > 0) out += ' (' + rest.slice(0, 3);
    if (rest.length >= 3) out += ')';
    if (rest.length > 3) out += ' ' + rest.slice(3, 6);
    if (rest.length > 6) out += '-' + rest.slice(6, 8);
    if (rest.length > 8) out += '-' + rest.slice(8, 10);

    return out;
  }

  function phoneDigits(value) {
    return String(value).replace(/\D/g, '');
  }

  if (phoneInput) {
    phoneInput.addEventListener('focus', function () {
      if (!phoneInput.value) phoneInput.value = '+7 (';
    });

    phoneInput.addEventListener('input', function () {
      var selectionAtEnd = phoneInput.selectionStart === phoneInput.value.length;
      phoneInput.value = formatPhone(phoneInput.value);
      if (selectionAtEnd) {
        phoneInput.setSelectionRange(phoneInput.value.length, phoneInput.value.length);
      }
    });

    phoneInput.addEventListener('blur', function () {
      if (phoneDigits(phoneInput.value).length <= 1) phoneInput.value = '';
    });
  }

  /* ---------- Валидация ---------- */

  var fields = [
    { input: nameInput, error: 'name-error' },
    { input: phoneInput, error: 'phone-error' },
    { input: dateInput, error: 'date-error' },
    { input: timeInput, error: 'time-error' },
    { input: guestsInput, error: 'guests-error' }
  ];

  function setError(input, message) {
    if (!input) return;
    var field = input.closest('.field');
    if (field) field.classList.add('has-error');
    var errorEl = document.getElementById(input.id + '-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearErrors() {
    fields.forEach(function (item) {
      if (!item.input) return;
      var field = item.input.closest('.field');
      if (field) field.classList.remove('has-error');
      var errorEl = document.getElementById(item.error);
      if (errorEl) errorEl.textContent = '';
    });
    if (successEl) successEl.hidden = true;
  }

  function validate() {
    var firstInvalid = null;
    var valid = true;

    function fail(input, message) {
      setError(input, message);
      valid = false;
      if (!firstInvalid) firstInvalid = input;
    }

    var name = nameInput ? nameInput.value.trim() : '';
    if (name.length < 2) {
      fail(nameInput, 'Укажите имя, чтобы мы знали, как к вам обращаться.');
    } else if (!/^[А-Яа-яЁёA-Za-z\s'-]{2,60}$/.test(name)) {
      fail(nameInput, 'Пожалуйста, используйте только буквы.');
    }

    if (phoneDigits(phoneInput ? phoneInput.value : '').length !== 11) {
      fail(phoneInput, 'Введите номер полностью: +7 и 10 цифр.');
    }

    if (!dateInput || !dateInput.value) {
      fail(dateInput, 'Выберите дату визита.');
    } else if (dateInput.min && dateInput.value < dateInput.min) {
      fail(dateInput, 'Дата не может быть в прошлом.');
    }

    if (!timeInput || !timeInput.value) {
      fail(timeInput, 'Выберите время.');
    } else if (timeInput.value < '08:30' || timeInput.value > '21:00') {
      fail(timeInput, 'Мы работаем с 08:30 до 21:00.');
    }

    if (!guestsInput || !guestsInput.value) {
      fail(guestsInput, 'Укажите, сколько вас будет.');
    }

    if (!valid && firstInvalid) firstInvalid.focus();

    return valid;
  }

  /* Снимаем ошибку при исправлении поля */
  fields.forEach(function (item) {
    if (!item.input) return;
    item.input.addEventListener('input', function () {
      var field = item.input.closest('.field');
      if (field && field.classList.contains('has-error')) {
        field.classList.remove('has-error');
        var errorEl = document.getElementById(item.error);
        if (errorEl) errorEl.textContent = '';
      }
    });
  });

  /* ---------- Сборка сообщения для WhatsApp ---------- */

  function formatDateForMessage(value) {
    if (!value) return '';
    var parts = value.split('-');
    if (parts.length !== 3) return value;
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors();

    if (!validate()) return;

    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var date = formatDateForMessage(dateInput.value);
    var time = timeInput.value;
    var guests = guestsInput.value;
    var comment = commentInput ? commentInput.value.trim() : '';

    var message =
      'Здравствуйте! Хочу забронировать столик в Gandz. ' +
      'Имя: ' + name + '. ' +
      'Телефон: ' + phone + '. ' +
      'Дата: ' + date + '. ' +
      'Время: ' + time + '. ' +
      'Гостей: ' + guests + '. ' +
      'Комментарий: ' + (comment || '—');

    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

    // window.open с 'noopener' всегда возвращает null, из-за чего срабатывал
    // переход в текущей вкладке. Клик по ссылке открывает новую вкладку надёжнее.
    var link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (successEl) successEl.hidden = false;
  });

  /* ---------- Карта: Яндекс.Карты, метка на входе ---------- */

  var mapEl = document.getElementById('map');

  if (mapEl) {
    // Координаты входа в кофейню (Яндекс Карты): 48.714680, 44.531152
    var MAP_CENTER = [48.71468, 44.531152];
    var MAP_ZOOM = 17;

    function initMap() {
      if (!window.ymaps) return;

      ymaps.ready(function () {
        var map = new ymaps.Map(mapEl, {
          center: MAP_CENTER,
          zoom: MAP_ZOOM,
          controls: ['zoomControl', 'fullscreenControl']
        });

        // Колесо мыши не должно перехватывать прокрутку страницы.
        map.behaviors.disable('scrollZoom');

        var placemark = new ymaps.Placemark(
          MAP_CENTER,
          {
            balloonContentHeader: 'Gandz Coffee',
            balloonContentBody: 'Волгоград, ул. Советская, 28'
          },
          {
            preset: 'islands#redIcon',
            openBalloonOnClick: true,
            balloonCloseButton: true
          }
        );

        map.geoObjects.add(placemark);
        mapEl.classList.add('is-ready');
      });
    }

    // Ключ API можно передать в разметке: data-apikey на контейнере карты.
    var apiKey = mapEl.getAttribute('data-apikey');
    var apiUrl = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
    if (apiKey) apiUrl += '&apikey=' + encodeURIComponent(apiKey);

    var mapScript = document.createElement('script');
    mapScript.src = apiUrl;
    mapScript.async = true;
    mapScript.onload = initMap;
    document.head.appendChild(mapScript);
  }
})();
