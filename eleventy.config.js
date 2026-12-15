export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "css", "src/js": "js", "src/img": "img" });

  const bulan = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const hari = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];

  // "2026-12-27" -> "27 Desember 2026"
  eleventyConfig.addFilter("tanggal", (iso) => {
    if (!iso) return "";
    const [y, m, d] = String(iso).split("-").map(Number);
    return `${d} ${bulan[m - 1]} ${y}`;
  });
  // "2026-12-27" -> "Minggu, 27 Desember 2026"
  eleventyConfig.addFilter("tanggalPanjang", (iso) => {
    if (!iso) return "";
    const [y, m, d] = String(iso).split("-").map(Number);
    const t = new Date(Date.UTC(y, m - 1, d));
    return `${hari[t.getUTCDay()]}, ${d} ${bulan[m - 1]} ${y}`;
  });
  eleventyConfig.addFilter("hariIni", () => {
    const t = new Date();
    return `${hari[t.getDay()]}, ${t.getDate()} ${bulan[t.getMonth()]}`.toUpperCase();
  });
  // Kegiatan yang tanggalnya belum lewat / sudah lewat (dibandingkan saat build;
  // hitung mundur di browser tetap pakai jam pengunjung).
  const hariIniISO = () => new Date().toISOString().slice(0, 10);
  eleventyConfig.addFilter("akanDatang", (list) =>
    (list || []).filter((k) => k.tanggal >= hariIniISO()).sort((a, b) => a.tanggal.localeCompare(b.tanggal)));
  eleventyConfig.addFilter("sudahLewat", (list) =>
    (list || []).filter((k) => k.tanggal < hariIniISO()).sort((a, b) => b.tanggal.localeCompare(a.tanggal)));
  eleventyConfig.addFilter("waLink", (nomor, pesan) =>
    `https://wa.me/${String(nomor).replace(/\D/g, "")}${pesan ? "?text=" + encodeURIComponent(pesan) : ""}`);
  eleventyConfig.addFilter("ambil", (list, n) => (list || []).slice(0, n));
  eleventyConfig.addFilter("sambung", (a, b) => [...(a || []), ...(b || [])]);
  eleventyConfig.addFilter("nomor", (n) => String(n).padStart(3, "0"));
  eleventyConfig.addFilter("unik", (list, key) => [...new Set((list || []).map((x) => x[key]).filter(Boolean))]);

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
