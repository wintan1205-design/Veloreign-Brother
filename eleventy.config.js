import yaml from "js-yaml";

export default function (eleventyConfig) {
  // File data ditulis dalam YAML (src/data/*.yml) supaya bisa diberi komentar.
  eleventyConfig.addDataExtension("yml,yaml", (isi) => yaml.load(isi));

  eleventyConfig.addPassthroughCopy({ "src/css": "css", "src/js": "js", "src/img": "img" });

  const bulan = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const hari = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  const pecah = (iso) => String(iso).split("-").map(Number);

  // "2026-12-27" -> "27 Desember 2026"
  eleventyConfig.addFilter("tanggal", (iso) => {
    if (!iso) return "";
    const [y, m, d] = pecah(iso);
    return `${d} ${bulan[m - 1]} ${y}`;
  });
  // "2026-12-27" -> "Minggu, 27 Desember 2026"
  eleventyConfig.addFilter("tanggalPanjang", (iso) => {
    if (!iso) return "";
    const [y, m, d] = pecah(iso);
    const t = new Date(Date.UTC(y, m - 1, d));
    return `${hari[t.getUTCDay()]}, ${d} ${bulan[m - 1]} ${y}`;
  });
  eleventyConfig.addFilter("tahun", (iso) => pecah(iso)[0]);
  eleventyConfig.addFilter("tahunIni", () => new Date().getFullYear());
  eleventyConfig.addFilter("hariIni", () => {
    const t = new Date();
    return `${hari[t.getDay()]}, ${t.getDate()} ${bulan[t.getMonth()]} ${t.getFullYear()}`;
  });
  // Anniversary berikutnya (pukul 00:00 WIB) dihitung dari tanggal berdiri
  const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };
  eleventyConfig.addFilter("anniversary", (berdiri) => {
    const [y0, m, d] = pecah(berdiri);
    const sekarang = Date.now();
    let y = y0 + 1;
    while (Date.UTC(y, m - 1, d, -7) <= sekarang) y++;
    return { ke: ordinal(y - y0), tahun: y, tanggal: `${d} ${bulan[m - 1]} ${y}` };
  });
  eleventyConfig.addFilter("urutTanggal", (list) =>
    [...(list || [])].sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal))));
  eleventyConfig.addFilter("ambil", (list, n) => (list || []).slice(0, n));
  eleventyConfig.addFilter("dimana", (list, key, val) => (list || []).filter((x) => x[key] === val));
  eleventyConfig.addFilter("cari", (list, key, val) => (list || []).find((x) => x[key] === val));

  return {
    dir: { input: "src", includes: "_includes", data: "data", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
