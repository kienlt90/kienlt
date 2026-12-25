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

      // 2. High-Contrast, Compact & Multi-Level Touch Menu CSS
      var style = doc.createElement('style');
      style.id = 'his-mobile-admin-css';
      style.textContent = [
        'html, body { -webkit-text-size-adjust: 100%; background: #f1f5f9 !important; color: #0f172a !important; }',
        isTop ? 'body { padding-bottom: 46px !important; }' : '',
        /* Hide tall VNPT-HIS banner & footer; keep menu container visible when toggled on */
        'section.sec-all.blue-color .container.banner.vn > :not(.blue-menu) { display: none !important; }',
        'section.sec-all.blue-color, .blue-menu, .header_menu, .block_menu { overflow: visible !important; }',
        'footer.sec-all.footer.site-footer, .site-footer, #footer { display: none !important; }',
        'body.his-hide-menu section.sec-all.blue-color { display: none !important; }',
        /* Compact container & remove wasted gaps/whitespace */
        'div.page-wrap, #divMain.container { box-sizing: border-box !important; width: 100% !important; max-width: 100% !important; padding: 3px 4px !important; margin: 0 !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }',
        '.row { margin-left: 0 !important; margin-right: 0 !important; }',
        '[class*="col-"] { padding-left: 3px !important; padding-right: 3px !important; }',
        '.panel, .box, .card { margin-bottom: 4px !important; border-color: #94a3b8 !important; }',
        '.panel-body, .box-body { padding: 4px !important; }',
        '.form-group { margin-bottom: 3px !important; }',
        '.btn-toolbar, .btn-group { margin-bottom: 3px !important; }',
        '.btn-toolbar .btn, .toolbar .btn { padding: 4px 8px !important; font-size: 12px !important; }',
        /* Fix 1: Keep action nav-tabs on 1 neat scrollable row; pure button toolbars handled safely in compactHisLayout */
        '.nav-tabs {',
        '  display: flex !important; flex-wrap: nowrap !important; overflow-x: auto !important; overflow-y: hidden !important;',
        '  -webkit-overflow-scrolling: touch !important; border-bottom: 2px solid #94a3b8 !important;',
        '}',
        '.nav-tabs > li { float: none !important; flex-shrink: 0 !important; margin-bottom: 0 !important; }',
        '.nav-tabs > li > a { white-space: nowrap !important; }',
        /* Compact jqGrid empty height so it does not leave a huge white void */
        '.ui-jqgrid .ui-jqgrid-bdiv { height: auto !important; min-height: 110px !important; max-height: 50vh !important; }',
        'label, .control-label, th, td, span, p { color: #0f172a; }',
        '.form-control, input[type="text"], input[type="search"], input[type="number"], input[type="password"], select, textarea {',
        '  box-sizing: border-box !important; max-width: 100% !important; min-width: 0 !important;',
        '  background-color: #ffffff !important; color: #0f172a !important;',
        '  border: 1.5px solid #64748b !important; font-weight: 500 !important;',
        '}',
        '.form-control:focus, input:focus, select:focus, textarea:focus { border-color: #1d4ed8 !important; box-shadow: 0 0 0 2px rgba(37,99,235,0.2) !important; outline: none !important; }',
        'input[readonly], input[disabled], select[disabled] { background-color: #e2e8f0 !important; color: #1e293b !important; border-color: #94a3b8 !important; }',
        '.btn, button { font-weight: 600 !important; position: relative; z-index: 2; }',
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
        /* Keep top HIS menu bar on 1 horizontal scrollable row so row-2 never overlaps opened dropdowns */
        'section.sec-all.blue-color .header_menu > ul, section.sec-all.blue-color .block_menu > ul {',
        '  display: flex !important; flex-wrap: nowrap !important; overflow-x: auto !important; overflow-y: hidden !important;',
        '  white-space: nowrap !important; -webkit-overflow-scrolling: touch !important; align-items: center !important;',
        '}',
        'section.sec-all.blue-color .header_menu > ul > li, section.sec-all.blue-color .block_menu > ul > li {',
        '  flex-shrink: 0 !important; float: none !important;',
        '}',
        /* Sticky Dropdowns: solid blue background + crisp white text for top HIS menu; centered touch-sheet for toolbar dropdowns */
        '.btn-toolbar, .btn-group, .dropdown, .panel-heading, .box-header { overflow: visible !important; }',
        '.his-sticky-open > .dropdown-menu, .his-sticky-open > ul, .his-sticky-menu-shown {',
        '  display: block !important; visibility: visible !important; opacity: 1 !important; pointer-events: auto !important;',
        '  z-index: 2147483500 !important; max-height: 70vh !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important;',
        '}',
        'section.sec-all.blue-color li.his-sticky-open > ul, .block_menu li.his-sticky-open > ul {',
        '  position: fixed !important;',
        '  background: #1d4ed8 !important; border: 1.5px solid #93c5fd !important; border-radius: 8px !important;',
        '  width: 280px !important; max-width: 90vw !important; padding: 4px 0 !important;',
        '  box-shadow: 0 12px 30px rgba(15,23,42,0.45) !important;',
        '}',
        'section.sec-all.blue-color li.his-sticky-open > ul li, .block_menu li.his-sticky-open > ul li {',
        '  background: transparent !important; width: 100% !important; height: auto !important; min-height: 0 !important;',
        '  max-height: none !important; float: none !important; display: block !important; overflow: visible !important;',
        '  border-bottom: 1px solid rgba(255,255,255,0.12) !important;',
        '}',
        'section.sec-all.blue-color li.his-sticky-open > ul li > a, .block_menu li.his-sticky-open > ul li > a {',
        '  color: #ffffff !important; background: transparent !important; font-weight: 600 !important;',
        '  padding: 9px 12px !important; font-size: 13px !important; display: block !important; white-space: normal !important;',
        '}',
        'section.sec-all.blue-color li.his-sticky-open > ul li.his-sticky-open > a { background: #1e40af !important; color: #fde047 !important; }',
        '.btn-group.his-sticky-open > .dropdown-menu, .dropdown.his-sticky-open > .dropdown-menu {',
        '  position: fixed !important; left: 50% !important; top: 50% !important; right: auto !important; bottom: auto !important;',
        '  transform: translate(-50%, -50%) !important; width: 88vw !important; max-width: 420px !important; max-height: 74vh !important;',
        '  background: #ffffff !important; border: 2px solid #1d4ed8 !important; border-radius: 14px !important;',
        '  padding: 8px !important; box-shadow: 0 20px 50px rgba(15,23,42,0.45) !important;',
        '}',
        '.btn-group.his-sticky-open > .dropdown-menu li, .dropdown.his-sticky-open > .dropdown-menu li {',
        '  border-bottom: 1px solid #e2e8f0 !important;',
        '}',
        '.btn-group.his-sticky-open > .dropdown-menu a, .dropdown.his-sticky-open > .dropdown-menu a, .btn-group.his-sticky-open > .dropdown-menu button {',
        '  display: flex !important; align-items: center !important; min-height: 42px !important; width: 100% !important;',
        '  color: #0f172a !important; font-weight: 700 !important; padding: 10px 14px !important; font-size: 14px !important; line-height: 1.3 !important; white-space: normal !important;',
        '}',
        /* Keep nested level-3+ submenus in top HIS bar as clean indented accordion (never overlap level-2!) */
        'section.sec-all.blue-color .blue-menu ul ul ul, section.sec-all.blue-color ul ul ul, .block_menu ul ul ul {',
        '  position: static !important; top: auto !important; left: auto !important; right: auto !important; bottom: auto !important;',
        '  float: none !important; width: 100% !important; min-width: 0 !important;',
        '  margin: 2px 0 6px 0 !important; padding: 4px 0 4px 12px !important;',
        '  box-shadow: none !important; border: none !important; border-left: 3px solid #93c5fd !important;',
        '  background: #172554 !important; max-height: none !important; overflow: visible !important;',
        '}',
        'section.sec-all.blue-color ul ul ul li a, .block_menu ul ul ul li a {',
        '  color: #f8fafc !important; font-size: 13px !important; padding: 7px 10px !important;',
        '}',
        /* Slim Floating Quick Bar */
        '#his-admin-bar { position: fixed; bottom: 5px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: flex; align-items: center; gap: 5px; padding: 5px 8px; background: #0f172a; color: #fff; border: 1px solid #475569; border-radius: 999px; box-shadow: 0 6px 20px rgba(0,0,0,0.35); font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; max-width: 97vw; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }',
        '#his-admin-bar button { height: 28px; line-height: 1; padding: 0 9px; border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.14); color: #ffffff !important; border-radius: 999px; font-size: 11.5px; font-weight: 700; cursor: pointer; flex-shrink: 0; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }',
        '#his-admin-bar button.his-btn-primary { background: #2563eb !important; border-color: #60a5fa !important; }',
        '#his-admin-fab { position: fixed; bottom: 10px; right: 10px; z-index: 2147483647; width: 42px; height: 42px; border-radius: 50%; border: 2px solid #93c5fd; background: #1d4ed8; color: #fff; font-size: 18px; box-shadow: 0 4px 14px rgba(0,0,0,0.35); display: none; align-items: center; justify-content: center; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }',
        /* Optional Dark Mode (toggled via body.his-dark-mode) */
        'html.his-dark-mode { color-scheme: dark; }',
        'html.his-dark-mode, body.his-dark-mode, body.his-dark-mode div.page-wrap, body.his-dark-mode #divMain, body.his-dark-mode #divMain.container, body.his-dark-mode .container, body.his-dark-mode .container-fluid, body.his-dark-mode .tab-content, body.his-dark-mode .tab-pane, body.his-dark-mode form, body.his-dark-mode fieldset, body.his-dark-mode .form-horizontal, body.his-dark-mode .row, body.his-dark-mode .ui-widget-content { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #334155 !important; }',
        'body.his-dark-mode .panel, body.his-dark-mode .panel-body, body.his-dark-mode .panel-heading, body.his-dark-mode .panel-footer, body.his-dark-mode .box, body.his-dark-mode .box-body, body.his-dark-mode .box-header, body.his-dark-mode .card, body.his-dark-mode .well, body.his-dark-mode .modal-content, body.his-dark-mode .modal-header, body.his-dark-mode .modal-body, body.his-dark-mode .modal-footer, body.his-dark-mode .ui-dialog, body.his-dark-mode .ui-dialog-content, body.his-dark-mode .ui-widget-header, body.his-dark-mode .input-group-addon, body.his-dark-mode .btn-toolbar, body.his-dark-mode .toolbar, body.his-dark-mode .jconfirm .jconfirm-box, body.his-dark-mode .jconfirm-box, body.his-dark-mode .jconfirm-content, body.his-dark-mode .sweet-alert, body.his-dark-mode .swal2-popup, body.his-dark-mode .messager-body, body.his-dark-mode .window { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
        'body.his-dark-mode .jconfirm-title, body.his-dark-mode .jconfirm-content div, body.his-dark-mode .sweet-alert h2, body.his-dark-mode .sweet-alert p, body.his-dark-mode .swal2-title, body.his-dark-mode .swal2-html-container { color: #f8fafc !important; }',
        'body.his-dark-mode .sweet-alert .sa-icon.sa-info, body.his-dark-mode .jconfirm-icon-c { color: #60a5fa !important; border-color: #60a5fa !important; background: transparent !important; }',
        'body.his-dark-mode [style*="background:#fff"], body.his-dark-mode [style*="background: #fff"], body.his-dark-mode [style*="background-color:#fff"], body.his-dark-mode [style*="background-color: #fff"], body.his-dark-mode [style*="background: white"], body.his-dark-mode [style*="background-color: white"], body.his-dark-mode [style*="background:#f"], body.his-dark-mode [style*="background: #f"], body.his-dark-mode [style*="background-color:#f"], body.his-dark-mode [style*="background-color: #f"] { background-color: #162032 !important; color: #f1f5f9 !important; }',
        'body.his-dark-mode label, body.his-dark-mode .control-label, body.his-dark-mode th, body.his-dark-mode td, body.his-dark-mode span, body.his-dark-mode p, body.his-dark-mode h1, body.his-dark-mode h2, body.his-dark-mode h3, body.his-dark-mode h4, body.his-dark-mode h5 { color: #f1f5f9 !important; }',
        'body.his-dark-mode legend, body.his-dark-mode .panel-title { color: #60a5fa !important; border-color: #334155 !important; }',
        'body.his-dark-mode font[color="red"], body.his-dark-mode .text-danger, body.his-dark-mode span[style*="color: red"], body.his-dark-mode span[style*="color:red"] { color: #f87171 !important; }',
        'body.his-dark-mode .form-control, body.his-dark-mode input[type="text"], body.his-dark-mode input[type="search"], body.his-dark-mode input[type="number"], body.his-dark-mode input[type="password"], body.his-dark-mode select, body.his-dark-mode textarea, body.his-dark-mode .select2-container--default .select2-selection--single, body.his-dark-mode .select2-selection, body.his-dark-mode .select2-choice { background-color: #0b1120 !important; color: #f8fafc !important; border-color: #475569 !important; }',
        'body.his-dark-mode .select2-selection__rendered, body.his-dark-mode .select2-chosen, body.his-dark-mode .select2-selection__placeholder { color: #f8fafc !important; }',
        'body.his-dark-mode .select2-dropdown, body.his-dark-mode .select2-results, body.his-dark-mode .select2-results__option { background-color: #1e293b !important; color: #f8fafc !important; border-color: #475569 !important; }',
        'body.his-dark-mode input::placeholder, body.his-dark-mode textarea::placeholder { color: #94a3b8 !important; opacity: 1 !important; }',
        'body.his-dark-mode input[readonly], body.his-dark-mode input[disabled], body.his-dark-mode select[disabled], body.his-dark-mode textarea[disabled], body.his-dark-mode .form-control[disabled], body.his-dark-mode .form-control[readonly] { background-color: #1e293b !important; color: #e2e8f0 !important; border-color: #475569 !important; opacity: 1 !important; }',
        'body.his-dark-mode .his-dark-surface { background-color: #111827 !important; color: #f1f5f9 !important; border-color: #334155 !important; }',
        'body.his-dark-mode .btn-default, body.his-dark-mode .btn-light, body.his-dark-mode .btn-secondary, body.his-dark-mode .ui-state-default, body.his-dark-mode button:not(.btn-primary):not(.btn-info):not(.btn-success):not(.btn-warning):not(.btn-danger):not(#his-admin-fab):not(.his-bar-btn), body.his-dark-mode .btn:not(.btn-primary):not(.btn-info):not(.btn-success):not(.btn-warning):not(.btn-danger), body.his-dark-mode .btn-group > button:not(.btn-primary):not(.btn-info):not(.btn-success):not(.btn-warning):not(.btn-danger), body.his-dark-mode .btn-group > a:not(.btn-primary):not(.btn-info):not(.btn-success):not(.btn-warning):not(.btn-danger) { background-color: #1e293b !important; color: #f8fafc !important; border-color: #475569 !important; }',
        'body.his-dark-mode button:not(#his-admin-fab):not(.his-bar-btn) span, body.his-dark-mode .btn span, body.his-dark-mode .btn-group > a span { color: inherit !important; }',
        'body.his-dark-mode .btn[disabled], body.his-dark-mode button[disabled], body.his-dark-mode .btn.disabled { background-color: #1e293b !important; color: #94a3b8 !important; border-color: #334155 !important; opacity: 0.9 !important; }',
        'body.his-dark-mode .btn-primary, body.his-dark-mode .btn-info, body.his-dark-mode .btn-success, body.his-dark-mode .btn-warning, body.his-dark-mode .btn-danger { color: #ffffff !important; }',
        'body.his-dark-mode .nav-tabs { border-bottom-color: #334155 !important; background-color: #0f172a !important; }',
        'body.his-dark-mode .nav-tabs > li > a { background: #1e293b !important; color: #e2e8f0 !important; border-color: #334155 !important; }',
        'body.his-dark-mode .nav-tabs > li.active > a { background: #2563eb !important; color: #ffffff !important; border-color: #3b82f6 !important; }',
        'body.his-dark-mode .ui-jqgrid, body.his-dark-mode .ui-jqgrid-view, body.his-dark-mode .ui-jqgrid-bdiv, body.his-dark-mode .ui-jqgrid-pager, body.his-dark-mode .ui-jqgrid .ui-jqgrid-titlebar { background: #0f172a !important; border-color: #334155 !important; color: #f1f5f9 !important; }',
        'body.his-dark-mode .ui-jqgrid .ui-jqgrid-htable th, body.his-dark-mode .ui-jqgrid .ui-search-toolbar th, body.his-dark-mode .ui-jqgrid .ui-search-toolbar td, body.his-dark-mode .ui-jqgrid .ui-search-table td { background: #1e293b !important; color: #f8fafc !important; border-color: #334155 !important; }',
        'body.his-dark-mode .ui-jqgrid .ui-search-toolbar a.clearsearchclass { color: #f87171 !important; background: transparent !important; }',
        'body.his-dark-mode .ui-jqgrid .ui-jqgrid-htable th div { color: #f8fafc !important; }',
        'body.his-dark-mode .ui-jqgrid tr.jqgroup td, body.his-dark-mode .ui-jqgrid tr.jqghead td, body.his-dark-mode .ui-jqgrid tr.jqfoot td { background-color: #1e293b !important; color: #93c5fd !important; border-color: #334155 !important; font-weight: 700 !important; }',
        'body.his-dark-mode .ui-jqgrid tr.jqgrow td, body.his-dark-mode .ui-jqgrid table.ui-jqgrid-btable td { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #1e293b !important; }',
        'body.his-dark-mode .ui-jqgrid tr.jqgrow:nth-child(even) td { background-color: #162032 !important; }',
        'body.his-dark-mode .ui-jqgrid tr.ui-state-highlight td { background-color: #1e3a8a !important; color: #ffffff !important; }',
        'body.his-dark-mode .btn-group.his-sticky-open > .dropdown-menu, body.his-dark-mode .dropdown.his-sticky-open > .dropdown-menu { background: #1e293b !important; border-color: #60a5fa !important; }',
        'body.his-dark-mode .btn-group.his-sticky-open > .dropdown-menu a, body.his-dark-mode .dropdown.his-sticky-open > .dropdown-menu a, body.his-dark-mode .btn-group.his-sticky-open > .dropdown-menu button { color: #f8fafc !important; }',
        'body.his-dark-mode .btn-group.his-sticky-open > .dropdown-menu li { border-bottom-color: #334155 !important; }'
      ].join('\n');
      if (doc.head) doc.head.appendChild(style);

      // 3. Touch-Safe Multi-Level Sticky Dropdown Controller
      var allowProgrammaticClose = false;
      var lastOpenedContainer = null;
      var lastOpenedAt = 0;

      function findDropdownContainer(el) {
        if (!el || !el.closest) return null;
        var trigger = el.closest('[data-toggle="dropdown"], .dropdown-toggle');
        if (!trigger) {
          var candidate = el.closest('li > a, li > button, .btn-group > button, .btn-group > a, .dropdown > button, .dropdown > a');
          if (candidate && candidate.parentElement && candidate.parentElement.querySelector(':scope > ul, :scope > .dropdown-menu')) {
            trigger = candidate;
          }
        }
        if (!trigger) return null;
        var container = trigger.closest('.dropdown, .btn-group, li') || trigger.parentElement;
        if (container && container.querySelector(':scope > .dropdown-menu, :scope > ul')) {
          return { trigger: trigger, container: container };
        }
        return null;
      }

      // Close opened menus EXCEPT keepContainer and ALL of its ancestors!
      function closeStickyExcept(keepContainer) {
        allowProgrammaticClose = true;
        try {
          var opened = doc.querySelectorAll('.his-sticky-open, .dropdown.open, .btn-group.open');
          for (var i = 0; i < opened.length; i++) {
            var el = opened[i];
            if (keepContainer && (el === keepContainer || el.contains(keepContainer))) continue;
            el.classList.remove('his-sticky-open', 'open');
            var menus = el.querySelectorAll(':scope > .his-sticky-menu-shown');
            for (var j = 0; j < menus.length; j++) {
              menus[j].classList.remove('his-sticky-menu-shown');
            }
          }
        } finally {
          allowProgrammaticClose = false;
        }
      }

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
        closeStickyExcept(container);
        container.classList.add('his-sticky-open', 'open');

        // Enforce single-row horizontal scroll on top HIS menu bar via inline !important (beats any #cssmenu specificity)
        var topSection = container.closest('section.sec-all.blue-color, .blue-menu, .header_menu, .block_menu');
        if (topSection) {
          var topUl = container.parentElement;
          if (topUl && topUl.tagName === 'UL' && !topUl.parentElement.closest('li')) {
            topUl.style.setProperty('display', 'flex', 'important');
            topUl.style.setProperty('flex-wrap', 'nowrap', 'important');
            topUl.style.setProperty('overflow-x', 'auto', 'important');
            topUl.style.setProperty('overflow-y', 'hidden', 'important');
            topUl.style.setProperty('white-space', 'nowrap', 'important');
            topUl.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
            for (var k = 0; k < topUl.children.length; k++) {
              topUl.children[k].style.setProperty('flex-shrink', '0', 'important');
              topUl.children[k].style.setProperty('float', 'none', 'important');
            }
          }
        }

        var menu = container.querySelector(':scope > .dropdown-menu, :scope > ul');
        if (menu) {
          menu.classList.add('his-sticky-menu-shown');
          if (topSection) {
            var isLevel2 = !container.parentElement.closest('li');
            if (isLevel2) {
              var rect = container.getBoundingClientRect();
              menu.style.setProperty('position', 'fixed', 'important');
              menu.style.setProperty('top', Math.max(40, Math.round(rect.bottom + 2)) + 'px', 'important');
              menu.style.setProperty('left', Math.max(6, Math.min(Math.round(rect.left), win.innerWidth - 290)) + 'px', 'important');
              menu.style.setProperty('right', 'auto', 'important');
              menu.style.setProperty('width', '280px', 'important');
              menu.style.setProperty('max-width', '90vw', 'important');
              menu.style.setProperty('max-height', '70vh', 'important');
              menu.style.setProperty('overflow-y', 'auto', 'important');
              menu.style.setProperty('background', '#1d4ed8', 'important');
              menu.style.setProperty('border', '1.5px solid #93c5fd', 'important');
              menu.style.setProperty('z-index', '2147483500', 'important');
            } else {
              // Level 3+: inline accordion inside level 2 so it never overlaps sibling items
              container.style.setProperty('height', 'auto', 'important');
              container.style.setProperty('max-height', 'none', 'important');
              menu.style.setProperty('position', 'static', 'important');
              menu.style.setProperty('top', 'auto', 'important');
              menu.style.setProperty('left', 'auto', 'important');
              menu.style.setProperty('right', 'auto', 'important');
              menu.style.setProperty('float', 'none', 'important');
              menu.style.setProperty('width', '100%', 'important');
              menu.style.setProperty('height', 'auto', 'important');
              menu.style.setProperty('background', '#172554', 'important');
              menu.style.setProperty('padding', '4px 0 4px 12px', 'important');
              menu.style.setProperty('margin', '2px 0 4px 0', 'important');
              menu.style.setProperty('border-left', '3px solid #93c5fd', 'important');
              menu.style.setProperty('box-shadow', 'none', 'important');
              menu.style.setProperty('max-height', 'none', 'important');
            }
            var links = menu.querySelectorAll('li > a');
            for (var m = 0; m < links.length; m++) {
              links[m].style.setProperty('color', '#ffffff', 'important');
              links[m].style.setProperty('background', 'transparent', 'important');
            }
          }
        }
        lastOpenedContainer = container;
        lastOpenedAt = Date.now();
      }

      // On touchstart: open sticky dropdown WITHOUT blocking native click/jQuery handlers
      doc.addEventListener('touchstart', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;
        if (target.closest('#his-admin-bar, #his-admin-fab')) return;

        var info = findDropdownContainer(target);
        if (info) {
          if (!info.container.classList.contains('his-sticky-open')) {
            openStickyDropdown(info.container);
          }
          return;
        }

        if (!target.closest('.his-sticky-open')) {
          closeStickyExcept(null);
        }
      }, true);

      // On click: let HIS/Bootstrap handlers run normally, then enforce sticky open (or toggle closed if intentionally tapped again)
      doc.addEventListener('click', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;
        if (target.closest('#his-admin-bar, #his-admin-fab')) return;

        var info = findDropdownContainer(target);
        if (info) {
          var justOpened = (lastOpenedContainer === info.container && (Date.now() - lastOpenedAt) < 550);
          if (justOpened || !info.container.classList.contains('his-sticky-open')) {
            // Re-apply after HIS/Bootstrap click handlers finish so they cannot immediately close it
            setTimeout(function () { openStickyDropdown(info.container); }, 0);
            setTimeout(function () { openStickyDropdown(info.container); }, 80);
          } else {
            // User intentionally tapped an already-open trigger again -> close it
            setTimeout(function () { closeStickyExcept(info.container.parentElement ? info.container.parentElement.closest('.his-sticky-open') : null); }, 0);
          }
          return;
        }

        // Leaf menu item clicked (no child submenu) -> close menus after its action fires
        if (target.closest('.his-sticky-open .dropdown-menu a, .his-sticky-open .dropdown-menu button, .his-sticky-open ul a, .his-sticky-open ul button')) {
          setTimeout(function () { closeStickyExcept(null); }, 200);
          return;
        }

        if (!target.closest('.his-sticky-open')) {
          closeStickyExcept(null);
        }
      }, true);

      // Block hover-out / blur from closing sticky dropdowns
      ['mouseout', 'mouseleave', 'blur', 'focusout'].forEach(function (evName) {
        doc.addEventListener(evName, function (e) {
          if (e.target && e.target.closest && e.target.closest('.his-sticky-open')) {
            e.stopPropagation();
          }
        }, true);
      });

      // Hook URL.createObjectURL + window.open for VNPT-HIS DirectReport PDFs (which use XHR blob -> window.open(blob:...))
      if (win.HisNative && typeof win.HisNative.saveBase64Pdf === 'function' && !win.__hisBlobHooked) {
        win.__hisBlobHooked = true;
        win.__hisBlobMap = win.__hisBlobMap || {};

        function sendBlobToNativePdf(blobObj) {
          try {
            var fr = new win.FileReader();
            fr.onloadend = function () {
              if (fr.result) {
                win.HisNative.saveBase64Pdf(fr.result, 'VNPT_HIS_Phieu_' + Date.now() + '.pdf');
              }
            };
            fr.readAsDataURL(blobObj);
          } catch (err) {}
        }

        if (win.URL && typeof win.URL.createObjectURL === 'function') {
          var origCreateObjectURL = win.URL.createObjectURL.bind(win.URL);
          win.URL.createObjectURL = function (obj) {
            var blobUrl = origCreateObjectURL(obj);
            try {
              if (obj && (obj.type === 'application/pdf' || (obj.size && obj.size > 512))) {
                win.__hisBlobMap[blobUrl] = obj;
              }
            } catch (err) {}
            return blobUrl;
          };
        }

        var origWinOpen = win.open;
        win.open = function (url) {
          try {
            if (url && String(url).indexOf('blob:') === 0) {
              var cleanUrl = String(url).split('#')[0];
              var cachedBlob = win.__hisBlobMap[cleanUrl];
              if (cachedBlob) {
                sendBlobToNativePdf(cachedBlob);
              } else {
                win.fetch(cleanUrl).then(function (r) { return r.blob(); }).then(sendBlobToNativePdf).catch(function () {});
              }
              return { focus: function () {}, close: function () {}, print: function () {}, closed: false };
            }
          } catch (err) {}
          return origWinOpen.apply(win, arguments);
        };
      }

      // Detect inline <embed>, <object>, or <iframe> PDFs (Android WebView leaves them blank white!) and open in native PDF viewer
      function scanAndOpenEmbeddedPdf() {
        if (!win.HisNative) return;
        var nodes = doc.querySelectorAll('embed[type*="pdf"], object[type*="pdf"], iframe[src*=".pdf"], iframe[src^="blob:"], iframe[src^="data:application/pdf"], embed[src^="blob:"], embed[src^="data:application/pdf"]');
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          if (el.__hisPdfHandled) continue;
          var src = el.getAttribute('src') || el.getAttribute('data') || '';
          if (!src) continue;
          el.__hisPdfHandled = true;
          if (src.indexOf('blob:') === 0 || src.indexOf('data:') === 0) {
            var cleanSrc = src.split('#')[0];
            if (win.__hisBlobMap && win.__hisBlobMap[cleanSrc] && win.HisNative.saveBase64Pdf) {
              (function (b) {
                var fr = new win.FileReader();
                fr.onloadend = function () { win.HisNative.saveBase64Pdf(fr.result, 'VNPT_HIS_Phieu_' + Date.now() + '.pdf'); };
                fr.readAsDataURL(b);
              })(win.__hisBlobMap[cleanSrc]);
            } else {
              (function (u) {
                win.fetch(u).then(function (r) { return r.blob(); }).then(function (b) {
                  var fr = new win.FileReader();
                  fr.onloadend = function () {
                    if (win.HisNative.saveBase64Pdf) win.HisNative.saveBase64Pdf(fr.result, 'VNPT_HIS_Phieu_' + Date.now() + '.pdf');
                  };
                  fr.readAsDataURL(b);
                }).catch(function () {});
              })(cleanSrc);
            }
          } else if (win.HisNative.downloadAndOpenPdf) {
            try {
              var absUrl = new URL(src, win.location.href).href;
              win.HisNative.downloadAndOpenPdf(absUrl);
            } catch (err) {}
          }
        }
      }
      setTimeout(scanAndOpenEmbeddedPdf, 350);

      // Fix 1 & 2 runtime cleanup: single-row any multi-button toolbar & collapse empty tall spacer boxes (red box 2)
      function compactHisLayout() {
        try {
          // 1. Find any pure button toolbar (>= 6 buttons, NO form inputs/selects) and make it 1 scrollable row
          var candidates = doc.querySelectorAll('div, td');
          for (var i = 0; i < candidates.length; i++) {
            var box = candidates[i];
            if (box.closest('#his-admin-bar, section.sec-all.blue-color, .ui-jqgrid, .nav-tabs')) continue;
            if (box.querySelector('input, select, textarea')) continue;
            var directBtns = box.querySelectorAll(':scope > button, :scope > a.btn, :scope > .btn-group, :scope > div > button');
            if (directBtns.length >= 6 && box.offsetHeight > 50 && box.offsetHeight < 180) {
              box.style.setProperty('display', 'flex', 'important');
              box.style.setProperty('flex-wrap', 'nowrap', 'important');
              box.style.setProperty('overflow-x', 'auto', 'important');
              box.style.setProperty('overflow-y', 'hidden', 'important');
              box.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
              box.style.setProperty('align-items', 'center', 'important');
              box.style.setProperty('gap', '3px', 'important');
              for (var b = 0; b < box.children.length; b++) {
                box.children[b].style.setProperty('float', 'none', 'important');
                box.children[b].style.setProperty('flex-shrink', '0', 'important');
                box.children[b].style.setProperty('white-space', 'nowrap', 'important');
                box.children[b].style.setProperty('margin', '0', 'important');
              }
            }
          }

          // 2. Safely collapse only truly empty spacer divs (never hide td, links, icons, or buttons)
          var divs = doc.querySelectorAll('div');
          for (var j = 0; j < divs.length; j++) {
            var d = divs[j];
            if (d.closest('.ui-jqgrid, #his-admin-bar, section.sec-all.blue-color')) continue;
            if (d.offsetHeight >= 95 && d.offsetHeight <= 350 && d.offsetWidth > 30 && d.offsetWidth < 260) {
              var txt = (d.textContent || '').replace(/\s+/g, '');
              var hasInteractive = d.querySelector('a, i, span, img, input, select, textarea, button, table, canvas, svg');
              if (txt.length === 0 && d.children.length === 0 && !hasInteractive) {
                d.style.setProperty('height', 'auto', 'important');
                d.style.setProperty('min-height', '0', 'important');
              }
            }
          }
        } catch (err) {}
      }
      setTimeout(compactHisLayout, 400);
      setTimeout(compactHisLayout, 1100);

      // Attach to any same-origin iframes
      function attachToIframes() {
        scanAndOpenEmbeddedPdf();
        compactHisLayout();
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

      // Auto-detect and darken any custom VNPT-HIS light/white surfaces (patient info banner, search wrappers, etc.)
      var darkScanTimer = null;
      function scanDarkSurfaces() {
        if (!doc.body || localStorage.getItem('his_dark_mode') !== '1') return;
        try {
          var nodes = doc.querySelectorAll('div, section, form, fieldset, table, tbody, tr, td, th, header, footer, ul, p');
          for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            if (el.id === 'his-admin-bar' || el.id === 'his-admin-fab') continue;
            if (el.closest && el.closest('#his-admin-bar, .dropdown-menu, .select2-dropdown, .btn, button')) continue;
            if (el.classList.contains('btn') || el.classList.contains('btn-primary') || el.classList.contains('ui-state-highlight') || el.classList.contains('his-dark-surface')) continue;
            var bg = win.getComputedStyle(el).backgroundColor;
            if (!bg || bg === 'transparent') continue;
            var m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
            if (!m) continue;
            var r = parseInt(m[1], 10), g = parseInt(m[2], 10), b = parseInt(m[3], 10);
            var a = m[4] !== undefined ? parseFloat(m[4]) : 1;
            if (a >= 0.25 && r >= 185 && g >= 185 && b >= 185 && (Math.max(r, g, b) - Math.min(r, g, b) <= 35)) {
              el.classList.add('his-dark-surface');
            }
          }
        } catch (e) {}
      }

      // Apply saved Dark Mode preference (for both top window and iframes)
      function applyDarkModeState() {
        var isDark = localStorage.getItem('his_dark_mode') === '1';
        doc.documentElement.classList.toggle('his-dark-mode', isDark);
        if (doc.body) doc.body.classList.toggle('his-dark-mode', isDark);
        if (isDark) scanDarkSurfaces();
        try {
          var frames = doc.querySelectorAll('iframe');
          for (var i = 0; i < frames.length; i++) {
            var fDoc = frames[i].contentDocument;
            if (fDoc) {
              fDoc.documentElement.classList.toggle('his-dark-mode', isDark);
              if (fDoc.body) fDoc.body.classList.toggle('his-dark-mode', isDark);
            }
          }
        } catch (e) {}
        return isDark;
      }
      applyDarkModeState();
      if (win.MutationObserver && doc.body) {
        new win.MutationObserver(function () {
          if (localStorage.getItem('his_dark_mode') === '1') {
            if (darkScanTimer) clearTimeout(darkScanTimer);
            darkScanTimer = setTimeout(scanDarkSurfaces, 60);
          }
        }).observe(doc.body, { childList: true, subtree: true });
      }

      if (!isTop) {
        if (win.HisNative && typeof win.HisNative.printPage === 'function') {
          win.print = function () { win.HisNative.printPage(); };
        }
        return;
      }

      if (win.HisNative && typeof win.HisNative.printPage === 'function') {
        win.print = function () { win.HisNative.printPage(); };
      }

      // Default: hide top HIS menu to save vertical space
      doc.body.classList.add('his-hide-menu');

      if (win.location.pathname.indexOf('manager.jsp') === -1) {
        // On login.jsp: enable Samsung Pass autofill + per-server credential remember in App
        if (win.location.pathname.indexOf('login') !== -1) {
          try {
            var passInp = doc.querySelector('input[type="password"]');
            var textInps = doc.querySelectorAll('input[type="text"], input:not([type])');
            var userInp = null;
            for (var ti = 0; ti < textInps.length; ti++) {
              if (textInps[ti].offsetParent !== null) { userInp = textInps[ti]; break; }
            }
            // Allow Samsung Pass / Android Autofill by removing autocomplete="off"
            if (userInp) { userInp.setAttribute('autocomplete', 'username'); }
            if (passInp) { passInp.setAttribute('autocomplete', 'current-password'); }

            if (win.HisNative && typeof win.HisNative.getLoginCred === 'function' && userInp && passInp) {
              var savedRaw = win.HisNative.getLoginCred(win.location.origin);
              if (savedRaw) {
                try {
                  var cred = JSON.parse(savedRaw);
                  if (cred.u && !userInp.value) userInp.value = cred.u;
                  if (cred.p && !passInp.value) passInp.value = cred.p;
                } catch (err) {}
              }
              var saveCredFn = function () {
                if (userInp.value && passInp.value && win.HisNative.saveLoginCred) {
                  win.HisNative.saveLoginCred(win.location.origin, userInp.value.trim(), passInp.value);
                }
              };
              var loginForm = passInp.closest('form');
              if (loginForm) loginForm.addEventListener('submit', saveCredFn, true);
              var submitBtns = doc.querySelectorAll('button, input[type="submit"], input[type="button"], a.btn');
              for (var sb = 0; sb < submitBtns.length; sb++) {
                submitBtns[sb].addEventListener('click', saveCredFn, true);
              }
            }
          } catch (err) {}
        }

        // On login.jsp or other pages, show compact buttons to pick account, import CSV, or switch hospital server
        if (win.HisNative && typeof win.HisNative.openSiteSwitcher === 'function') {
          var loginBar = doc.createElement('div');
          loginBar.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:2147483647;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;';

          function makeLoginBtn(txt, bg, onClick) {
            var b = doc.createElement('button');
            b.type = 'button';
            b.textContent = txt;
            b.style.cssText = 'padding:8px 12px;border-radius:999px;border:1px solid #60a5fa;background:' + bg + ';color:#fff;font-size:12px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,0.3);';
            b.onclick = onClick;
            loginBar.appendChild(b);
          }

          if (typeof win.HisNative.openAccountPicker === 'function') {
            makeLoginBtn('👤 Chọn TK', '#1d4ed8', function () { win.HisNative.openAccountPicker(win.location.origin); });
          }
          if (typeof win.HisNative.openImportCreds === 'function') {
            makeLoginBtn('📥 Nhập file TK', '#0f766e', function () { win.HisNative.openImportCreds(); });
          }
          makeLoginBtn(applyDarkModeState() ? '☀️ Sáng' : '🌙 Tối', '#334155', function () {
            var next = localStorage.getItem('his_dark_mode') === '1' ? '0' : '1';
            localStorage.setItem('his_dark_mode', next);
            this.textContent = applyDarkModeState() ? '☀️ Sáng' : '🌙 Tối';
          });
          makeLoginBtn('🌐 Đổi Server', '#0f172a', function () { win.HisNative.openSiteSwitcher(); });
          doc.body.appendChild(loginBar);
        }
        return;
      }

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

      // Prevent Android WebView double-tap-to-zoom when tapping bottom bar buttons rapidly
      function preventDoubleTapZoom(el) {
        var lastTap = 0;
        var startX = 0;
        var startY = 0;
        var moved = false;
        el.addEventListener('touchstart', function (e) {
          if (e.touches && e.touches.length === 1) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            moved = false;
          }
        }, { passive: true });
        el.addEventListener('touchmove', function (e) {
          if (e.touches && e.touches.length === 1) {
            if (Math.abs(e.touches[0].clientX - startX) > 8 || Math.abs(e.touches[0].clientY - startY) > 8) {
              moved = true;
            }
          }
        }, { passive: true });
        el.addEventListener('touchend', function (e) {
          if (moved) return;
          var now = Date.now();
          if (now - lastTap < 350) {
            e.preventDefault();
            var btn = e.target && e.target.closest ? e.target.closest('button') : null;
            if (btn) btn.click();
          }
          lastTap = now;
        }, { passive: false });
        el.addEventListener('dblclick', function (e) {
          e.preventDefault();
          e.stopPropagation();
        });
      }
      preventDoubleTapZoom(bar);
      preventDoubleTapZoom(fab);

      function addBtn(label, fn, cls) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.className = 'his-bar-btn' + (cls ? ' ' + cls : '');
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

      addBtn('🏥 Thiết lập phòng', function () {
        win.location.href = base + '?func=../admin/SelDept';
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

      var darkBtn = addBtn(applyDarkModeState() ? '☀️ Sáng' : '🌙 Tối', function () {
        var next = localStorage.getItem('his_dark_mode') === '1' ? '0' : '1';
        localStorage.setItem('his_dark_mode', next);
        darkBtn.textContent = applyDarkModeState() ? '☀️ Sáng' : '🌙 Tối';
      });

      if (win.HisNative && typeof win.HisNative.openSiteSwitcher === 'function') {
        addBtn('🌐 Đổi BV', function () {
          win.HisNative.openSiteSwitcher();
        });
      }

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
