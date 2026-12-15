# Veloreign Brother · Website Resmi

Website klub motor **Veloreign Brother** (Mother Chapter Kota Batam, est. 15 Februari 2026)
bergaya koran broadsheet klasik: kertas abu-abu sepia dengan pinggiran gosong,
kepala koran hitam arang dengan logo resmi. Semua foto tampil **berwarna asli**.

Dibuat dengan [Eleventy](https://www.11ty.dev/); hasilnya situs statis biasa yang siap dipasang di Netlify.

## Halaman

| Halaman | Alamat | File tampilan |
|---|---|---|
| Beranda | `/` | `src/index.njk` |
| Tentang | `/tentang/` | `src/tentang.njk` |
| Pengurus | `/pengurus/` | `src/pengurus.njk` |
| Anggota | `/anggota/` | `src/anggota.njk` |
| Kegiatan | `/kegiatan/` | `src/kegiatan.njk` |
| Galeri | `/galeri/` | `src/galeri.njk` |

## Mengganti isi (tanpa menyentuh desain)

Semua isi ada di folder **`src/data/`** dalam format YAML. Tiap file punya komentar
(baris diawali `#`) yang menjelaskan cara mengisinya.

| File | Isinya |
|---|---|
| `site.yml` | Nama klub, chapter, tanggal berdiri, basecamp, nilai inti, logo, media sosial |
| `beranda.yml` | Judul besar, paragraf pengantar, foto utama |
| `tentang.yml` | Sejarah, filosofi nama, filosofi lambang, tujuan komunitas |
| `pengurus.yml` | Jabatan, nama, dan foto pengurus |
| `anggota.yml` | Tiga jenjang (Life Member, Prospect, Cavelo) dan daftar anggota |
| `kegiatan.yml` | Budaya kegiatan, `upcomingEvent` (acara terdekat, `null` = belum ada jadwal), pengumuman, agenda lain |
| `galeri.yml` | Kategori dan daftar foto galeri |

Aturan singkat YAML: ganti teks di sebelah kanan tanda `:`, jaga jarak spasi di depan baris
tetap sama, dan tanggal ditulis `"TAHUN-BULAN-TANGGAL"`.

**Foto:** taruh file di `src/img/foto/`, lalu tulis alamatnya, misalnya `foto: /img/foto/ketua.jpg`.
Kalau dikosongkan (`""`), tampil kotak "Foto menyusul".

**Agenda:** isi `upcomingEvent` di `kegiatan.yml` untuk menampilkan tiket hitung mundur di beranda; selama `null`, tampil kartu "Belum Ada Jadwal Event Terdekat". Agenda lain yang tanggalnya sudah lewat otomatis pindah ke "Arsip Kegiatan".

## Menjalankan di komputer (opsional)

```bash
npm install
npm start        # buka http://localhost:8080
npm run build    # hasil jadi di folder _site/
```

## Hosting

`netlify.toml` sudah disiapkan (build `npm run build`, folder `_site`).
Hubungkan repo ini ke Netlify saat siap tayang.
