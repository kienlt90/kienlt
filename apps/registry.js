/*
 * apps/registry.js — Danh mục app mới phát triển trong thư mục apps/
 * -------------------------------------------------------------------
 * File này được main.html nạp qua đúng 1 dòng:
 *   <script src="apps/registry.js"></script>
 * và tự chèn thẻ app vào lưới #modulesContainer của trang chính.
 * Thẻ dùng class "module-card" + data-cat + data-title nên ô tìm kiếm
 * và bộ lọc danh mục có sẵn của main.html tự hoạt động.
 *
 * THÊM APP MỚI: chỉ cần thêm 1 phần tử vào mảng APPS bên dưới.
 *   id     : tên thư mục trong apps/ (app nằm ở apps/<id>/index.html)
 *   title  : tên hiển thị trên thẻ
 *   desc   : mô tả ngắn (tối đa ~2 dòng)
 *   icon   : tên icon Lucide (https://lucide.dev/icons)
 *   color  : sky | emerald | indigo | amber | rose | teal | violet | orange
 *   badge  : nhãn nhỏ góc phải (tuỳ chọn)
 *   emoji  : dùng emoji thay icon Lucide (tuỳ chọn, hợp thẻ của bé)
 *   cat    : "health" (Công cụ Y tế số) | "kid" (Góc học tập cho bé — thẻ nền vàng)
 *   keywords: từ khoá tìm kiếm không dấu/có dấu (tuỳ chọn)
 *   hidden : true để tạm ẩn khỏi trang chính
 */
