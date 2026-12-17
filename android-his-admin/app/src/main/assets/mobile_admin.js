(function () {
  function initMobileAdminForWindow(win, doc) {
    if (!win || !doc || win.__HIS_MOBILE_ADMIN_LOADED__) return;
    win.__HIS_MOBILE_ADMIN_LOADED__ = true;

    try {
      var isTop = (win === win.top);

      // 1. Pinch-to-zoom (0.4x -> 5.0x) and viewport for Z Fold / Tablets
      if (isTop) {
        var meta = doc.querySelector('meta[name="viewport"]');
        if (!meta) {
          meta = doc.createElement('meta');
          meta.name = 'viewport';
          doc.head.appendChild(meta);
        }
        meta.content = 'width=device-width, initial-scale=0.85, minimum-scale=0.4, maximum-scale=5.0, user-scalable=yes';

        var savedZoom = parseFloat(localStorage.getItem('his_mobile_zoom') || '1');
        if (!isNaN(savedZoom) && savedZoom >= 0.5 && savedZoom <= 2.0 && savedZoom !== 1) {
          doc.documentElement.style.zoom = String(savedZoom);
        }
      }

      // 2. High-Contrast, Compact & Sticky-Dropdown CSS
      var style = doc.createElement('style');
      style.id = 'his-mobile-admin-css';
      style.textContent = [
        'html, body { -webkit-text-size-adjust: 100%; background: #f1f5f9 !important; color: #0f172a !important; }',
        isTop ? 'body { padding-bottom: 46px !important; }' : '',
        'section.sec-all.blue-color .container.banner.vn > :not(.blue-menu) { display: none !important; }',
        'footer.sec-all.footer.site-footer, .site-footer, #footer { display: none !important; }',
        'body.his-hide-menu section.sec-all.blue-color { display: none !important; }',
        'div.page-wrap, #divMain.container { width: 100% !important; max-width: 100% !important; padding: 4px 6px !important; margin: 0 !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
        '.row { margin-left: 0 !important; margin-right: 0 !important; }',
        '.panel, .box, .card { margin-bottom: 6px !important; border-color: #94a3b8 !important; }',
        '.panel-body, .box-body { padding: 6px !important; }',
        '.form-group { margin-bottom: 4px !important; }',
        'label, .control-label, th, td, span, p { color: #0f172a; }',
        '.form-control, input[type="text"], input[type="search"], input[type="number"], input[type="password"], select, textarea {',
        '  box-sizing: border-box !important; background-color: #ffffff !important; color: #0f172a !important;',
        '  border: 1.5px solid #64748b !important; font-weight: 500 !important;',
        '}',
        '.form-control:focus, input:focus, select:focus, textarea:focus { border-color: #1d4ed8 !important; box-shadow: 0 0 0 2px rgba(37,99,235,0.2) !important; outline: none !important; }',
        'input[readonly], input[disabled], select[disabled] { background-color: #e2e8f0 !important; color: #1e293b !important; border-color: #94a3b8 !important; }',
        '.btn, button { font-weight: 600 !important; }',
        '.btn-default, .btn-light, .btn-secondary { background-color: #ffffff !important; color: #0f172a !important; border: 1px solid #64748b !important; }',
        '.btn-primary { background-color: #1d4ed8 !important; border-color: #1e40af !important; color: #ffffff !important; }',
        '.btn[disabled], button[disabled], .btn.disabled { opacity: 0.72 !important; color: #334155 !important; background-color: #e2e8f0 !important; border-color: #94a3b8 !important; }',
        '.nav-tabs { border-bottom: 2px solid #94a3b8 !important; }',
        '.nav-tabs > li > a { color: #1e293b !important; font-weight: 600 !important; padding: 6px 10px !important; border: 1px solid #cbd5e1 !important; background: #e2e8f0 !important; margin-right: 2px !important; }',
        '.nav-tabs > li.active > a, .nav-tabs > li.active > a:focus, .nav-tabs > li.active > a:hover { background: #1d4ed8 !important; color: #ffffff !important; border-color: #1e40af !important; }',
        '.ui-jqgrid, .ui-jqgrid-view, .ui-jqgrid-bdiv, .ui-jqgrid-hdiv, .table-responsive { max-width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; border-color: #64748b !important; }',
        '.ui-jqgrid .ui-jqgrid-htable th { background: #e2e8f0 !important; color: #0f172a !important; border-color: #94a3b8 !important; }',
        '.ui-jqgrid .ui-jqgrid-htable th div { font-size: 12px !important; font-weight: 700 !important; color: #0f172a !important; }',
        '.ui-jqgrid tr.jqgrow td { font-size: 13px !important; color: #0f172a !important; border-color: #cbd5e1 !important; }',
        '.ui-jqgrid tr.jqgrow:nth-child(even) td { background: #f8fafc !important; }',
        '.ui-jqgrid tr.ui-state-highlight td { background: #dbeafe !important; color: #1e3a8a !important; font-weight: 600 !important; }',
        /* Sticky Dropdown Keep-Open */
        '.his-sticky-open > .dropdown-menu, .his-sticky-open > ul, .his-sticky-open > div.dropdown-menu, .his-sticky-menu-shown {',
        '  display: block !important; visibility: visible !important; opacity: 1 !important; pointer-events: auto !important;',
        '  z-index: 2147483000 !important; background: #ffffff !important; border: 1.5px solid #475569 !important;',
        '  box-shadow: 0 10px 28px rgba(0,0,0,0.28) !important;',
        '}',
        '.his-sticky-open > .dropdown-menu a, .his-sticky-open > ul a, .his-sticky-menu-shown a, .his-sticky-menu-shown li {',
        '  color: #0f172a !important; font-weight: 600 !important; padding: 9px 14px !important; font-size: 13px !important; line-height: 1.3 !important;',
        '}',
        /* Slim Floating Quick Bar */
        '#his-admin-bar { position: fixed; bottom: 5px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: flex; align-items: center; gap: 5px; padding: 5px 8px; background: #0f172a; color: #fff; border: 1px solid #475569; border-radius: 999px; box-shadow: 0 6px 20px rgba(0,0,0,0.35); font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; max-width: 97vw; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; }',
        '#his-admin-bar button { height: 28px; line-height: 1; padding: 0 9px; border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.14); color: #ffffff !important; border-radius: 999px; font-size: 11.5px; font-weight: 700; cursor: pointer; flex-shrink: 0; }',
        '#his-admin-bar button.his-btn-primary { background: #2563eb !important; border-color: #60a5fa !important; }',
        '#his-admin-fab { position: fixed; bottom: 10px; right: 10px; z-index: 2147483647; width: 42px; height: 42px; border-radius: 50%; border: 2px solid #93c5fd; background: #1d4ed8; color: #fff; font-size: 18px; box-shadow: 0 4px 14px rgba(0,0,0,0.35); display: none; align-items: center; justify-content: center; cursor: pointer; }'
      ].join('\n');
      if (doc.head) doc.head.appendChild(style);

      // 3. Touch-Safe Sticky Dropdown Controller (fixes In ấn / Ký số / BA NGT / Thuốc / Khác auto-closing on touch)
      var allowProgrammaticClose = false;
      var lastStickyOpenedAt = 0;

      function findDropdownContainer(el) {
        if (!el || !el.closest) return null;
        var trigger = el.closest('[data-toggle="dropdown"], .dropdown-toggle');
        if (!trigger) {
          var btn = el.closest('button, a, span.btn, div.btn');
          if (btn) {
            var p = btn.parentElement;
            if (p && (p.classList.contains('dropdown') || p.classList.contains('btn-group') || p.querySelector(':scope > .dropdown-menu, :scope > ul'))) {
              trigger = btn;
            }
          }
        }
        if (!trigger) return null;
        var container = trigger.closest('.dropdown, .btn-group, li') || trigger.parentElement;
        if (container && container.querySelector('.dropdown-menu, ul')) {
          return { trigger: trigger, container: container };
        }
        return null;
      }

      function closeAllStickyDropdowns(exceptContainer) {
        allowProgrammaticClose = true;
        try {
          var opened = doc.querySelectorAll('.his-sticky-open, .dropdown.open, .btn-group.open');
          for (var i = 0; i < opened.length; i++) {
            if (exceptContainer && opened[i] === exceptContainer) continue;
            opened[i].classList.remove('his-sticky-open', 'open');
            var menus = opened[i].querySelectorAll('.his-sticky-menu-shown');
            for (var j = 0; j < menus.length; j++) {
              menus[j].classList.remove('his-sticky-menu-shown');
            }
          }
        } finally {
          allowProgrammaticClose = false;
        }
      }

      // Hook Bootstrap 3 hide.bs.dropdown if jQuery is present so Bootstrap can't auto-close a sticky menu
      if (win.jQuery) {
        try {
          win.jQuery(doc).on('hide.bs.dropdown', function (e) {
            if (!allowProgrammaticClose && e.target && e.target.classList && e.target.classList.contains('his-sticky-open')) {
              e.preventDefault();
              return false;
            }
          });
        } catch (err) {}
      }

      function openStickyDropdown(container) {
        closeAllStickyDropdowns(container);
        container.classList.add('his-sticky-open', 'open');
        var menu = container.querySelector(':scope > .dropdown-menu, :scope > ul, .dropdown-menu');
        if (menu) menu.classList.add('his-sticky-menu-shown');
        lastStickyOpenedAt = Date.now();
      }

      // Handle touchstart + click with debounce so touchstart->mouseover->click never double-toggles closed!
      doc.addEventListener('touchstart', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;
        if (target.closest('#his-admin-bar, #his-admin-fab')) return;

        var info = findDropdownContainer(target);
        if (info) {
          var wasOpen = info.container.classList.contains('his-sticky-open');
          if (!wasOpen) {
            openStickyDropdown(info.container);
          }
          return;
        }

        if (!target.closest('.his-sticky-open')) {
          closeAllStickyDropdowns(null);
        }
      }, true);

      doc.addEventListener('click', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;
        if (target.closest('#his-admin-bar, #his-admin-fab')) return;

        // If user clicked a menu item inside an open dropdown, let the item action run, then close
        if (target.closest('.his-sticky-open .dropdown-menu a, .his-sticky-open .dropdown-menu button, .his-sticky-open .dropdown-menu li, .his-sticky-open ul a, .his-sticky-open ul li')) {
          setTimeout(function () { closeAllStickyDropdowns(null); }, 180);
          return;
        }

        var info = findDropdownContainer(target);
        if (info) {
          var wasOpen = info.container.classList.contains('his-sticky-open');
          // Ignore click if touchstart just opened this menu < 450ms ago
          if (wasOpen && (Date.now() - lastStickyOpenedAt) < 450) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          if (wasOpen) {
            closeAllStickyDropdowns(null);
          } else {
            openStickyDropdown(info.container);
          }
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        if (!target.closest('.his-sticky-open')) {
          closeAllStickyDropdowns(null);
        }
      }, true);

      // Block hover-out / focus-out from closing sticky dropdowns
      ['mouseout', 'mouseleave', 'blur', 'focusout'].forEach(function (evName) {
        doc.addEventListener(evName, function (e) {
          if (e.target && e.target.closest && e.target.closest('.his-sticky-open')) {
            e.stopPropagation();
          }
        }, true);
      });

      // Also attach to any same-origin iframes (dynamic or existing)
      function attachToIframes() {
        var frames = doc.querySelectorAll('iframe');
        for (var i = 0; i < frames.length; i++) {
          (function (fr) {
            try {
              if (fr.contentWindow && fr.contentDocument && fr.contentDocument.readyState === 'complete') {
                initMobileAdminForWindow(fr.contentWindow, fr.contentDocument);
              }
            } catch (err) {}
            if (!fr.__hisHooked) {
              fr.__hisHooked = true;
              fr.addEventListener('load', function () {
                try {
                  if (fr.contentWindow && fr.contentDocument) {
                    initMobileAdminForWindow(fr.contentWindow, fr.contentDocument);
                  }
                } catch (err) {}
              });
            }
          })(frames[i]);
        }
      }
      attachToIframes();
      if (win.MutationObserver && doc.body) {
        new win.MutationObserver(attachToIframes).observe(doc.body, { childList: true, subtree: true });
      }

      if (!isTop) return;

      // Default: hide top HIS menu to save vertical space
      doc.body.classList.add('his-hide-menu');

      // Only show Admin Quick Bar inside manager.jsp (after login)
      if (win.location.pathname.indexOf('manager.jsp') === -1) return;

      function findMenuLink(keywords) {
        var links = doc.querySelectorAll('section.sec-all a, .block_menu a, .header_menu a, #menu a, nav a');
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
          win.location.href = win.location.origin + '/vnpthis/main/manager.jsp?func=' + fallbackFunc;
        } else {
          doc.body.classList.remove('his-hide-menu');
          win.alert('Không tìm thấy menu tương ứng. Đã mở Menu HIS để bạn chọn trực tiếp.');
        }
      }

      var bar = doc.createElement('div');
      bar.id = 'his-admin-bar';

      var fab = doc.createElement('button');
      fab.id = 'his-admin-fab';
      fab.textContent = '🛠️';

      function addBtn(label, fn, cls) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.textContent = label;
        if (cls) b.className = cls;
        b.onclick = fn;
        bar.appendChild(b);
        return b;
      }

      var base = win.location.origin + '/vnpthis/main/manager.jsp';

      addBtn('☰ Menu', function () {
        doc.body.classList.toggle('his-hide-menu');
        win.scrollTo({ top: 0, behavior: 'smooth' });
      }, 'his-btn-primary');

      addBtn('📝 Tiếp nhận', function () {
        win.location.href = base + '?func=../ngoaitru/NGT01T001_tiepnhan_ngt';
      });

      addBtn('🩺 Khám bệnh', function () {
        win.location.href = base + '?func=../ngoaitru/NGT02K001_KB_MHC';
      });

      addBtn('🏥 DS Phòng khám', function () {
        openMenuTarget(['danh sách phòng khám', 'danh sách bệnh nhân', 'tra cứu bệnh nhân', 'tra cứu hồ sơ'], null);
      });

      addBtn('⚙️ Thiết lập TS', function () {
        win.location.href = base + '?func=../danhmuc/DMC02_CAUHINH';
      });

      addBtn('📋 DM Tham số', function () {
        win.location.href = base + '?func=../danhmuc/DMC02_DM_CAUHINH';
      });

      addBtn('🔍-', function () {
        var z = parseFloat(doc.documentElement.style.zoom || '1');
        z = Math.max(0.5, Math.round((z - 0.1) * 10) / 10);
        doc.documentElement.style.zoom = String(z);
        localStorage.setItem('his_mobile_zoom', String(z));
      });

      addBtn('🔍+', function () {
        var z = parseFloat(doc.documentElement.style.zoom || '1');
        z = Math.min(2.0, Math.round((z + 0.1) * 10) / 10);
        doc.documentElement.style.zoom = String(z);
        localStorage.setItem('his_mobile_zoom', String(z));
      });

      if (win.HisNative && typeof win.HisNative.checkUpdate === 'function') {
        addBtn('⬆️ Update', function () {
          win.HisNative.checkUpdate();
        });
      }

      addBtn('🔄', function () {
        win.location.reload();
      });

      addBtn('✕', function () {
        bar.style.display = 'none';
        fab.style.display = 'flex';
      });

      fab.onclick = function () {
        fab.style.display = 'none';
        bar.style.display = 'flex';
      };

      doc.body.appendChild(bar);
      doc.body.appendChild(fab);
    } catch (e) {
      // Keep HIS page intact
    }
  }

  initMobileAdminForWindow(window, document);
})();
