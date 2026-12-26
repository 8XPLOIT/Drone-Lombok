(function () {
  'use strict';

  var CONTACTS = {
    nemo: {
      name: 'Kapten Nemo',
      role: 'DoP/VO',
      display: '082339800565',
      wa: '6282339800565'
    },
    kartayadi: {
      name: 'Kartayadi',
      role: 'Pilot',
      display: '085253658140',
      wa: '6285253658140'
    }
  };

  var PACKAGES = {
    express: {
      title: 'Paket Express',
      price: 150000,
      summary: 'Cocok untuk dokumentasi cepat cek tanah, kavling, foto tampak atas bangunan, serta sesi personal atau grup.',
      uses: [
        'Cek tanah dan batas kavling',
        'Tampak atas rumah, warung, toko, atau konter',
        'Dokumentasi personal dan grup'
      ],
      includes: [
        'Pengambilan foto dan video udara',
        'Seluruh file mentah hasil rekaman',
        'File pilihan dan klip highlight (tanpa edit)'
      ]
    },
    reguler: {
      title: 'Paket Reguler',
      price: 250000,
      summary: 'Cocok untuk promosi UMKM, kafe, villa atau homestay, serta lokasi wisata dan destinasi lokal.',
      uses: [
        'Promosi UMKM dan tempat usaha',
        'Kafe, restoran, villa, atau homestay',
        'Lokasi wisata dan destinasi terbuka'
      ],
      includes: [
        'Pengambilan foto dan video udara',
        'Seluruh file mentah hasil rekaman',
        'File pilihan dan klip highlight (tanpa edit)'
      ]
    },
    properti: {
      title: 'Paket Properti',
      price: 400000,
      summary: 'Cocok untuk pemasaran perumahan atau lahan luas, company profile, usaha, serta event atau wedding simpel.',
      uses: [
        'Pemasaran perumahan dan lahan',
        'Company profile dan dokumentasi usaha',
        'Event komunitas atau wedding simpel'
      ],
      includes: [
        'Pengambilan foto dan video udara',
        'Seluruh file mentah hasil rekaman',
        'File pilihan dan klip highlight (tanpa edit)'
      ]
    }
  };

  var ADDON_EDIT_PRICE = 75000;
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = {
    pkg: 'reguler',
    editAddon: false,
    quickContact: 'nemo',
    formContact: 'nemo'
  };

  function formatRupiah(value) {
    return 'Rp ' + Number(value).toLocaleString('id-ID');
  }

  function applyTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    var toggle = document.getElementById('theme-toggle');
    var label = document.getElementById('theme-label');
    var meta = document.getElementById('meta-theme-color');
    if (toggle) {
      var isLight = next === 'light';
      toggle.setAttribute('aria-pressed', String(isLight));
      toggle.setAttribute('aria-label', isLight ? 'Aktifkan mode gelap' : 'Aktifkan mode terang');
    }
    if (label) {
      label.textContent = next === 'light' ? 'Gelap' : 'Terang';
    }
    if (meta) {
      meta.setAttribute('content', next === 'light' ? '#F3EFE6' : '#0A1522');
    }
    try {
      localStorage.setItem('drone_lombok_theme', next);
    } catch (e) {
      return;
    }
  }

  function initTheme() {
    var initial = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(initial);
    var toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  function positionThumb(groupEl, thumbEl, activeEl) {
    if (!groupEl || !thumbEl || !activeEl) return;
    var left = activeEl.offsetLeft - 5;
    var width = activeEl.offsetWidth;
    thumbEl.style.width = width + 'px';
    thumbEl.style.transform = 'translate3d(' + left + 'px, 0, 0)';
  }

  function buildBookingMessage(options) {
    var pkg = PACKAGES[options.pkg] || PACKAGES.reguler;
    var contact = CONTACTS[options.contactKey] || CONTACTS.nemo;
    var lines = [
      'Halo ' + contact.name + ' (' + contact.role + '), saya ingin memesan jasa foto dan video drone.',
      '',
      'Paket: ' + pkg.title + ' (' + formatRupiah(pkg.price) + ')',
      'Edit Reels/TikTok: ' + (options.editAddon ? 'Ya, tambah mulai Rp 75.000' : 'Tidak, cukup file paket standar')
    ];

    if (options.nama) lines.push('Nama: ' + options.nama);
    if (options.lokasi) lines.push('Lokasi: ' + options.lokasi);
    if (options.tanggal) lines.push('Rencana tanggal: ' + options.tanggal);
    if (options.catatan) lines.push('Catatan: ' + options.catatan);

    lines.push('');
    lines.push('Mohon info ketersediaan jadwal serta konfirmasi biaya transportasi ke lokasi. Terima kasih.');
    return lines.join('
');
  }

  function waUrl(contactKey, text) {
    var contact = CONTACTS[contactKey] || CONTACTS.nemo;
    return 'https://wa.me/' + contact.wa + '?text=' + encodeURIComponent(text);
  }

  function updateQuickPanel(animate) {
    var pkg = PACKAGES[state.pkg];
    var total = pkg.price + (state.editAddon ? ADDON_EDIT_PRICE : 0);
    var contact = CONTACTS[state.quickContact];
    var content = document.getElementById('rate-panel-content');
    var panel = document.getElementById('panel-paket');

    function writeDom() {
      var titleEl = document.getElementById('pkg-title');
      var basePriceEl = document.getElementById('pkg-base-price');
      var summaryEl = document.getElementById('pkg-summary');
      var usesEl = document.getElementById('pkg-uses');
      var includesEl = document.getElementById('pkg-includes');
      var estLabel = document.getElementById('estimate-label');
      var totalEl = document.getElementById('pkg-total-price');

      if (titleEl) titleEl.textContent = pkg.title;
      if (basePriceEl) basePriceEl.textContent = formatRupiah(pkg.price);
      if (summaryEl) summaryEl.textContent = pkg.summary;
      if (panel) panel.setAttribute('aria-labelledby', 'tab-' + state.pkg);

      if (usesEl) {
        usesEl.innerHTML = '';
        pkg.uses.forEach(function (item) {
          var li = document.createElement('li');
          li.textContent = item;
          usesEl.appendChild(li);
        });
      }

      if (includesEl) {
        includesEl.innerHTML = '';
        pkg.includes.forEach(function (item) {
          var li = document.createElement('li');
          li.textContent = item;
          includesEl.appendChild(li);
        });
      }

      if (estLabel) {
        estLabel.textContent = state.editAddon ? 'Estimasi mulai (dengan edit)' : 'Estimasi tarif paket';
      }
      if (totalEl) {
        totalEl.textContent = (state.editAddon ? 'Mulai ' : '') + formatRupiah(total);
      }
    }

    if (animate && !prefersReduced && content) {
      content.classList.add('is-switching');
      window.setTimeout(function () {
        writeDom();
        content.classList.remove('is-switching');
      }, 150);
    } else {
      writeDom();
    }

    var quickBtnText = document.getElementById('quick-wa-btn-text');
    var quickLink = document.getElementById('quick-wa-link');
    if (quickBtnText) quickBtnText.textContent = 'Pesan ke ' + contact.name;
    if (quickLink) {
      var msg = buildBookingMessage({
        pkg: state.pkg,
        editAddon: state.editAddon,
        contactKey: state.quickContact
      });
      quickLink.setAttribute('href', waUrl(state.quickContact, msg));
    }

    var pkgSelect = document.getElementById('input-paket');
    var formAddon = document.getElementById('form-addon-edit');
    if (pkgSelect && pkgSelect.value !== state.pkg) pkgSelect.value = state.pkg;
    if (formAddon && formAddon.checked !== state.editAddon) formAddon.checked = state.editAddon;

    updateFormPreview();
  }

  function updateFormPreview() {
    var nama = (document.getElementById('input-nama') || {}).value || '';
    var lokasi = (document.getElementById('input-lokasi') || {}).value || '';
    var tanggal = (document.getElementById('input-tanggal') || {}).value || '';
    var catatan = (document.getElementById('input-catatan') || {}).value || '';
    var pkgVal = (document.getElementById('input-paket') || {}).value || state.pkg;
    var editChecked = Boolean((document.getElementById('form-addon-edit') || {}).checked);
    var previewEl = document.getElementById('message-preview');

    var primary = CONTACTS[state.formContact];
    var otherKey = state.formContact === 'nemo' ? 'kartayadi' : 'nemo';
    var secondary = CONTACTS[otherKey];

    var msg = buildBookingMessage({
      pkg: pkgVal,
      editAddon: editChecked,
      contactKey: state.formContact,
      nama: nama.trim(),
      lokasi: lokasi.trim(),
      tanggal: tanggal.trim(),
      catatan: catatan.trim()
    });

    if (previewEl) previewEl.textContent = msg;

    var submitText = document.getElementById('submit-wa-text');
    var altText = document.getElementById('alt-wa-text');
    if (submitText) submitText.textContent = 'Kirim ke ' + primary.name;
    if (altText) altText.textContent = 'Atau kirim ke ' + secondary.name + ' (' + secondary.display + ')';
  }

  function initTabsAndPickers() {
    var tabList = document.getElementById('package-tablist');
    var pkgThumb = document.getElementById('package-thumb');
    var pkgTabs = tabList ? Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]')) : [];

    var waGroup = document.getElementById('quick-wa-group');
    var waThumb = document.getElementById('quick-wa-thumb');
    var waRadios = waGroup ? Array.prototype.slice.call(waGroup.querySelectorAll('[role="radio"]')) : [];

    function selectPackage(key, focusTab) {
      if (!PACKAGES[key]) return;
      state.pkg = key;
      pkgTabs.forEach(function (tab) {
        var active = tab.getAttribute('data-pkg') === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.setAttribute('tabindex', active ? '0' : '-1');
        if (active) {
          positionThumb(tabList, pkgThumb, tab);
          if (focusTab) tab.focus();
        }
      });
      updateQuickPanel(true);
    }

    function selectQuickContact(key, focusRadio) {
      if (!CONTACTS[key]) return;
      state.quickContact = key;
      waRadios.forEach(function (radio) {
        var active = radio.getAttribute('data-contact') === key;
        radio.classList.toggle('is-active', active);
        radio.setAttribute('aria-checked', String(active));
        if (active) {
          positionThumb(waGroup, waThumb, radio);
          if (focusRadio) radio.focus();
        }
      });
      updateQuickPanel(false);
    }

    pkgTabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        selectPackage(tab.getAttribute('data-pkg'), false);
      });
      tab.addEventListener('keydown', function (e) {
        var next = index;
        if (e.key === 'ArrowRight') next = (index + 1) % pkgTabs.length;
        else if (e.key === 'ArrowLeft') next = (index - 1 + pkgTabs.length) % pkgTabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = pkgTabs.length - 1;
        else return;
        e.preventDefault();
        selectPackage(pkgTabs[next].getAttribute('data-pkg'), true);
      });
    });

    waRadios.forEach(function (radio, index) {
      radio.addEventListener('click', function () {
        selectQuickContact(radio.getAttribute('data-contact'), false);
      });
      radio.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var next = (index + 1) % waRadios.length;
        selectQuickContact(waRadios[next].getAttribute('data-contact'), true);
      });
    });

    var quickAddon = document.getElementById('addon-edit');
    if (quickAddon) {
      quickAddon.addEventListener('change', function () {
        state.editAddon = quickAddon.checked;
        updateQuickPanel(false);
      });
    }

    function syncThumbs() {
      var activePkg = tabList ? tabList.querySelector('[aria-selected="true"]') : null;
      var activeWa = waGroup ? waGroup.querySelector('[aria-checked="true"]') : null;
      positionThumb(tabList, pkgThumb, activePkg);
      positionThumb(waGroup, waThumb, activeWa);
    }

    window.addEventListener('resize', syncThumbs);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(syncThumbs);
      if (tabList) ro.observe(tabList);
      if (waGroup) ro.observe(waGroup);
    }

    // Pastikan ukuran thumb akurat setelah font selesai dimuat
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncThumbs);
    }
    syncThumbs();
    updateQuickPanel(false);

    return { selectPackage: selectPackage };
  }

  function initBookingForm(syncApi) {
    var form = document.getElementById('booking-form');
    if (!form) return;

    var namaInput = document.getElementById('input-nama');
    var lokasiInput = document.getElementById('input-lokasi');
    var tanggalInput = document.getElementById('input-tanggal');
    var paketSelect = document.getElementById('input-paket');
    var catatanInput = document.getElementById('input-catatan');
    var formAddon = document.getElementById('form-addon-edit');
    var recipientInputs = Array.prototype.slice.call(form.querySelectorAll('input[name="recipient"]'));
    var statusEl = document.getElementById('form-status');
    var copyBtn = document.getElementById('copy-message-btn');
    var altBtn = document.getElementById('alt-wa-btn');

    function setStatus(text, isError) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.toggle('is-error', Boolean(isError));
    }

    function setFieldError(inputEl, errId, msg) {
      var errEl = document.getElementById(errId);
      if (inputEl) inputEl.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (errEl) {
        errEl.textContent = msg || '';
        errEl.hidden = !msg;
      }
    }

    function validateRequired() {
      var ok = true;
      if (!namaInput.value.trim()) {
        setFieldError(namaInput, 'err-nama', 'Isi nama Anda terlebih dahulu agar pesan jelas.');
        ok = false;
      } else {
        setFieldError(namaInput, 'err-nama', '');
      }
      if (!lokasiInput.value.trim()) {
        setFieldError(lokasiInput, 'err-lokasi', 'Isi lokasi atau nama desa/kecamatan untuk cek jarak dan zona aman.');
        ok = false;
      } else {
        setFieldError(lokasiInput, 'err-lokasi', '');
      }
      if (!ok) {
        setStatus('Mohon lengkapi nama dan lokasi terlebih dahulu.', true);
        if (!namaInput.value.trim()) namaInput.focus();
        else lokasiInput.focus();
      }
      return ok;
    }

    function openWhatsApp(contactKey) {
      if (!validateRequired()) return;
      var msg = buildBookingMessage({
        pkg: paketSelect.value,
        editAddon: formAddon.checked,
        contactKey: contactKey,
        nama: namaInput.value.trim(),
        lokasi: lokasiInput.value.trim(),
        tanggal: tanggalInput.value.trim(),
        catatan: catatanInput.value.trim()
      });
      var target = CONTACTS[contactKey];
      setStatus('Membuka WhatsApp ke ' + target.name + ' (' + target.display + ')...', false);
      window.open(waUrl(contactKey, msg), '_blank', 'noopener,noreferrer');
    }

    [namaInput, lokasiInput, tanggalInput, catatanInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        if (el === namaInput && el.value.trim()) setFieldError(namaInput, 'err-nama', '');
        if (el === lokasiInput && el.value.trim()) setFieldError(lokasiInput, 'err-lokasi', '');
        updateFormPreview();
      });
    });

    if (paketSelect) {
      paketSelect.addEventListener('change', function () {
        syncApi.selectPackage(paketSelect.value, false);
      });
    }

    if (formAddon) {
      formAddon.addEventListener('change', function () {
        var topAddon = document.getElementById('addon-edit');
        state.editAddon = formAddon.checked;
        if (topAddon) topAddon.checked = formAddon.checked;
        updateQuickPanel(false);
      });
    }

    recipientInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        if (input.checked) {
          state.formContact = input.value;
          updateFormPreview();
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      openWhatsApp(state.formContact);
    });

    if (altBtn) {
      altBtn.addEventListener('click', function () {
        var otherKey = state.formContact === 'nemo' ? 'kartayadi' : 'nemo';
        openWhatsApp(otherKey);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var previewText = (document.getElementById('message-preview') || {}).textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(previewText).then(function () {
            setStatus('Teks pesan berhasil disalin ke clipboard.', false);
          }).catch(function () {
            setStatus('Gagal menyalin otomatis. Anda bisa blok teks pratinjau secara manual.', true);
          });
        } else {
          setStatus('Browser tidak mendukung salin otomatis. Blok teks pratinjau untuk menyalin.', true);
        }
      });
    }
  }

  function initMobileMenu() {
    var btn = document.getElementById('menu-toggle');
    var menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;

    function setOpen(open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      menu.hidden = !open;
    }

    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (btn.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false);
      }
    });
  }

  function initLightbox() {
    var box = document.getElementById('lightbox');
    var img = document.getElementById('lightbox-img');
    var title = document.getElementById('lightbox-title');
    var download = document.getElementById('lightbox-download');
    var closeBtn = document.getElementById('lightbox-close');
    var triggers = document.querySelectorAll('[data-lightbox-src]');
    var lastTrigger = null;

    if (!box || !img || !closeBtn) return;

    function close() {
      box.hidden = true;
      document.body.style.overflow = '';
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        lastTrigger = btn;
        img.src = btn.getAttribute('data-lightbox-src');
        img.alt = btn.getAttribute('data-lightbox-alt') || '';
        if (title) title.textContent = btn.getAttribute('data-lightbox-title') || 'Pratinjau Banner';
        if (download) {
          download.href = btn.getAttribute('data-lightbox-src');
          download.setAttribute('download', btn.getAttribute('data-lightbox-download') || 'banner.jpg');
        }
        box.hidden = false;
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      });
    });

    closeBtn.addEventListener('click', close);
    box.querySelectorAll('[data-close-lightbox]').forEach(function (el) {
      el.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden) close();
    });
  }

  // Pantulan cahaya spekular mengikuti kursor pada perangkat desktop agar tombol terasa seperti lensa kaca
  function initGlassPointerSheen() {
    if (prefersReduced || !window.matchMedia('(hover: hover)').matches) return;
    var items = document.querySelectorAll('.liquid-btn');
    items.forEach(function (el) {
      var raf = null;
      el.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          var rect = el.getBoundingClientRect();
          var x = ((e.clientX - rect.left) / rect.width) * 100;
          var y = ((e.clientY - rect.top) / rect.height) * 100;
          el.style.setProperty('--lx', x.toFixed(1) + '%');
          el.style.setProperty('--ly', y.toFixed(1) + '%');
          raf = null;
        });
      });
    });
  }

  function initScrollReveal() {
    var nodes = document.querySelectorAll('[data-reveal]');
    if (!nodes.length || prefersReduced || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }
    document.documentElement.classList.add('has-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    nodes.forEach(function (n) { io.observe(n); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMobileMenu();
    var syncApi = initTabsAndPickers();
    initBookingForm(syncApi);
    initLightbox();
    initGlassPointerSheen();
    initScrollReveal();
  });
})();
