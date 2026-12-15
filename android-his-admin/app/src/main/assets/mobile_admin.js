(function () {
  if (window.__HIS_MOBILE_ADMIN_LOADED__) return;
  window.__HIS_MOBILE_ADMIN_LOADED__ = true;

  try {
    // 1. Force responsive viewport for Z Fold (outer + inner screens) and Tablets
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes';

    // 2. Inject Mobile/Foldable CSS
    var style = document.createElement('style');
    style.id = 'his-mobile-admin-css';
    style.textContent = [
      'html, body { max-width: 100vw !important; overflow-x: hidden !important; -webkit-text-size-adjust: 100%; }',
      '.ui-jqgrid, .ui-jqgrid-view, .ui-jqgrid-bdiv, .ui-jqgrid-hdiv, .table-responsive { max-width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
      'input, select, button, .btn { min-height: 32px; touch-action: manipulation; }',
      '@media (max-width: 900px) {',
      '  .main-sidebar, .sidebar, #sidebar, aside, .left-side, .nav-sidebar-wrapper { transition: transform 0.2s ease; }',
      '  body.his-hide-sidebar .main-sidebar, body.his-hide-sidebar #sidebar, body.his-hide-sidebar aside, body.his-hide-sidebar .left-side { display: none !important; }',
      '  body.his-hide-sidebar .content-wrapper, body.his-hide-sidebar #page-wrapper, body.his-hide-sidebar .right-side { margin-left: 0 !important; width: 100% !important; }',
      '}',
      '#his-admin-bar { position: fixed; bottom: 10px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: flex; align-items: center; gap: 6px; padding: 6px 10px; background: rgba(15, 23, 42, 0.92); color: #fff; border-radius: 999px; box-shadow: 0 6px 20px rgba(0,0,0,0.28); font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; max-width: 96vw; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; }',
      '#his-admin-bar button { border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.1); color: #fff; padding: 6px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; cursor: pointer; flex-shrink: 0; }',
      '#his-admin-bar button:active { background: #2563eb; }',
      '#his-admin-fab { position: fixed; bottom: 14px; right: 14px; z-index: 2147483647; width: 44px; height: 44px; border-radius: 50%; border: none; background: #1d4ed8; color: #fff; font-size: 18px; box-shadow: 0 4px 14px rgba(0,0,0,0.3); display: none; align-items: center; justify-content: center; cursor: pointer; }'
    ].join('\n');
    document.head.appendChild(style);

    // 3. On narrow screens (Z Fold folded / phone), auto-collapse sidebar initially
    if (window.innerWidth <= 900) {
      document.body.classList.add('his-hide-sidebar');
    }

    // 4. Only show Admin Quick Bar inside manager.jsp (after login)
    if (location.pathname.indexOf('manager.jsp') === -1) return;

    var bar = document.createElement('div');
    bar.id = 'his-admin-bar';

    var fab = document.createElement('button');
    fab.id = 'his-admin-fab';
    fab.textContent = '🛠️';
    fab.title = 'Mở thanh Quản trị';

    function addBtn(label, fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = fn;
      bar.appendChild(b);
    }

    var base = location.origin + '/vnpthis/main/manager.jsp';
    addBtn('☰ Menu', function () {
      document.body.classList.toggle('his-hide-sidebar');
      var toggle = document.querySelector('.sidebar-toggle, [data-toggle="offcanvas"], [data-toggle="push-menu"]');
      if (toggle) toggle.click();
    });
    addBtn('⚙️ Thiết lập TS', function () {
      location.href = base + '?func=../danhmuc/DMC02_CAUHINH';
    });
    addBtn('📋 Danh mục TS', function () {
      location.href = base + '?func=../danhmuc/DMC02_DM_CAUHINH';
    });
    addBtn('👤 Cấu hình NV', function () {
      location.href = base + '?func=../danhmuc/DMC18_CHNV';
    });
    addBtn('🏠 Trang chủ', function () {
      location.href = base;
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
    // Keep HIS page intact even if any DOM quirk happens
  }
})();
