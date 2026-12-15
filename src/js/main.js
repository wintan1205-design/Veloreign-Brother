// Veloreign Brother: menu HP, tanggal hari ini, hitung mundur tiket,
// saring galeri, perbesar foto, dan cari anggota.
(function () {
  var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  // Menu di layar kecil
  var tombol = document.querySelector(".nav-tombol");
  var menu = document.getElementById("nav-menu");
  if (tombol && menu) {
    tombol.addEventListener("click", function () {
      var buka = menu.classList.toggle("buka");
      tombol.setAttribute("aria-expanded", buka ? "true" : "false");
    });
  }

  // Tanggal di kepala koran
  var sekarang = new Date();
  document.querySelectorAll("[data-hari-ini]").forEach(function (el) {
    el.textContent = (HARI[sekarang.getDay()] + ", " + sekarang.getDate() + " " + BULAN[sekarang.getMonth()]).toUpperCase();
  });

  // Hitung mundur di tiket kegiatan
  var awalHari = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
  document.querySelectorAll(".tiket[data-tanggal]").forEach(function (tiket) {
    var p = tiket.getAttribute("data-tanggal").split("-").map(Number);
    var hariH = new Date(p[0], p[1] - 1, p[2]);
    var selisih = Math.round((hariH - awalHari) / 86400000);
    var angka = tiket.querySelector("[data-angka]");
    var satuan = tiket.querySelector("[data-satuan]");
    if (selisih > 0) { angka.textContent = selisih; satuan.textContent = "hari lagi"; }
    else if (selisih === 0) { angka.textContent = "Hari"; satuan.textContent = "ini!"; }
    else { angka.textContent = "✓"; satuan.textContent = "sudah lewat"; }
  });

  // Saring galeri per kategori
  var filterTombol = document.querySelectorAll(".filter-tombol");
  filterTombol.forEach(function (b) {
    b.addEventListener("click", function () {
      var pilih = b.getAttribute("data-filter");
      filterTombol.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      document.querySelectorAll("[data-galeri] .galeri-item").forEach(function (item) {
        item.hidden = !(pilih === "semua" || item.getAttribute("data-kategori") === pilih);
      });
    });
  });

  // Perbesar foto galeri
  var lightbox = document.getElementById("lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    document.querySelectorAll(".galeri-buka").forEach(function (b) {
      b.addEventListener("click", function () {
        lightbox.querySelector("img").src = b.getAttribute("data-src");
        lightbox.querySelector("img").alt = b.getAttribute("data-ket");
        lightbox.querySelector(".lightbox-ket").textContent = b.getAttribute("data-ket");
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });
  }

  // Cari anggota
  var cari = document.querySelector("[data-cari-anggota]");
  if (cari) {
    var kosong = document.querySelector("[data-anggota-kosong]");
    cari.addEventListener("input", function () {
      var q = cari.value.trim().toLowerCase();
      var ada = 0;
      document.querySelectorAll("[data-daftar-anggota] .anggota").forEach(function (a) {
        var cocok = !q || a.getAttribute("data-teks").indexOf(q) !== -1;
        a.hidden = !cocok;
        if (cocok) ada++;
      });
      if (kosong) kosong.hidden = ada > 0;
    });
  }
})();
