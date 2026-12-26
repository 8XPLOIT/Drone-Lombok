# Drone Lombok: jasa foto dan video udara

Website satu halaman untuk layanan drone di Lombok (DJI Lito X1). HTML, CSS, dan JavaScript murni, tanpa build.

## Fitur
- Tampilan glassmorphism, hero berlatar drone, mode gelap/terang
- Bahasa Indonesia dan Inggris
- Form pesanan dengan pratinjau dan format WhatsApp (*tebal*, _miring_), terkirim ke admin 082339800565
- Penjelasan peran Pilot, DoP, dan VO
- Tiga banner 9:16 siap unduh
- Meta SEO, data terstruktur, robots.txt; tahun footer otomatis

## Publikasi
1. Push seluruh isi folder ke root repository.
2. Settings > Pages > Deploy from a branch > `main` / root.

## Setelah membeli domain
1. Jalankan `python3 set-domain.py domainanda.com` (membuat canonical, og:image, sitemap.xml, CNAME), lalu commit dan push.
2. Di DNS domain, arahkan A record ke 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153, dan CNAME `www` ke `username.github.io`.
3. Settings > Pages: isi Custom domain, aktifkan Enforce HTTPS.
4. Daftarkan di Google Search Console dan kirim sitemap.xml.
