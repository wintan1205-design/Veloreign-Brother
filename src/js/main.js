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
      ".daftar-budaya > *", ".agenda-terdekat", ".info-kotak", ".tujuan li", ".fakta > div",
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
})();
