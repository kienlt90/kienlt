(function () {
  if (window.__HIS_MOBILE_ADMIN_LOADED__) return;
  window.__HIS_MOBILE_ADMIN_LOADED__ = true;

  try {
    // 1. Enable full pinch-to-zoom (0.5x -> 5.0x) and proper viewport on Z Fold / Tablets
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=0.85, minimum-scale=0.4, maximum-scale=5.0, user-scalable=yes';

    // Restore saved zoom level if set
    var savedZoom = parseFloat(localStorage.getItem('his_mobile_zoom') || '1');
    if (!isNaN(savedZoom) && savedZoom >= 0.5 && savedZoom <= 2.0 && savedZoom !== 1) {
      document.documentElement.style.zoom = String(savedZoom);
    }

    // 2. Clean CSS: preserve form alignment (no forced padding/height that breaks inline inputs!),
    //    hide tall banner & footer, allow horizontal scroll for wide forms & jqGrid
    var style = document.createElement('style');
    style.id = 'his-mobile-admin-css';
    style.textContent = [
      'html, body { -webkit-text-size-adjust: 100%; background: #f8fafc !important; }',
      'body { padding-bottom: 62px !important; }',
      /* Hide tall VNPT-HIS header banner & footer; keep menu toggleable */
      'section.sec-all.blue-color .container.banner.vn > :not(.blue-menu) { display: none !important; }',
      'footer.sec-all.footer.site-footer, .site-footer, #footer { display: none !important; }',
      'body.his-hide-menu section.sec-all.blue-color { display: none !important; }',
      /* Let main container use full width cleanly without breaking Bootstrap grid */
      'div.page-wrap, #divMain.container { width: 100% !important; max-width: 100% !important; padding: 6px 8px !important; margin: 0 !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
      /* Fix form box-sizing so inputs/selects never shift out of their columns */
      '.form-control, input, select, textarea { box-sizing: border-box !important; }',
      '.row { margin-left: 0 !important; margin-right: 0 !important; }',
      /* jqGrid horizontal touch scroll without misaligning header/body columns */
      '.ui-jqgrid, .ui-jqgrid-view, .ui-jqgrid-bdiv, .ui-jqgrid-hdiv, .table-responsive { max-width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
      '.ui-jqgrid .ui-jqgrid-htable th div { font-size: 12px !important; font-weight: 700 !important; }',
      '.ui-jqgrid tr.jqgrow td { font-size: 13px !important; }',
      /* Floating Quick Bar */
      '#his-admin-bar { position: fixed; bottom: 8px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: flex; align-items: center; gap: 6px; padding: 6px 10px; background: rgba(15, 23, 42, 0.94); color: #fff; border-radius: 999px; box-shadow: 0 6px 20px rgba(0,0,0,0.28); font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; max-width: 96vw; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; }',
      '#his-admin-bar button { height: 30px; line-height: 1; padding: 0 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.12); color: #fff; border-radius: 999px; font-size: 12px; font-weight: 600; cursor: pointer; flex-shrink: 0; }',
      '#his-admin-bar button.his-btn-primary { background: #2563eb; border-color: #3b82f6; }',
      '#his-admin-fab { position: fixed; bottom: 14px; right: 14px; z-index: 2147483647; width: 46px; height: 46px; border-radius: 50%; border: none; background: #1d4ed8; color: #fff; font-size: 20px; box-shadow: 0 4px 14px rgba(0,0,0,0.3); display: none; align-items: center; justify-content: center; cursor: pointer; }'
    ].join('\n');
    document.head.appendChild(style);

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

    addBtn('⬆️ Update', function () {
      if (window.HisNative && typeof window.HisNative.checkUpdate === 'function') {
        window.HisNative.checkUpdate();
      } else {
        alert('Chức năng tự cập nhật chỉ chạy trong app Android.');
      }
    });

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
