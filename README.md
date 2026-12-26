# Jasa Foto & Video Drone (GitHub Pages)

Website statis satu halaman (HTML5, CSS3, Vanilla JS) tanpa backend dan tanpa build step. Siap langsung diunggah ke GitHub Pages.

## Fitur Utama

- Konsep visual Opsi 3 (Navy & Brass) dengan tombol bergaya **Apple Liquid Glass** (blur, pinggiran pembias cahaya, dan kilau spekular interaktif).
- **Mode Dark / Light** dengan tombol toggle di header, tersimpan otomatis di browser (`localStorage`). Semua pasangan teks dan latar sudah diverifikasi memenuhi standar kontras WCAG AA.
- **Tab paket interaktif** (Express Rp 150.000, Reguler Rp 250.000, Properti Rp 400.000) dengan indikator kaca bergeser halus serta kalkulator tambahan edit Reels/TikTok (+Rp 75.000).
- **Pilihan dua kontak WhatsApp**: klien dapat memilih menghubungi **Kapten Nemo (DoP/VO - 082339800565)** atau **Kartayadi (Pilot - 085253658140)** dari panel tarif, form pemesanan, profil tim, maupun footer.
- **Form pembuat pesan WhatsApp** lengkap dengan pratinjau langsung, validasi input, dan tombol salin teks.
- **Galeri banner 9:16** (`banner-tarif-9x16.jpg` dan `banner-ketentuan-9x16.jpg`) dengan modal pratinjau dan tombol unduh.
- Responsif untuk layar ponsel, tablet, dan desktop, mendukung navigasi keyboard, serta menghormati pengaturan `prefers-reduced-motion`.

## Struktur File

```text
.
├── .nojekyll
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── main.js
    └── img/
        ├── hero-coastline.jpg
        ├── panorama-lombok.jpg
        ├── detail-bay.jpg
        ├── banner-tarif-9x16.jpg
        └── banner-ketentuan-9x16.jpg
```

## Cara Deploy ke GitHub Pages

1. Buat repository baru di GitHub (contoh: `drone-lombok`).
2. Ekstrak file ZIP ini lalu unggah seluruh isi folder ke root repository (pastikan `index.html` dan `.nojekyll` berada di tingkat paling atas, bukan di dalam subfolder ganda).
   - Lewat Git CLI: `git init`, `git add .`, `git commit -m "Initial deploy"`, lalu push ke branch `main`.
3. Buka tab **Settings** > **Pages** di repository GitHub.
4. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
5. Setelah live, ubah tag `<meta property="og:image">` di `index.html` menjadi URL penuh (contoh: `https://username.github.io/drone-lombok/assets/img/hero-coastline.jpg`) supaya pratinjau gambar muncul saat link dibagikan di WhatsApp.
