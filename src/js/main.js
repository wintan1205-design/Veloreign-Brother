// Veloreign Brother: menu HP, tanggal hari ini, hitung mundur tiket,
// agenda terdekat, saring (anggota/kegiatan/galeri), dan foto layar penuh.
(function () {
  var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var sekarang = new Date();
  var awalHari = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
  function keTanggal(iso) { var p = iso.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function selisihHari(iso) { return Math.round((keTanggal(iso) - awalHari) / 86400000); }

  // Menu (laci) di layar kecil
  var tombol = document.querySelector(".nav-tombol");
  var menu = document.getElementById("nav-menu");
  if (tombol && menu) {
    tombol.addEventListener("click", function () {
      var buka = menu.classList.toggle("buka");
      tombol.setAttribute("aria-expanded", buka ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("buka")) { menu.classList.remove("buka"); tombol.setAttribute("aria-expanded", "false"); tombol.focus(); }
    });
  }

  // Menu bertingkat (Anggota): buka/tutup dengan klik atau sentuh di laptop/tablet
  document.querySelectorAll(".nav-buka-sub").forEach(function (b) {
    var induk = b.parentElement;
    function setel(buka) { induk.classList.toggle("buka", buka); b.setAttribute("aria-expanded", buka ? "true" : "false"); }
    b.addEventListener("click", function (e) { e.stopPropagation(); setel(!induk.classList.contains("buka")); });
    document.addEventListener("click", function (e) { if (!induk.contains(e.target)) setel(false); });
    induk.addEventListener("keydown", function (e) { if (e.key === "Escape" && induk.classList.contains("buka")) { setel(false); b.focus(); e.stopPropagation(); } });
  });

  // Tanggal hari ini
  document.querySelectorAll("[data-hari-ini]").forEach(function (el) {
    el.textContent = HARI[sekarang.getDay()] + ", " + sekarang.getDate() + " " + BULAN[sekarang.getMonth()] + " " + sekarang.getFullYear();
  });

  // Hitung mundur di setiap tiket
  document.querySelectorAll(".tiket[data-tanggal]").forEach(function (tiket) {
    var s = selisihHari(tiket.getAttribute("data-tanggal"));
    var angka = tiket.querySelector("[data-angka]");
    var satuan = tiket.querySelector("[data-satuan]");
    if (s > 0) { angka.textContent = s; satuan.textContent = "hari lagi"; }
    else if (s === 0) { angka.textContent = "Hari"; satuan.textContent = "ini!"; }
    else { angka.textContent = "✓"; satuan.textContent = "selesai"; tiket.classList.add("lewat"); }
  });

  // Hitung mundur real-time menuju anniversary (tiap tahun pada tanggal berdiri, 00:00 WIB)
  function urutan(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function duaDigit(n) { return (n < 10 ? "0" : "") + n; }
  document.querySelectorAll("[data-timer-anniversary]").forEach(function (timer) {
    var p = timer.getAttribute("data-berdiri").split("-").map(Number);
    var el = {
      judul: timer.querySelector("[data-timer-judul]"), kotak: timer.querySelector("[data-timer-kotak]"),
      selamat: timer.querySelector("[data-timer-selamat]"), hari: timer.querySelector("[data-hari]"),
      jam: timer.querySelector("[data-jam]"), menit: timer.querySelector("[data-menit]"), detik: timer.querySelector("[data-detik]")
    };
    function waktuWIB(tahun) { return Date.UTC(tahun, p[1] - 1, p[2], -7); } // 00:00 WIB = 17:00 UTC hari sebelumnya
    function detak() {
      var kini = Date.now();
      var tahun = p[0] + 1;
      while (waktuWIB(tahun) <= kini) tahun++;
      // Hari jadi sedang berlangsung (24 jam pertama): tampilkan ucapan
      var lalu = tahun - 1;
      if (lalu > p[0] && kini - waktuWIB(lalu) < 86400000) {
        el.kotak.hidden = true; el.selamat.hidden = false;
        el.judul.textContent = "Hari Ini " + urutan(lalu - p[0]) + " Anniversary";
        el.selamat.textContent = "Selamat hari jadi ke-" + (lalu - p[0]) + ", Veloreign Brother!";
        return;
      }
      el.kotak.hidden = false; el.selamat.hidden = true;
      var sisa = Math.max(0, Math.floor((waktuWIB(tahun) - kini) / 1000));
      el.judul.textContent = "Menuju " + urutan(tahun - p[0]) + " Anniversary • " + p[2] + " " + BULAN[p[1] - 1] + " " + tahun;
      el.hari.textContent = Math.floor(sisa / 86400);
      el.jam.textContent = duaDigit(Math.floor(sisa % 86400 / 3600));
      el.menit.textContent = duaDigit(Math.floor(sisa % 3600 / 60));
      el.detik.textContent = duaDigit(sisa % 60);
    }
    detak();
    setInterval(detak, 1000);
  });

  // Agenda terdekat: kalau tanggalnya sudah lewat, ganti dengan kartu pengumuman
  document.querySelectorAll("[data-agenda-terdekat]").forEach(function (blok) {
    var tiket = blok.querySelector("[data-tiket-utama]");
    var pengumuman = blok.querySelector("[data-pengumuman]");
    if (tiket && selisihHari(tiket.getAttribute("data-tanggal-agenda")) < 0) {
      tiket.hidden = true;
      if (pengumuman) pengumuman.hidden = false;
    }
  });

  // Kegiatan: agenda yang sudah lewat pindah ke Arsip (terbaru di atas)
  var arsip = document.querySelector("[data-arsip]");
  var daftarArsip = document.querySelector("[data-daftar-arsip]");
  if (arsip && daftarArsip) {
    var lewat = [];
    document.querySelectorAll("[data-daftar-agenda] [data-tanggal-agenda]").forEach(function (a) {
      if (selisihHari(a.getAttribute("data-tanggal-agenda")) < 0) lewat.push(a);
    });
    lewat.reverse().forEach(function (a) { daftarArsip.appendChild(a); });
    arsip.hidden = lewat.length === 0;
    var lain = document.querySelector("[data-agenda-lain]");
    if (lain && !lain.querySelector("[data-tanggal-agenda]")) lain.hidden = true;
  }

  // Tombol saring: data-target menunjuk kelompok elemen (data-kelompok)
  document.querySelectorAll(".filter").forEach(function (grup) {
    var tombolSaring = grup.querySelectorAll(".filter-tombol");
    tombolSaring.forEach(function (b) {
      b.addEventListener("click", function () {
        var pilih = b.getAttribute("data-saring");
        var target = b.getAttribute("data-target");
        tombolSaring.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        var ada = 0;
        document.querySelectorAll('[data-kelompok="' + target + '"]').forEach(function (el) {
          var cocok = pilih === "semua" || el.getAttribute("data-kategori") === pilih;
          el.hidden = !cocok;
          if (cocok && !el.closest("[data-arsip]")) ada++;
        });
        var kosong = document.querySelector('[data-kosong="' + target + '"]');
        if (kosong) kosong.hidden = ada > 0;
      });
    });
  });

  // Foto layar penuh
  var lightbox = document.getElementById("lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    var gambar = lightbox.querySelector("img");
    var ket = lightbox.querySelector(".lightbox-ket");
    document.querySelectorAll(".galeri-buka").forEach(function (b) {
      b.addEventListener("click", function () {
        gambar.src = b.getAttribute("data-src");
        gambar.alt = b.getAttribute("data-ket");
        ket.textContent = b.getAttribute("data-ket");
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox || e.target === gambar) lightbox.close(); });
  }

  // Animasi muncul perlahan saat digulir (fade + naik sedikit, berurutan)
  var gerakPelan = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !gerakPelan) {
    var PILIH = [
      ".bingkai-isi > .bagian", ".bingkai-isi > .strip-identitas",
      ".strip-identitas > div", ".kolom-garis > *", ".grid-bingkai > *", ".nama-baris", ".kolom-cerita",
      ".daftar-budaya > *", ".agenda-terdekat", ".timer-ann", ".info-kotak", ".tujuan li", ".fakta > div",
      ".pengurus", ".anggota", ".jenjang", ".galeri-item", ".agenda", ".sejarah > *", ".footer"
    ].join(",");
    var daftar = Array.prototype.slice.call(document.querySelectorAll(PILIH)).filter(function (el) {
      return !el.closest(".hero");
    });
    // jeda berurutan untuk elemen yang bersebelahan dalam satu wadah
    var hitung = new Map();
    daftar.forEach(function (el) {
      var induk = el.parentElement;
      var i = hitung.get(induk) || 0;
      hitung.set(induk, i + 1);
      el.style.setProperty("--jeda", Math.min(i, 6) * 110 + "ms");
      el.classList.add("muncul");
    });
    var pengamat = new IntersectionObserver(function (entri) {
      entri.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("tampil"); pengamat.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    daftar.forEach(function (el) { pengamat.observe(el); });
  }
  // Formulir Saran, Kritik & Laporan: kolom detail kejadian hanya muncul untuk "Laporan Anggota"
  document.querySelectorAll("[data-formulir-aspirasi]").forEach(function (form) {
    var khusus = form.querySelector("[data-khusus-laporan]");
    var labelPesan = form.querySelector("[data-label-pesan]");
    var kotakPesan = form.querySelector("[data-formulir-pesan]");
    var LABEL = { "Saran": "Isi saran", "Kritik": "Isi kritik", "Laporan Anggota": "Kronologi kejadian" };
    function atur() {
      var pilih = form.querySelector('input[name="jenis"]:checked');
      var laporan = !!(pilih && pilih.hasAttribute("data-jenis-laporan"));
      khusus.hidden = !laporan; khusus.disabled = !laporan;
      labelPesan.textContent = pilih ? (LABEL[pilih.value] || "Isi pesan") : "Isi pesan";
    }
    form.querySelectorAll('input[name="jenis"]').forEach(function (r) { r.addEventListener("change", atur); });
    atur();
    function tampilkan(teks) { kotakPesan.textContent = teks; kotakPesan.hidden = false; }
    form.addEventListener("submit", function (e) {
      var berkas = form.querySelector('input[type="file"]');
      if (berkas && !berkas.disabled && berkas.files[0] && berkas.files[0].size > (+berkas.getAttribute("data-batas-mb")) * 1048576) {
        e.preventDefault(); tampilkan("Ukuran foto bukti terlalu besar. Maksimal " + berkas.getAttribute("data-batas-mb") + " MB."); return;
      }
      // Di halaman preview formulir belum tersambung ke Netlify, jadi pengiriman hanya disimulasikan.
      if (document.documentElement.hasAttribute("data-pratinjau")) {
        e.preventDefault(); tampilkan("Ini masih tampilan preview. Setelah web online di Netlify, pesan ini akan langsung masuk ke pengurus.");
      }
    });
  });
})();
