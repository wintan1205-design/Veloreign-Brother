# Veloreign Brother · Website Komunitas

Website komunitas motor **Veloreign Brother** bergaya koran lama (abu-abu sepia,
pinggiran gosong, tinta pudar). Dibuat dengan [Eleventy](https://www.11ty.dev/),
hasilnya situs statis biasa yang siap dipasang di Netlify.

## Halaman

| Halaman | Alamat | File |
|---|---|---|
| Beranda | `/` | `src/index.njk` |
| Tentang Kami (visi & misi) | `/tentang/` | `src/tentang.njk` |
| Pengurus | `/pengurus/` | `src/pengurus.njk` |
| Anggota | `/anggota/` | `src/anggota.njk` |
| Kegiatan | `/kegiatan/` | `src/kegiatan.njk` |
| Galeri | `/galeri/` | `src/galeri.njk` |
| Kontak & Gabung | `/gabung/` | `src/gabung.njk` |

## Mengganti isi (tanpa menyentuh desain)

Semua tulisan dan foto ada di folder `src/_data/`. Cukup ubah file-file ini:

| File | Isinya |
|---|---|
| `site.json` | Nama, kota, tahun berdiri, **nomor WhatsApp admin** (format `62812…`), alamat, jadwal kopdar, link sosmed, logo |
| `beranda.json` | Berita utama di halaman depan, foto utama |
| `tentang.json` | Sejarah, visi, misi, nilai-nilai |
| `pengurus.json` | Daftar pengurus: nama, jabatan, foto |
| `anggota.json` | Daftar anggota: nama, motor, asal, tahun gabung, foto |
| `kegiatan.json` | Agenda & laporan kegiatan. Tanggal format `TAHUN-BULAN-TANGGAL`. Kegiatan yang belum lewat otomatis tampil sebagai tiket dengan hitung mundur; `"unggulan": true` = tampil di beranda |
| `galeri.json` | Foto galeri: judul, kategori (Touring/Kopdar/Baksos/…), `"besar": true` untuk foto besar |
| `gabung.json` | Iklan baris "Dicari: Saudara Baru", syarat dan langkah gabung |

**Foto:** taruh file foto di `src/img/foto/`, lalu tulis alamatnya, misalnya
`"foto": "/img/foto/ketua.jpg"`. Foto berwarna otomatis jadi hitam-putih sepia di web.
Kalau dikosongkan (`""`), yang tampil kotak tempat foto.

Yang masih isian contoh dan perlu diganti: nomor WhatsApp, nama kota, tahun berdiri,
alamat, sejarah, nama pengurus & anggota, kegiatan (yang berlabel "contoh"), link sosmed.

## Menjalankan di komputer (opsional)

```bash
npm install
npm start        # buka http://localhost:8080
npm run build    # hasil jadi di folder _site/
```

## Hosting

`netlify.toml` sudah disiapkan (build `npm run build`, folder `_site`).
Hubungkan repo ini ke Netlify saat siap tayang. Ke depannya bisa ditambah
panel admin (mis. Decap CMS) yang langsung mengedit file di `src/_data/`.
