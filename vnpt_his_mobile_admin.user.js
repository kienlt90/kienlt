// ==UserScript==
// @name         VNPT-HIS Mobile & Tablet Admin (Z Fold / iPad / iPhone)
// @namespace    https://kienlt90.github.io/kienlt/
// @version      1.0.6
// @description  Toi uu giao dien VNPT-HIS (bvbinhduong.vncare.vn) cho iPad, iPhone, Z Fold: tuong phan cao, gon khoang trong, giu menu Ky so, phong to thu nho va thanh nhay nhanh.
// @author       KienLT90
// @match        https://bvbinhduong.vncare.vn/*
// @run-at       document-end
// @grant        none
// @updateURL    https://kienlt90.github.io/kienlt/vnpt_his_mobile_admin.user.js
// @downloadURL  https://kienlt90.github.io/kienlt/vnpt_his_mobile_admin.user.js
// ==/UserScript==

(function () {
  if (window.__HIS_MOBILE_ADMIN_LOADED__) return;
  window.__HIS_MOBILE_ADMIN_LOADED__ = true;

  try {
    // 1. Pinch-to-zoom (0.4x -> 5.0x) and viewport for Z Fold / Tablets
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=0.85, minimum-scale=0.4, maximum-scale=5.0, user-scalable=yes';

    var savedZoom = parseFloat(localStorage.getItem('his_mobile_zoom') || '1');
    if (!isNaN(savedZoom) && savedZoom >= 0.5 && savedZoom <= 2.0 && savedZoom !== 1) {
      document.documentElement.style.zoom = String(savedZoom);
    }

    // 2. High-Contrast, Compact & Neat Mobile/Foldable CSS
    var style = document.createElement('style');
    style.id = 'his-mobile-admin-css';
    style.textContent = [
      'html, body { -webkit-text-size-adjust: 100%; background: #f1f5f9 !important; color: #0f172a !important; }',
      'body { padding-bottom: 46px !important; }',
      /* Hide tall VNPT-HIS header banner & footer; keep menu toggleable */
      'section.sec-all.blue-color .container.banner.vn > :not(.blue-menu) { display: none !important; }',
      'footer.sec-all.footer.site-footer, .site-footer, #footer { display: none !important; }',
      'body.his-hide-menu section.sec-all.blue-color { display: none !important; }',
      /* Compact container & remove wasted margins */
      'div.page-wrap, #divMain.container { width: 100% !important; max-width: 100% !important; padding: 4px 6px !important; margin: 0 !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
      '.row { margin-left: 0 !important; margin-right: 0 !important; }',
      '.panel, .box, .card { margin-bottom: 6px !important; border-color: #94a3b8 !important; }',
      '.panel-body, .box-body { padding: 6px !important; }',
      '.form-group { margin-bottom: 4px !important; }',
      /* High-contrast labels, inputs, selects & buttons (without breaking inline form alignment) */
      'label, .control-label, th, td, span, p { color: #0f172a; }',
      '.form-control, input[type="text"], input[type="search"], input[type="number"], input[type="password"], select, textarea {',
      '  box-sizing: border-box !important;',
      '  background-color: #ffffff !important;',
      '  color: #0f172a !important;',
      '  border: 1.5px solid #64748b !important;',
      '  font-weight: 500 !important;',
      '}',
      '.form-control:focus, input:focus, select:focus, textarea:focus { border-color: #1d4ed8 !important; box-shadow: 0 0 0 2px rgba(37,99,235,0.2) !important; outline: none !important; }',
      'input[readonly], input[disabled], select[disabled] { background-color: #e2e8f0 !important; color: #1e293b !important; border-color: #94a3b8 !important; }',
      /* High-contrast toolbar & action buttons */
      '.btn, button { font-weight: 600 !important; }',
      '.btn-default, .btn-light, .btn-secondary { background-color: #ffffff !important; color: #0f172a !important; border: 1px solid #64748b !important; }',
      '.btn-primary { background-color: #1d4ed8 !important; border-color: #1e40af !important; color: #ffffff !important; }',
      '.btn[disabled], button[disabled], .btn.disabled { opacity: 0.72 !important; color: #334155 !important; background-color: #e2e8f0 !important; border-color: #94a3b8 !important; }',
      /* Tabs high contrast */
      '.nav-tabs { border-bottom: 2px solid #94a3b8 !important; }',
      '.nav-tabs > li > a { color: #1e293b !important; font-weight: 600 !important; padding: 6px 10px !important; border: 1px solid #cbd5e1 !important; background: #e2e8f0 !important; margin-right: 2px !important; }',
      '.nav-tabs > li.active > a, .nav-tabs > li.active > a:focus, .nav-tabs > li.active > a:hover { background: #1d4ed8 !important; color: #ffffff !important; border-color: #1e40af !important; }',
      /* jqGrid high contrast & touch horizontal scroll */
      '.ui-jqgrid, .ui-jqgrid-view, .ui-jqgrid-bdiv, .ui-jqgrid-hdiv, .table-responsive { max-width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; border-color: #64748b !important; }',
      '.ui-jqgrid .ui-jqgrid-htable th { background: #e2e8f0 !important; color: #0f172a !important; border-color: #94a3b8 !important; }',
      '.ui-jqgrid .ui-jqgrid-htable th div { font-size: 12px !important; font-weight: 700 !important; color: #0f172a !important; }',
      '.ui-jqgrid tr.jqgrow td { font-size: 13px !important; color: #0f172a !important; border-color: #cbd5e1 !important; }',
      '.ui-jqgrid tr.jqgrow:nth-child(even) td { background: #f8fafc !important; }',
      '.ui-jqgrid tr.ui-state-highlight td { background: #dbeafe !important; color: #1e3a8a !important; font-weight: 600 !important; }',
      /* Sticky Dropdown Keep-Open support */
      '.his-sticky-open > .dropdown-menu, .his-sticky-open > ul, .dropdown.open > .dropdown-menu, .btn-group.open > .dropdown-menu {',
      '  display: block !important; visibility: visible !important; opacity: 1 !important; z-index: 2147483000 !important;',
      '  background: #ffffff !important; border: 1.5px solid #475569 !important; box-shadow: 0 8px 24px rgba(0,0,0,0.22) !important;',
      '}',
      '.his-sticky-open > .dropdown-menu a, .dropdown.open > .dropdown-menu a, .btn-group.open > .dropdown-menu a {',
      '  color: #0f172a !important; font-weight: 600 !important; padding: 8px 14px !important; font-size: 13px !important;',
      '}',
      /* Slim Floating Quick Bar */
      '#his-admin-bar { position: fixed; bottom: 5px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: flex; align-items: center; gap: 5px; padding: 5px 8px; background: #0f172a; color: #fff; border: 1px solid #475569; border-radius: 999px; box-shadow: 0 6px 20px rgba(0,0,0,0.35); font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; max-width: 97vw; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; }',
      '#his-admin-bar button { height: 28px; line-height: 1; padding: 0 9px; border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.14); color: #ffffff !important; border-radius: 999px; font-size: 11.5px; font-weight: 700; cursor: pointer; flex-shrink: 0; }',
      '#his-admin-bar button.his-btn-primary { background: #2563eb !important; border-color: #60a5fa !important; }',
      '#his-admin-fab { position: fixed; bottom: 10px; right: 10px; z-index: 2147483647; width: 42px; height: 42px; border-radius: 50%; border: 2px solid #93c5fd; background: #1d4ed8; color: #fff; font-size: 18px; box-shadow: 0 4px 14px rgba(0,0,0,0.35); display: none; align-items: center; justify-content: center; cursor: pointer; }'
    ].join('\n');
    document.head.appendChild(style);

    // 3. Sticky Dropdown Controller: keeps menus like "Ký số ▾", "In ấn ▾", "BA NGT ▾", "Thuốc ▾", "Khác ▾" open until tapped outside or item clicked
    function closeAllStickyDropdowns(exceptEl) {
      var opened = document.querySelectorAll('.his-sticky-open, .dropdown.open, .btn-group.open');
      for (var i = 0; i < opened.length; i++) {
        if (exceptEl && opened[i] === exceptEl) continue;
        opened[i].classList.remove('his-sticky-open', 'open');
      }
    }

    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var trigger = target.closest('[data-toggle="dropdown"], .dropdown-toggle');
      if (!trigger) {
        // Also match toolbar buttons containing a dropdown menu sibling
        var btn = target.closest('button, a');
        if (btn && btn.parentElement && btn.parentElement.querySelector(':scope > ul.dropdown-menu, :scope > .dropdown-menu')) {
          trigger = btn;
        }
      }

      if (trigger) {
        var container = trigger.closest('.dropdown, .btn-group, li') || trigger.parentElement;
        if (container && container.querySelector('.dropdown-menu, ul')) {
          var wasOpen = container.classList.contains('his-sticky-open') || container.classList.contains('open');
          closeAllStickyDropdowns(container);
          if (wasOpen) {
            container.classList.remove('his-sticky-open', 'open');
          } else {
            container.classList.add('his-sticky-open', 'open');
          }
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }

      // If clicking an item inside an open dropdown, allow its action then close
      if (target.closest('.his-sticky-open .dropdown-menu a, .his-sticky-open .dropdown-menu button, .his-sticky-open .dropdown-menu li')) {
        setTimeout(function () { closeAllStickyDropdowns(null); }, 120);
        return;
      }

      // Clicking outside closes open sticky dropdowns
      if (!target.closest('.his-sticky-open')) {
        closeAllStickyDropdowns(null);
      }
    }, true);

    // Prevent hover-out from closing sticky dropdowns on touch devices
    ['mouseout', 'mouseleave'].forEach(function (evName) {
      document.addEventListener(evName, function (e) {
        if (e.target && e.target.closest && e.target.closest('.his-sticky-open')) {
          e.stopPropagation();
        }
      }, true);
    });

    // Default: hide top HIS menu to save vertical space
    document.body.classList.add('his-hide-menu');

    // Only show Admin Quick Bar inside manager.jsp (after login)
    if (location.pathname.indexOf('manager.jsp') === -1) return;

    function findMenuLink(keywords) {
      var links = document.querySelectorAll('section.sec-all a, .block_menu a, .header_menu a, #menu a, nav a');
      for (var k = 0; k < keywords.length; k++) {
        var kw = keywords[k].toLowerCase();
        for (var i = 0; i < links.length; i++) {
          var a = links[i];
          var txt = (a.textContent || '').trim().toLowerCase();
          var href = a.getAttribute('href') || '';
          var onclk = a.getAttribute('onclick') || '';
          if (txt.indexOf(kw) !== -1 && (href.indexOf('func=') !== -1 || onclk.length > 0)) {
            return a;
          }
        }
      }
      return null;
    }

    function openMenuTarget(keywords, fallbackFunc) {
      var a = findMenuLink(keywords);
      if (a) { a.click(); return; }
      if (fallbackFunc) {
        location.href = location.origin + '/vnpthis/main/manager.jsp?func=' + fallbackFunc;
      } else {
        document.body.classList.remove('his-hide-menu');
        alert('Không tìm thấy menu tương ứng. Đã mở Menu HIS để bạn chọn trực tiếp.');
      }
    }

    var bar = document.createElement('div');
    bar.id = 'his-admin-bar';

    var fab = document.createElement('button');
    fab.id = 'his-admin-fab';
    fab.textContent = '🛠️';

    function addBtn(label, fn, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (cls) b.className = cls;
      b.onclick = fn;
      bar.appendChild(b);
      return b;
    }

    var base = location.origin + '/vnpthis/main/manager.jsp';

    addBtn('☰ Menu', function () {
      document.body.classList.toggle('his-hide-menu');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 'his-btn-primary');

    addBtn('📝 Tiếp nhận', function () {
      location.href = base + '?func=../ngoaitru/NGT01T001_tiepnhan_ngt';
    });

    addBtn('🩺 Khám bệnh', function () {
      location.href = base + '?func=../ngoaitru/NGT02K001_KB_MHC';
    });

    addBtn('🏥 DS Phòng khám', function () {
      openMenuTarget(['danh sách phòng khám', 'danh sách bệnh nhân', 'tra cứu bệnh nhân', 'tra cứu hồ sơ'], null);
    });

    addBtn('⚙️ Thiết lập TS', function () {
      location.href = base + '?func=../danhmuc/DMC02_CAUHINH';
    });

    addBtn('📋 DM Tham số', function () {
      location.href = base + '?func=../danhmuc/DMC02_DM_CAUHINH';
    });

    addBtn('🔍-', function () {
      var z = parseFloat(document.documentElement.style.zoom || '1');
      z = Math.max(0.5, Math.round((z - 0.1) * 10) / 10);
      document.documentElement.style.zoom = String(z);
      localStorage.setItem('his_mobile_zoom', String(z));
    });

    addBtn('🔍+', function () {
      var z = parseFloat(document.documentElement.style.zoom || '1');
      z = Math.min(2.0, Math.round((z + 0.1) * 10) / 10);
      document.documentElement.style.zoom = String(z);
      localStorage.setItem('his_mobile_zoom', String(z));
    });

    if (window.HisNative && typeof window.HisNative.checkUpdate === 'function') {
      addBtn('⬆️ Update', function () {
        window.HisNative.checkUpdate();
      });
    }

    addBtn('🔄', function () {
      location.reload();
    });

    addBtn('✕', function () {
      bar.style.display = 'none';
      fab.style.display = 'flex';
    });

    fab.onclick = function () {
      fab.style.display = 'none';
      bar.style.display = 'flex';
    };

    document.body.appendChild(bar);
    document.body.appendChild(fab);
  } catch (e) {
    // Keep HIS page intact
  }
})();