(function () {
  'use strict';

  var APPS = [
    {
      id: 'rubik',
      title: 'Rubik cho bé 2x2 & 3x3',
      desc: 'Hướng dẫn giải Rubik từng bước bằng hình, có mô hình 3D và đọc to tiếng Việt.',
      emoji: '🧩',
      badge: '2x2 · 3x3',
      cat: 'kid',
      keywords: 'rubik rubic cube khối lập phương 2x2 3x3 giải học cho bé'
    },
    {
      id: '_template',
      title: 'App mẫu (khung phát triển)',
      desc: 'Khung mẫu cho app mới trong thư mục apps/ — có sẵn kiểm tra đăng nhập và nút về trang chính.',
      icon: 'blocks',
      color: 'violet',
      badge: 'Mới',
      cat: 'health',
      keywords: 'app mau template khung',
      hidden: true
    }
  ];

  // Lớp Tailwind viết tường minh để Tailwind CDN nhận diện được.
  var COLORS = {
    sky:     ['hover:border-sky-400 focus:ring-sky-500',         'bg-sky-50 text-sky-600 border-sky-100',             'bg-sky-100 text-sky-800 border-sky-200',             'group-hover:text-sky-700'],
    emerald: ['hover:border-emerald-400 focus:ring-emerald-500', 'bg-emerald-50 text-emerald-600 border-emerald-100', 'bg-emerald-100 text-emerald-800 border-emerald-200', 'group-hover:text-emerald-700'],
    indigo:  ['hover:border-indigo-400 focus:ring-indigo-500',   'bg-indigo-50 text-indigo-600 border-indigo-100',    'bg-indigo-100 text-indigo-800 border-indigo-200',    'group-hover:text-indigo-700'],
    amber:   ['hover:border-amber-400 focus:ring-amber-500',     'bg-amber-50 text-amber-600 border-amber-100',       'bg-amber-100 text-amber-800 border-amber-200',       'group-hover:text-amber-700'],
    rose:    ['hover:border-rose-400 focus:ring-rose-500',       'bg-rose-50 text-rose-600 border-rose-100',          'bg-rose-100 text-rose-800 border-rose-200',          'group-hover:text-rose-700'],
    teal:    ['hover:border-teal-400 focus:ring-teal-500',       'bg-teal-50 text-teal-600 border-teal-100',          'bg-teal-100 text-teal-800 border-teal-200',          'group-hover:text-teal-700'],
    violet:  ['hover:border-violet-400 focus:ring-violet-500',   'bg-violet-50 text-violet-600 border-violet-100',    'bg-violet-100 text-violet-800 border-violet-200',    'group-hover:text-violet-700'],
    orange:  ['hover:border-orange-400 focus:ring-orange-500',   'bg-orange-50 text-orange-600 border-orange-100',    'bg-orange-100 text-orange-800 border-orange-200',    'group-hover:text-orange-700']
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cardHtml(app) {
    if (app.cat === 'kid') return kidCardHtml(app);
    var c = COLORS[app.color] || COLORS.sky;
    var href = 'apps/' + encodeURIComponent(app.id) + '/';
    var dataTitle = [app.title, app.desc, app.keywords].join(' ').toLowerCase();
    return '' +
      '<a href="' + href + '" target="_blank" data-cat="' + esc(app.cat || 'health') + '" data-title="' + esc(dataTitle) + '" data-app-id="' + esc(app.id) + '"' +
      ' class="module-card group block bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition focus:outline-none focus:ring-2 ' + c[0] + '">' +
        '<div class="flex items-start justify-between">' +
          '<div class="w-10 h-10 rounded-xl flex items-center justify-center border group-hover:scale-105 transition ' + c[1] + '">' +
            '<i data-lucide="' + esc(app.icon || 'app-window') + '" class="w-5 h-5"></i>' +
          '</div>' +
          (app.badge ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold border ' + c[2] + '">' + esc(app.badge) + '</span>' : '') +
        '</div>' +
        '<div class="mt-3">' +
          '<h4 class="text-xs sm:text-sm font-extrabold text-slate-900 transition ' + c[3] + '">' + esc(app.title) + '</h4>' +
          '<p class="text-[11px] text-slate-500 mt-1 line-clamp-2">' + esc(app.desc) + '</p>' +
        '</div>' +
      '</a>';
  }

  // Kiểu thẻ giống các thẻ "Góc học tập cho bé" sẵn có trên main.html
  function kidCardHtml(app) {
    var href = 'apps/' + encodeURIComponent(app.id) + '/';
    var dataTitle = [app.title, app.desc, app.keywords].join(' ').toLowerCase();
    var icon = app.emoji ? esc(app.emoji) : '<i data-lucide="' + esc(app.icon || 'smile') + '" class="w-5 h-5"></i>';
    return '' +
      '<a href="' + href + '" target="_blank" data-cat="kid" data-title="' + esc(dataTitle) + '" data-app-id="' + esc(app.id) + '"' +
      ' class="module-card group block bg-amber-50/70 p-4 rounded-2xl border border-amber-300/80 shadow-2xs hover:border-amber-400 hover:shadow-md transition focus:outline-none focus:ring-2 focus:ring-amber-500">' +
        '<div class="flex items-start justify-between">' +
          '<div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center border border-amber-200 text-xl group-hover:scale-105 transition">' + icon + '</div>' +
          (app.badge ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900 border border-amber-300">' + esc(app.badge) + '</span>' : '') +
        '</div>' +
        '<div class="mt-3">' +
          '<h4 class="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-amber-800 transition">' + esc(app.title) + '</h4>' +
          '<p class="text-[11px] text-slate-600 mt-1 line-clamp-2">' + esc(app.desc) + '</p>' +
        '</div>' +
      '</a>';
  }

  function render() {
    var container = document.getElementById('modulesContainer');
    if (!container) return; // main.html đổi cấu trúc → không làm gì, không gây lỗi

    var visible = APPS.filter(function (a) { return a && a.id && !a.hidden; });
    if (!visible.length) return;

    var html = visible.map(cardHtml).join('');
    container.insertAdjacentHTML('beforeend', html);

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    var countText = document.getElementById('modules-count-text');
    if (countText) {
      var n = container.querySelectorAll('.module-card').length;
      countText.textContent = n + ' công cụ khả dụng';
    }
  }

  window.KIENLT_APPS = APPS; // để debug trên Console

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
