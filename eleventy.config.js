import yaml from "js-yaml";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

// ---------------------------------------------------------------
//  FOTO OTOMATIS DIKECILKAN SAAT BUILD
//  File asli di src/img/foto/ tetap utuh (boleh upload foto besar
//  langsung dari HP). Saat build, di _site/:
//   - /img/foto/<nama>        -> maks. 1800 px, untuk layar penuh
//   - /img/foto/kecil/<nama>  -> maks. 720 px, untuk kartu & galeri
//  Hasilnya disimpan di .cache/foto supaya build berikutnya cepat.
// ---------------------------------------------------------------
const FOTO_SRC = "src/img/foto";
const UKURAN = { besar: { lebar: 1800, mutu: 80 }, kecil: { lebar: 720, mutu: 74 } };
const FORMAT_FOTO = /\.(jpe?g|png|webp)$/i;

async function kecilkanFoto(outDir) {
  let daftar = [];
  try { daftar = (await fs.readdir(FOTO_SRC)).filter((f) => FORMAT_FOTO.test(f)); } catch { return; }
  const cache = ".cache/foto";
  for (const nama of daftar) {
    const asal = path.join(FOTO_SRC, nama);
    const info = await fs.stat(asal);
    const kunci = `${Math.round(info.mtimeMs)}-${info.size}`;
    for (const [jenis, u] of Object.entries(UKURAN)) {
      const simpan = path.join(cache, jenis, `${kunci}-${nama}`);
      const tujuan = jenis === "besar" ? path.join(outDir, "img/foto", nama) : path.join(outDir, "img/foto/kecil", nama);
      try { await fs.access(simpan); } catch {
        await fs.mkdir(path.dirname(simpan), { recursive: true });
        const olah = sharp(asal).rotate().resize({ width: u.lebar, height: u.lebar, fit: "inside", withoutEnlargement: true });
        const png = /\.png$/i.test(nama);
        await (png ? olah.png({ compressionLevel: 9, palette: true }) : olah.jpeg({ quality: u.mutu, mozjpeg: true })).toFile(simpan);
      }
      await fs.mkdir(path.dirname(tujuan), { recursive: true });
      await fs.copyFile(simpan, tujuan);
    }
  }
}

export default function (eleventyConfig) {
  // File data ditulis dalam YAML (src/data/*.yml) supaya bisa diberi komentar.
  eleventyConfig.addDataExtension("yml,yaml", (isi) => yaml.load(isi));

  eleventyConfig.addPassthroughCopy({ "src/css": "css", "src/js": "js", "src/img": "img" });
  // Alamat web lengkap untuk gambar link WA/IG. Di Netlify otomatis terisi (variabel URL);
  // bisa juga ditimpa lewat "url" di src/data/site.yml.
  eleventyConfig.addGlobalData("alamatWeb", (process.env.URL || "").replace(/\/$/, ""));
  eleventyConfig.on("eleventy.after", async ({ dir }) => { await kecilkanFoto(dir.output); });

  // "/img/foto/a.JPG" -> "/img/foto/kecil/a.JPG" (versi ringan untuk kartu & galeri)
  eleventyConfig.addFilter("kecil", (src) =>
    typeof src === "string" && src.startsWith("/img/foto/") && FORMAT_FOTO.test(src)
      ? src.replace("/img/foto/", "/img/foto/kecil/") : src);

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
