(function () {
  if (window.__HIS_MOBILE_ADMIN_LOADED__) return;
  window.__HIS_MOBILE_ADMIN_LOADED__ = true;

  try {
    // 1. Responsive viewport for Z Fold (outer + inner screens) & Tablets
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes';

    // 2. Clean Mobile/Foldable CSS: hide tall banner/footer, enlarge search & buttons, smooth jqGrid
    var style = document.createElement('style');
    style.id = 'his-mobile-admin-css';
    style.textContent = [
      'html, body { max-width: 100vw !important; overflow-x: hidden !important; -webkit-text-size-adjust: 100%; background: #f8fafc !important; }',
      'body { padding-bottom: 64px !important; }',
      /* Hide tall VNPT-HIS header banner & footer; keep menu toggleable */
      'section.sec-all.blue-color .container.banner.vn > :not(.blue-menu) { display: none !important; }',
      'footer.sec-all.footer.site-footer, .site-footer, #footer { display: none !important; }',
      'body.his-hide-menu section.sec-all.blue-color { display: none !important; }',
      'div.page-wrap, #divMain.container { width: 100% !important; max-width: 100% !important; padding: 6px 8px !important; margin: 0 !important; }',
      /* Enlarge search boxes, inputs, selects & buttons for touch */
      '.ui-search-toolbar input, .ui-search-input input, input[type="text"], input[type="search"], select, .form-control { min-height: 36px !important; font-size: 14px !important; padding: 5px 8px !important; border-radius: 6px !important; }',
      'button, .btn, input[type="button"], input[type="submit"] { min-height: 36px !important; font-size: 13px !important; padding: 6px 12px !important; border-radius: 6px !important; touch-action: manipulation; }',
      /* jqGrid horizontal touch scroll & readable cells */
      '.ui-jqgrid, .ui-jqgrid-view, .ui-jqgrid-bdiv, .ui-jqgrid-hdiv, .table-responsive { max-width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
      '.ui-jqgrid .ui-jqgrid-htable th div { font-size: 12px !important; font-weight: 700 !important; }',
      '.ui-jqgrid tr.jqgrow td { font-size: 13px !important; padding: 7px 6px !important; }',
      /* Compact mode: hide secondary/low-priority jqGrid columns (beyond col 6 or technical IDs) */
      'body.his-compact-cols .ui-jqgrid-htable th:nth-child(n+7), body.his-compact-cols .ui-jqgrid-btable tr td:nth-child(n+7), body.his-compact-cols .ui-search-toolbar th:nth-child(n+7) { display: none !important; }',
      /* Floating Quick Bar */
      '#his-admin-bar { position: fixed; bottom: 8px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: flex; align-items: center; gap: 6px; padding: 6px 10px; background: rgba(15, 23, 42, 0.94); color: #fff; border-radius: 999px; box-shadow: 0 6px 20px rgba(0,0,0,0.28); font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; max-width: 96vw; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; }',
      '#his-admin-bar button { min-height: 30px !important; padding: 4px 10px !important; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.12); color: #fff; border-radius: 999px !important; font-size: 12px !important; font-weight: 600; cursor: pointer; flex-shrink: 0; }',
      '#his-admin-bar button.his-btn-primary { background: #2563eb; border-color: #3b82f6; }',
      '#his-admin-bar button.his-btn-active { background: #059669; border-color: #10b981; }',
      '#his-admin-fab { position: fixed; bottom: 14px; right: 14px; z-index: 2147483647; width: 46px; height: 46px; border-radius: 50% !important; border: none; background: #1d4ed8; color: #fff; font-size: 20px; box-shadow: 0 4px 14px rgba(0,0,0,0.3); display: none; align-items: center; justify-content: center; cursor: pointer; }'
    ].join('\n');
    document.head.appendChild(style);

    // Default: hide top HIS menu & enable compact columns on mobile/Z Fold
    document.body.classList.add('his-hide-menu');
    if (window.innerWidth <= 950) {
      document.body.classList.add('his-compact-cols');
    }

    // Only show Admin Quick Bar inside manager.jsp (after login)
    if (location.pathname.indexOf('manager.jsp') === -1) return;

    // 3. Scan live HIS menu links to auto-discover Khám bệnh / Tiếp nhận / Tra cứu / Phòng khám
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
      if (a) {
        a.click();
        return;
      }
      if (fallbackFunc) {
        location.href = location.origin + '/vnpthis/main/manager.jsp?func=' + fallbackFunc;
      } else {
        document.body.classList.remove('his-hide-menu');
        alert('Không tìm thấy menu tương ứng trong quyền tài khoản. Đã mở Menu HIS để bạn chọn trực tiếp.');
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

    addBtn('☰ Menu HIS', function () {
      document.body.classList.toggle('his-hide-menu');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 'his-btn-primary');

    addBtn('📝 Tiếp nhận', function () {
      openMenuTarget(['tiếp nhận bệnh nhân', 'đăng ký khám', 'tiếp nhận'], null);
    });

    addBtn('🩺 Khám bệnh', function () {
      openMenuTarget(['khám bệnh ngoại trú', 'khám bệnh', 'phòng khám'], null);
    });

    addBtn('🏥 DS Phòng khám', function () {
      openMenuTarget(['danh sách phòng khám', 'danh sách bệnh nhân', 'tra cứu bệnh nhân', 'tra cứu hồ sơ'], null);
    });

    addBtn('⚙️ Thiết lập TS', function () {
      location.href = base + '?func=../danhmuc/DMC02_CAUHINH';
    });

    addBtn('📋 Danh mục TS', function () {
      location.href = base + '?func=../danhmuc/DMC02_DM_CAUHINH';
    });

    var colBtn = addBtn(
      document.body.classList.contains('his-compact-cols') ? '👁️ Đủ cột' : '👁️ Thu gọn cột',
      function () {
        document.body.classList.toggle('his-compact-cols');
        var compact = document.body.classList.contains('his-compact-cols');
        colBtn.textContent = compact ? '👁️ Đủ cột' : '👁️ Thu gọn cột';
        colBtn.classList.toggle('his-btn-active', !compact);
      }
    );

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
