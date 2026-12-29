(function () {
  'use strict';

  var CONTACTS = { nemo: { name: 'Admin', display: '082339800565', wa: '6282339800565' } };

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

  function buildBookingMessage(o) {
    var en = document.documentElement.lang === 'en', pkg = PACKAGES[o.pkg] || PACKAGES.reguler;
    function t(a, b) { return en ? b : a; }
    function clean(v) { return String(v || '').replace(/[*_~`]/g, '').replace(/\s*\n\s*/g, ' '); }
    var L = [t('*PESANAN JASA DRONE LOMBOK*', '*DRONE LOMBOK BOOKING*'), ''];
    function row(a, b, v) { L.push('*' + t(a, b) + ':* ' + v); }
    if (o.nama) row('Nama', 'Name', clean(o.nama));
    if (o.lokasi) row('Lokasi', 'Location', clean(o.lokasi));
    if (o.tanggal) row('Tanggal', 'Date', new Date(o.tanggal + 'T00:00').toLocaleDateString(t('id-ID', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }));
    row('Paket', 'Package', t(pkg.title.replace('Paket ', ''), { Reguler: 'Regular', Properti: 'Property' }[pkg.title.replace('Paket ', '')] || 'Express') + ' (' + formatRupiah(pkg.price) + ')');
    row('Edit Reels/Story', 'Reels/Story edit', o.editAddon ? t('Ya, mulai Rp 75.000', 'Yes, from Rp 75.000') : t('Tidak', 'No'));
    row('Estimasi', 'Estimate', (o.editAddon ? t('mulai ', 'from ') : '') + formatRupiah(pkg.price + (o.editAddon ? ADDON_EDIT_PRICE : 0)));
    if (o.catatan) row('Catatan', 'Notes', clean(o.catatan));
    L.push('', t('_Belum termasuk transport. Mohon konfirmasi jadwalnya. Silahkan diskusikan..._', '_Transport not included. Please confirm availability. Lets talk about it..._'));
    return L.join('\n');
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

(function(){
var D={"Pembayaran | Drone Lombok": "Payment | Lombok Drone", "Pembayaran.": "Payment.", "DP 30% sampai 50% untuk mengunci jadwal, pelunasan di lokasi sebelum file dipindahkan.": "A 30% to 50% deposit locks your schedule; pay the balance on site before files are transferred.", "Kirim lewat aplikasi DANA.": "Send with the DANA app.", "Transfer ke rekening BCA.": "Transfer to the BCA account.", "Kirim ke alamat email PayPal ini.": "Send to this PayPal email.", "Tunai": "Cash", "Bayar langsung kepada tim di lokasi.": "Pay the crew on site.", "Kode QRIS untuk pembayaran": "QRIS payment code", "Simpan atau screenshot, lalu pindai dari aplikasi bank atau e-wallet.": "Save or screenshot it, then scan with your bank or e-wallet app.", "Buka gambar QRIS": "Open QRIS image", "Salin": "Copy", "Tersalin.": "Copied.", "Sebelum mentransfer, konfirmasi nominal dan nama penerima ke": "Before transferring, confirm the amount and recipient name with", ". Setelah membayar, kirim bukti transfernya.": ". After paying, send us the receipt.", "Lihat detail pembayaran": "See payment details", "Pembayaran: BCA, QRIS, DANA, PayPal, Cash": "Payment: BCA, QRIS, DANA, PayPal, Cash", "Portfolio Drone Lombok | Foto & Video Udara": "Lombok Drone Portfolio | Aerial Photo & Video", "Portfolio udara Lombok.": "Lombok aerial portfolio.", "Pilihan foto dari penerbangan di Lombok. Ketuk foto untuk melihatnya utuh.": "Selected shots from flights over Lombok. Tap a photo to see it in full.", "Ikuti karya terbaru kami.": "Follow our latest work.", "Lihat di Instagram": "View on Instagram", "Buka profil": "Open profile", "Karya lainnya": "More work", "Cek lahan": "Land checks", "Promosi usaha": "Business promos", "Properti": "Property", "Video terbaru Kartayadi Mandalika": "Latest videos from Kartayadi Mandalika", "Persawahan dan perbukitan, Sengkol": "Rice fields and hills, Sengkol", "Tampak atas taman melingkar": "Top view of a circular park", "Permukiman beratap alang-alang": "Thatched-roof neighbourhood", "Kompleks gedung di kaki bukit": "Building complex at the foot of a hill", "Taman kota dengan latar laut": "City park with the sea behind", "Kawasan pendidikan dan permukiman": "School area and neighbourhood", "Petak sawah dari udara": "Rice plots from above", "Permukiman menghadap laut": "Neighbourhood facing the sea", "Pesan Jadwal Sekarang": "Book Your Schedule Now", "Pesan Drone Lombok | Form Pemesanan": "Book a Lombok Drone | Booking Form", "Tarif": "Rates", "Tim & Gear": "Crew & Gear", "Ketentuan": "Terms", "Banner": "Banners", "Pesan": "Book", "Terang": "Light", "Gelap": "Dark", "Menu": "Menu", "Tarif Paket": "Package rates", "Tim & Perangkat": "Crew & Gear", "Ketentuan Layanan": "Service terms", "Banner Promosi": "Promotional Banners", "Form Pemesanan & WhatsApp": "Booking form", "Jasa foto dan video drone.": "Drone photo and video services.", "Dokumentasi udara dengan tim dua orang: Kartayadi sebagai Pilot dan Kapten Nemo sebagai DoP/VO. Menggunakan DJI Lito X1 beresolusi 4K HDR 48MP dengan radius terbang maksimal 3 km dari titik take-off.": "Aerial coverage by a two-person crew: Kartayadi as Pilot and Kapten Nemo as DoP/VO. Shot on the DJI Lito X1 in 4K HDR and 48MP, within 3 km of the take-off point.", "Pilih paket": "Choose a package", "Hubungi WhatsApp": "Contact on WhatsApp", "Harga mulai": "Starting price", "Radius terbang": "Flight radius", "Maks. 3 km": "Max. 3 km", "Pembayaran": "Payment", "Pilih paket sesuai kebutuhan lokasi.": "Pick the package that fits your site.", "Semua paket sudah termasuk foto dan video, file mentah, file pilihan, serta klip highlight tanpa edit. Biaya transportasi tim dikonfirmasi terpisah sesuai jarak lokasi.": "Every package includes photos, video, raw files, selected files and unedited highlight clips. Crew transport is confirmed separately by distance.", "Kebutuhan yang dicakup": "Good for", "Yang Anda terima": "What you get", "Tambahan edit video Reels/Story": "Reels/Story edit add-on", "30 sampai 60 detik, musik dan penyesuaian warna standar.": "30 to 60 seconds with music and standard colour grading.", "Estimasi tarif paket": "Package estimate", "Estimasi mulai (dengan edit)": "Starting estimate (with edit)", "Belum termasuk transport tim jika diperlukan": "Crew transport not included", "Pesan ke Admin": "Book with Admin", "Isi detail lokasi & tanggal dulu": "Add location and date first", "Metode pembayaran:": "Payment methods:", "Paket Express": "Express package", "Paket Reguler": "Regular package", "Paket Properti": "Property package", "Cocok untuk dokumentasi cepat cek tanah, kavling, foto tampak atas bangunan, serta sesi personal atau grup.": "For quick land and plot checks, rooftop views, and personal or group shoots.", "Cocok untuk promosi UMKM, kafe, villa atau homestay, serta lokasi wisata dan destinasi lokal.": "For small businesses, cafés, villas, homestays and tourist spots.", "Cocok untuk pemasaran perumahan atau lahan luas, company profile, usaha, serta event atau wedding simpel.": "For housing or land marketing, company profiles, events or simple weddings.", "Cek tanah dan batas kavling": "Land and plot boundary checks", "Tampak atas rumah, warung, toko, atau konter": "Top views of houses, stalls and shops", "Dokumentasi personal dan grup": "Personal and group coverage", "Promosi UMKM dan tempat usaha": "Small business promotion", "Kafe, restoran, villa, atau homestay": "Cafés, restaurants, villas or homestays", "Lokasi wisata dan destinasi terbuka": "Tourist sites and open destinations", "Pemasaran perumahan dan lahan": "Housing and land marketing", "Company profile dan dokumentasi usaha": "Company profiles", "Event komunitas atau wedding simpel": "Community events or simple weddings", "Pengambilan foto dan video udara": "Aerial photo and video capture", "Seluruh file mentah hasil rekaman": "All raw footage", "File pilihan dan klip highlight (tanpa edit)": "Selected files and unedited highlights", "Dua orang setiap sesi terbang.": "Two people on every flight.", "Satu fokus mengendalikan drone, satu fokus mengarahkan sudut pengambilan gambar dan memantau area sekitar. Cek jadwal cukup lewat WhatsApp Admin.": "One flies the drone, one directs the shot and watches the area. Check availability with Admin on WhatsApp.", "DoP (Director of Photography) menentukan sudut, komposisi, cahaya, dan gerak kamera. VO (Visual Observer) mengawasi drone dan sekitarnya dengan mata langsung, lalu memperingatkan pilot soal rintangan. VO di sini bukan voice over.": "The DoP (Director of Photography) decides angle, composition, light and camera movement. The VO (Visual Observer) watches the drone and its surroundings by eye and warns the pilot about obstacles. VO here does not mean voice-over.", "Pengoperasian penerbangan, keselamatan udara, dan pengecekan zona aman.": "Flight operation, air safety and airspace checks.", "Sensor kamera": "Camera sensor", "1/1.3 inci CMOS 48 MP, f/1.7": "1/1.3-inch 48 MP CMOS, f/1.7", "Resolusi video": "Video", "Profil warna": "Colour profile", "Sensor rintangan": "Obstacle sensing", "Omnidirectional dan LiDAR depan": "Omnidirectional and front LiDAR", "Waktu terbang": "Flight time", "23 menit tipikal, maks. 36 menit": "23 min typical, max. 36 min", "Ketahanan angin": "Wind resistance", "Aturan kerja yang jelas sebelum terbang.": "Clear terms before we fly.", "Semua poin ini juga tercantum pada banner informasi agar Anda dan tim punya acuan yang sama sejak awal.": "The same points appear on the info banner so we share one reference.", "File & edit video": "Files and editing", "Setiap paket mencakup foto dan video, file mentah, file pilihan, serta klip highlight tanpa edit. Tambahan edit video Reels/Story berdurasi 30 sampai 60 detik (musik dan penyesuaian warna standar) mulai Rp 75.000.": "Each package includes photos, video, raw and selected files and unedited highlights. A 30 to 60 second Reels/Story edit starts at Rp 75.000.", "Radius terbang 3 km": "3 km flight radius", "Batas radius maksimal 3 km adalah jarak terbang drone dari titik take-off di lokasi klien, bukan jarak tempuh perjalanan tim menuju lokasi.": "The 3 km limit is drone flight distance from take-off, not the crew's travel distance.", "Transportasi tim terpisah": "Transport charged separately", "Biaya transportasi tim menuju titik pemotretan atau perekaman dikonfirmasi terpisah melalui WhatsApp sesuai jarak lokasi.": "Crew transport is confirmed on WhatsApp according to distance.", "Cuaca, sinyal, dan zona aman": "Weather, signal and airspace", "Jadwal terbang menyesuaikan cuaca, kekuatan sinyal, serta aturan zona aman (termasuk area sekitar bandara dan kawasan terbatas). Reschedule gratis bila hujan atau angin kencang.": "Flights depend on weather, signal and airspace rules, including airports and restricted areas. Free reschedule for rain or strong wind.", "DP & pengiriman file": "Deposit and delivery", "Booking jadwal dengan DP 30% sampai 50%. Pelunasan dilakukan di lokasi sebelum seluruh file dipindahkan via Google Drive atau langsung ke ponsel Anda.": "Book with a 30% to 50% deposit. Pay the balance on site before files move to Google Drive or your phone.", "Metode pembayaran": "Payment methods", "Pembayaran tersedia melalui transfer BCA, QRIS, DANA, atau tunai (cash). Detail pembayaran diberikan langsung saat konfirmasi jadwal via WhatsApp.": "Pay by BCA transfer, QRIS, DANA or cash. Details are sent when your schedule is confirmed.", "Banner informasi ukuran 9:16.": "9:16 information banners.", "Ketuk salah satu poster untuk memperbesar tampilan atau mengunduhnya langsung guna dibagikan lewat WhatsApp Status dan Instagram Story.": "Tap a poster to enlarge it, or download it for WhatsApp Status and Instagram Stories.", "Daftar tarif paket": "Package rates", "Informasi & ketentuan": "Information and terms", "Banner promosi": "Promo banner", "Unduh": "Download", "Tutup": "Close", "Kirim pesanan ke WhatsApp Admin.": "Send your booking to Admin on WhatsApp.", "Lengkapi data singkat, pesannya tersusun otomatis dengan format WhatsApp.": "Fill in a few details and the message is formatted for WhatsApp.", "Pratinjau pesan": "Message preview", "Salin teks": "Copy text", "Nama Anda": "Your name", "Lokasi / desa / kecamatan": "Location / village / district", "Rencana tanggal (opsional)": "Planned date (optional)", "Paket": "Package", "Kebutuhan / objek (opsional)": "Needs / subject (optional)", "Sertakan edit video Reels/Story": "Include a Reels/Story edit", "Mulai Rp 75.000 (30-60 detik, musik & warna)": "From Rp 75.000 (30-60 s, music and colour)", "Kirim ke Admin": "Send to Admin", "Tim dua orang menggunakan DJI Lito X1. Radius terbang maks. 3 km dari titik take-off. Biaya transportasi tim dikonfirmasi terpisah.": "Two-person crew with the DJI Lito X1. Max. 3 km from take-off. Crew transport is confirmed separately.", "Jasa Foto & Video Drone": "Drone Photo & Video Services", "Isi nama Anda terlebih dahulu agar pesan jelas.": "Enter your name first.", "Isi lokasi atau nama desa/kecamatan untuk cek jarak dan zona aman.": "Enter the location so we can check distance and airspace.", "Mohon lengkapi nama dan lokasi terlebih dahulu.": "Please fill in your name and location.", "Teks pesan berhasil disalin ke clipboard.": "Message copied.", "Lewati ke konten utama": "Skip to main content", "Reguler": "Regular", "Properti": "Property", "Reguler (Rp 250.000)": "Regular (Rp 250.000)", "Properti (Rp 400.000)": "Property (Rp 400.000)", "DoP (Director of Photography) menentukan sudut, komposisi, cahaya, dan gerak kamera. VO (Visual Observer) mengawasi drone dan sekitarnya dengan mata langsung, lalu memperingatkan pilot soal rintangan.": "The DoP (Director of Photography) decides angle, composition, light and camera movement. The VO (Visual Observer) watches the drone and its surroundings by eye and warns the pilot about obstacles.", "4K/60fps HDR, 4K/100fps, vertikal 2.7K": "4K/60fps HDR, 4K/100fps, 2.7K vertical", "Maks. 10,7 m/s (bobot < 249 g)": "Max. 10.7 m/s (weight under 249 g)", "Banner infografis layanan.": "Service info banners.", "Format 9:16 (756 x 1344 px)": "9:16 format (756 x 1344 px)", "Lengkapi data singkat, pesannya tersusun otomatis dengan format WhatsApp. Kami akan mengonfirmasi jadwal Anda lewat WhatsApp.": "Fill in a few details and the message is formatted for WhatsApp. We will confirm your schedule on WhatsApp.", "Tim dua orang, Pilot dan DoP/VO, menggunakan DJI Lito X1. Radius terbang maks. 3 km dari titik take-off. Biaya transportasi tim dikonfirmasi terpisah dan bisa didiskusikan terlebih dahulu.": "A two-person crew, Pilot and DoP/VO, using the DJI Lito X1. Max. 3 km from take-off. Crew transport is confirmed separately and can be discussed first.", "Pembayaran: BCA, QRIS, DANA, Cash": "Payment: BCA, QRIS, DANA, Cash", "Lombok Tengah, NTB": "Central Lombok, West Nusa Tenggara", "Pratinjau Banner": "Banner preview", "Banner 1: Daftar Tarif Paket": "Banner 1: Package rates", "Banner 2: Informasi & Ketentuan": "Banner 2: Information and terms", "Banner 3: Promosi": "Banner 3: Promo", "Beranda Jasa Foto dan Video Drone": "Drone photo and video services, home", "Navigasi utama": "Main navigation", "Navigasi seluler": "Mobile navigation", "Aktifkan mode terang": "Switch to light mode", "Aktifkan mode gelap": "Switch to dark mode", "Ganti mode tampilan": "Change display mode", "Buka menu navigasi": "Open menu", "Tutup menu navigasi": "Close menu", "Pilihan paket jasa drone": "Drone service packages", "Ilustrasi bentang alam pesisir Lombok": "Lombok coastal landscape", "Panorama perbukitan dan teluk pantai di Lombok dilihat dari udara": "Aerial view of Lombok hills and bays", "Drone yang sedang terbang di atas pesisir, ilustrasi DJI Lito X1": "Drone flying over the coast, DJI Lito X1 illustration", "Banner vertikal daftar tarif paket Express, Reguler, dan Properti": "Vertical price banner for Express, Regular and Property packages", "Banner vertikal informasi file, radius terbang, booking, dan metode pembayaran": "Vertical banner about files, flight radius, booking and payment", "Contoh: Raka Pratama": "Example: Raka Pratama", "Contoh: Kuta Mandalika, Pujut": "Example: Kuta Mandalika, Pujut", "Contoh: Foto dan video area vila saat pagi hari untuk promosi Instagram.": "Example: Morning photos and video of a villa for Instagram.", "Kembali ke atas": "Back to top", "Tutup pratinjau": "Close preview", "Jasa Foto & Video Drone Lombok | Kapten Nemo & Kartayadi": "Lombok Drone Photo & Video | Kapten Nemo & Kartayadi", "Pesan Sekarang": "Book Now", "Drone Lombok": "Lombok Drone", "Drone Lombok | Jasa Foto & Video Drone": "Lombok Drone | Drone Photo & Video"},root=document.documentElement,btn=document.getElementById('lang');
function get(){try{return localStorage.getItem('drone_lombok_lang')}catch(e){return null}}
function attrs(){var en=root.lang==='en',K=['placeholder','aria-label','alt','title','data-lightbox-title','data-lightbox-alt'];
document.querySelectorAll('[placeholder],[aria-label],[alt],[title],[data-lightbox-title]').forEach(function(e){K.forEach(function(k){var v=e.getAttribute(k);if(v===null)return;var s=e._a||(e._a={}),c=s[k];
if(!c||(v!==c[0]&&v!==c[1]))c=s[k]=[v,D.hasOwnProperty(v)?D[v]:v];var to=en?c[1]:c[0];if(v!==to)e.setAttribute(k,to)})})}
var T=document.title;
function walk(){attrs();document.title=root.lang==='en'&&D[T]||T;var en=root.lang==='en',w=document.createTreeWalker(document.body,4),n;
while((n=w.nextNode())){if(n.parentNode.closest('pre,script,#lang'))continue;var v=n.nodeValue;
if(v!==n._id&&v!==n._en){n._id=v;var k=v.replace(/\s+/g,' ').trim();n._en=D.hasOwnProperty(k)?v.replace(v.trim(),function(){return D[k]}):v}
var to=en?n._en:n._id;if(v!==to)n.nodeValue=to}}
function set(l){root.lang=l;btn.querySelector('.lang-code').textContent=l==='en'?'ID':'EN';try{localStorage.setItem('drone_lombok_lang',l)}catch(e){}walk();var nm=document.getElementById('input-nama');if(nm)nm.dispatchEvent(new Event('input'))}
document.addEventListener('DOMContentLoaded',function(){document.getElementById('year').textContent=new Date().getFullYear();
btn.onclick=function(){set(root.lang==='en'?'id':'en')};
new MutationObserver(walk).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','alt','title']});
if(get()==='en')set('en')})})();

document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('to-top');
function f(){b.classList.toggle('show',window.scrollY>500)}addEventListener('scroll',f,{passive:true});f();
b.onclick=function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}});

document.addEventListener('DOMContentLoaded',function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,head=document.querySelector('.site-header'),links=[].slice.call(document.querySelectorAll('.desktop-nav a'));
var bar=document.createElement('span');bar.className='scroll-bar';bar.setAttribute('aria-hidden','true');document.querySelector('.nav-shell').appendChild(bar);
function onScroll(){var y=scrollY,max=document.documentElement.scrollHeight-innerHeight,cur='';
head.classList.toggle('is-scrolled',y>24);bar.style.transform='scaleX('+(max>0?y/max:0)+')';
links.forEach(function(a){var k=a.getAttribute('href'),s=k.charAt(0)==='#'&&document.querySelector(k);if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=a});
links.forEach(function(a){a.classList.toggle('is-current',a===cur)})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if(reduce)return;
document.addEventListener('pointerdown',function(e){var t=e.target.closest('.liquid-btn,.seg-tab,.desktop-nav a,.mobile-nav a,.to-top');if(!t)return;
var r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,i=document.createElement('i');i.className='ripple';i.setAttribute('aria-hidden','true');
i.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
t.appendChild(i);setTimeout(function(){i.remove()},650)})});

document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var t=b.getAttribute('data-copy'),s=document.getElementById('pay-status');
function ok(){s.textContent='Tersalin.';b.querySelector('.btn-content').textContent='\u2713';setTimeout(function(){b.querySelector('.btn-content').textContent='Salin';s.textContent=''},1600)}
function old(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var r=document.execCommand('copy');a.remove();if(r)ok()}
navigator.clipboard?navigator.clipboard.writeText(t).then(ok,old):old()});

document.addEventListener('DOMContentLoaded',function(){
if(!/^(portfolio|payment)$/.test(document.body.getAttribute('data-page')||''))return;
var items=document.querySelectorAll('.shot,.video-frame,.pf-title,.ig-card,.social-strip,.pay-card,.pay-note');
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
var io=new IntersectionObserver(function(list){var n=0;list.forEach(function(x){if(!x.isIntersecting)return;x.target.style.setProperty('--d',(n++*.09)+'s');x.target.classList.add('in');io.unobserve(x.target);
setTimeout(function(){x.target.classList.remove('rv','in')},1600)})},{threshold:.12});
items.forEach(function(el){el.classList.add('rv');io.observe(el)})}
var held=null;function free(){if(held){held.classList.remove('held');held=null}}
document.addEventListener('pointerdown',function(e){free();held=e.target.closest('.shot,.ig-card,.pay-card');if(held)held.classList.add('held')});
['pointerup','pointercancel','dragstart'].forEach(function(t){document.addEventListener(t,free)})});
