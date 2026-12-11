// ===== DATA =====
// WA = nomor WhatsApp florist (format internasional); $ = pintasan document.querySelector
const WA = "62895328483971",
  $ = (s) => document.querySelector(s);
// N = semua jenis bunga (urutan = urutan skor di AC/PN)
const N = ["Hydrangea", "Tulip", "Daisy", "Rose", "Lily", "Sunflower"];
// Harga per tangkai (Rp)
const P = { Hydrangea: 30000, Tulip: 25000, Daisy: 7500, Rose: 14000, Lily: 27500, Sunflower: 15000 };
// Pilihan warna yang tersedia untuk tiap jenis bunga
const COL = {
  Hydrangea: ["biru", "pink", "putih", "ungu"],
  Tulip: ["merah", "pink", "kuning", "putih", "ungu"],
  Daisy: ["putih", "kuning", "pink"],
  Rose: ["merah", "pink", "putih", "kuning", "peach"],
  Lily: ["putih", "pink", "oranye"],
  Sunflower: ["kuning"],
};
// Kode warna hex untuk menggambar ilustrasi buket
const HEX = { merah: "#C0392B", putih: "#FBF8F0", pink: "#E8779F", kuning: "#F2C230", biru: "#5B8FD6", ungu: "#8E6BC0", peach: "#F4A98A", oranye: "#F08A24" };
// Skor kecocokan (1-5) tiap bunga untuk ACARA, urutan mengikuti N
const AC = {
  Anniversary: [3, 5, 2, 5, 3, 2],
  "Ulang tahun": [4, 4, 5, 4, 3, 5],
  Wisuda: [3, 4, 4, 3, 2, 5],
  "Terima kasih": [5, 4, 4, 3, 3, 4],
  "Duka cita": [3, 1, 2, 3, 5, 1],
  "Get well soon": [3, 3, 5, 3, 2, 5],
};
// Skor kecocokan (1-5) tiap bunga untuk PENERIMA, urutan mengikuti N
const PN = { Pasangan: [3, 5, 2, 5, 3, 2], "Ibu atau orang tua": [5, 4, 3, 4, 4, 3], Sahabat: [4, 3, 5, 2, 2, 5], "Rekan kerja": [4, 4, 3, 3, 4, 3] };
// W = bobot metode SAW (acara 40%, penerima 30%, budget 30%); rp = format Rupiah; opt = buat <option>
const W = { a: 0.4, p: 0.3, b: 0.3 },
  rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID"),
  opt = (a, sel) => a.map((x) => `<option${x == sel ? " selected" : ""}>${x}</option>`).join("");
// State: pilihan buket aktif (sel), rekomendasi terakhir (lastRec), nama buket terakhir (lastName)
let sel = null,
  lastRec = null,
  lastName = "";
// ===== ILUSTRASI =====
// art: gambar SVG buket dari daftar bunga {n: nama, c: warna, q: jumlah}
function art(l) {
  const fo = l.filter((x) => x.n != "Daisy" && x.q > 0),
    ds = l.filter((x) => x.n == "Daisy" && x.q > 0);
  const pos = [
    [100, 70],
    [62, 92],
    [138, 92],
    [100, 104],
    [78, 60],
    [122, 60],
  ];
  let s = '<svg viewBox="0 0 200 220" role="img" aria-label="Ilustrasi buket">';
  s +=
    '<g stroke="#3E8440" stroke-width="3" stroke-linecap="round">' +
    pos.map((p) => `<line x1="100" y1="205" x2="${p[0]}" y2="${p[1]}"/>`).join("") +
    "</g>";
  if (ds.length)
    [
      [40, 112],
      [160, 112],
      [52, 140],
      [148, 140],
    ].forEach((p, i) => {
      const d = ds[i % ds.length];
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="12" fill="${HEX[d.c]}" stroke="#00000040"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#EFB521"/>`;
    });
  if (fo.length)
    pos.forEach((p, i) => {
      const f = fo[i % fo.length];
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="20" fill="${HEX[f.c]}" stroke="#00000040"/><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#00000026"/>`;
    });
  return s + '<path d="M55 150L145 150L116 214L84 214Z" fill="#EFACA5" stroke="#3E8440" stroke-width="2"/></svg>';
}
// ===== KATALOG & PERHITUNGAN =====
// CB = katalog buket siap pesan per acara: [nama buket, "Bunga warna jumlah, ..."]
const CB = {
  Anniversary: [
    ["Eternal Red", "Rose merah 10, Daisy putih 5"],
    ["Rosy Waltz", "Rose merah 7, Tulip pink 4, Daisy putih 4"],
    ["Crimson Vow", "Tulip merah 6, Rose putih 5, Daisy putih 4"],
    ["Forever Garden", "Rose merah 6, Lily putih 3, Tulip pink 3, Daisy putih 3"],
    ["Red Devotion", "Rose merah 15"],
  ],
  "Ulang tahun": [
    ["Pink Confetti", "Rose pink 10, Daisy kuning 5"],
    ["Sunny Blush", "Tulip kuning 6, Rose pink 5, Daisy putih 4"],
    ["Happy Sunbeam", "Sunflower kuning 6, Lily pink 4, Daisy pink 5"],
    ["Party Bloom", "Rose pink 5, Tulip kuning 4, Sunflower kuning 3, Daisy putih 3"],
    ["Pure Pink", "Rose pink 15"],
  ],
  Wisuda: [
    ["Golden Graduate", "Sunflower kuning 10, Daisy putih 5"],
    ["Bright Future", "Tulip kuning 6, Hydrangea putih 5, Daisy putih 4"],
    ["Honor Bloom", "Rose kuning 6, Lily putih 4, Daisy kuning 5"],
    ["Summit Sunrise", "Sunflower kuning 5, Tulip putih 4, Hydrangea putih 3, Daisy kuning 3"],
    ["Sunburst Graduate", "Sunflower kuning 15"],
  ],
  "Terima kasih": [
    ["Peach Gratitude", "Rose peach 10, Daisy putih 5"],
    ["Blue Thanks", "Hydrangea biru 5, Rose peach 6, Daisy putih 4"],
    ["Violet Grace", "Tulip ungu 6, Lily putih 4, Daisy putih 5"],
    ["Thankful Garden", "Rose peach 5, Tulip ungu 4, Hydrangea biru 3, Daisy putih 3"],
    ["Simple Gratitude", "Rose peach 15"],
  ],
  "Duka cita": [
    ["Quiet Lily", "Lily putih 10, Daisy putih 5"],
    ["Gentle Farewell", "Rose putih 6, Lily putih 5, Daisy putih 4"],
    ["White Serenity", "Hydrangea putih 5, Tulip putih 5, Daisy putih 5"],
    ["Peaceful Memory", "Lily putih 4, Rose putih 4, Hydrangea putih 3, Daisy putih 4"],
    ["Pure White", "Rose putih 15"],
  ],
  "Get well soon": [
    ["Sunny Recovery", "Sunflower kuning 10, Daisy putih 5"],
    ["Orange Cheer", "Lily oranye 5, Tulip kuning 5, Daisy putih 5"],
    ["Bright Morning", "Rose kuning 6, Sunflower kuning 4, Daisy putih 5"],
    ["Healing Meadow", "Lily oranye 4, Tulip kuning 4, Hydrangea putih 3, Daisy kuning 4"],
    ["Sunny Smile", "Sunflower kuning 15"],
  ],
};
const FOTO = {}; /* isi tautan foto katalog bila ada, contoh: 'Eternal Red':'https://...' */
// pic: pakai foto katalog bila ada, kalau tidak pakai ilustrasi SVG
const pic = (n, it) => (FOTO[n] ? `<img src="${FOTO[n]}" alt="Foto buket ${n}" class="photo">` : art(it));
// RG = pilihan range harga [min, max, label]
const RG = [
  [0, 200000, "Di bawah Rp200.000"],
  [200000, 250000, "Rp200.000 - Rp250.000"],
  [250000, 300000, "Rp250.000 - Rp300.000"],
  [300000, Infinity, "Di atas Rp300.000"],
];
// rbud: skor budget 0-1 (1 = harga masuk range, makin jauh makin kecil)
const rbud = (c, [lo, hi]) => (c > hi ? Math.max(0, 1 - (c - hi) / hi) : c < lo ? 1 - (0.5 * (lo - c)) / lo : 1);
// pc: ubah teks "Rose merah 10, Daisy putih 5" menjadi array objek
const pc = (s) =>
  s.split(", ").map((x) => {
    const [n, c, q] = x.split(" ");
    return { n, c, q: +q };
  });
// fit: rata-rata skor kecocokan (0-1) berbobot jumlah tangkai
const fit = (it, M) => {
  const q = it.reduce((s, x) => s + x.q, 0);
  return it.reduce((s, x) => s + M[N.indexOf(x.n)] * x.q, 0) / q / 5;
};
// tot: total harga = jumlah (harga x tangkai) + pembungkus
const tot = (it, w) => it.reduce((s, x) => s + P[x.n] * x.q, 0) + (+w || 0);
// desc: teks rincian bunga, contoh "Rose merah x10, Daisy putih x5"
const desc = (it) =>
  it
    .filter((x) => x.q > 0)
    .map((x) => `${x.n} ${x.c} x${x.q}`)
    .join(", ");
// saw: ranking buket dengan metode SAW (skor acara + penerima + budget), terbesar di atas
function saw(a, p, b) {
  return CB[a]
    .map(([name, c]) => {
      const it = pc(c),
        cost = tot(it, 10000),
        rb = rbud(cost, b);
      return { name, it, cost, v: W.a * fit(it, AC[a]) + W.p * fit(it, PN[p]) + W.b * rb };
    })
    .sort((x, y) => y.v - x.v);
}
// Hasil ranking terakhir dan konteks pencarian (acara, penerima, range)
let ranked = [],
  ctx = null;
// ===== HALAMAN REKOMENDASI =====
// rec: baca form, hitung ranking, tampilkan pilihan terbaik
function rec() {
  const a = $("#ac").value,
    p = $("#pn").value,
    b = RG[+$("#bd").value],
    e = $("#er1");
  e.textContent = "";
  ranked = saw(a, p, b);
  ctx = { a, p, b };
  draw(0);
}
// draw: render kartu hasil ke-i beserta alasan, tombol pesan, dan pilihan lain
function draw(i) {
  const t = ranked[i],
    it = t.it,
    { a, p, b } = ctx;
  lastRec = it;
  lastName = t.name;
  const why = [
    `${it.length} jenis bunga, cocok untuk ${a.toLowerCase()} dan ${p.toLowerCase()}`,
    "Warna mengikuti makna acara",
    t.cost > b[1]
      ? "Harga sedikit di atas range pilihanmu"
      : t.cost < b[0]
        ? "Harga di bawah range pilihanmu, lebih hemat"
        : "Harga sesuai range pilihanmu",
  ];
  $("#out").innerHTML =
    `<div class="res"><div class="art">${pic(t.name, it)}</div><div><span class="tag">${i == 0 ? "Paling cocok" : "Pilihan lain"}</span><h3>Buket ${t.name}</h3><div class="price">${rp(t.cost)}</div><div class="hint">Isi: ${desc(it)}, pembungkus kertas krem. ${FOTO[t.name] ? "Foto" : "Ilustrasi"} contoh, ketersediaan dikonfirmasi lewat WhatsApp.</div><ul class="ck">${why.map((x) => `<li>${x}</li>`).join("")}</ul><div class="row"><button class="btn" id="pk" type="button">Pesan buket ini</button><button class="btn alt" id="ub" type="button">Ubah di halaman Custom</button></div></div></div>
<p class="sub more">Pilihan lain, klik untuk melihat:</p><div class="alt3">${ranked.map((x, j) => (j == i ? "" : `<button type="button" data-j="${j}"><b>${x.name}</b><br>${x.it.map((y) => `<span class="sw" style="background:${HEX[y.c]}"></span>`).join("")}${x.it.length} jenis, ${rp(x.cost)}</button>`)).join("")}</div>`;
  $("#pk").onclick = () => {
    choose("rekomendasi", it, 10000, { name: t.name, wl: "Kertas krem", ac: a, pn: p });
    nav("pesan");
  };
  $("#ub").onclick = () => {
    prefill(lastRec);
    nav("custom");
  };
  $("#out")
    .querySelectorAll("[data-j]")
    .forEach(
      (x) =>
        (x.onclick = () => {
          draw(+x.dataset.j);
          $("#out").scrollIntoView({ behavior: "smooth", block: "nearest" });
        }),
    );
}
// prefill: isi form Custom dari buket rekomendasi
function prefill(it) {
  if (ctx) {
    $("#ca").value = ctx.a;
    $("#cn").value = ctx.p;
  }
  for (let i = 1; i <= 4; i++) $("#f" + i).value = it[i - 1] ? it[i - 1].n : "Tidak ada";
  cols();
  for (let i = 1; i <= 4; i++) {
    const x = it[i - 1];
    if (x) $("#c" + i).value = x.c;
    $("#q" + i).value = x ? x.q : 0;
  }
  $("#wr").selectedIndex = 0;
  $("#er2").textContent = "";
  price();
}
// ===== HALAMAN CUSTOM =====
// cols: perbarui pilihan warna sesuai jenis bunga yang dipilih
function cols() {
  for (let i = 1; i <= 4; i++) $("#c" + i).innerHTML = opt(COL[$("#f" + i).value] || [], $("#c" + i).value);
}
// cur: ambil baris bunga yang sedang dipilih di form Custom
function cur() {
  return [1, 2, 3, 4]
    .filter((i) => $("#f" + i).value != "Tidak ada")
    .map((i) => ({ n: $("#f" + i).value, c: $("#c" + i).value, q: +$("#q" + i).value || 0 }));
}
// price: tampilkan total harga Custom secara langsung
function price() {
  $("#cp").textContent = rp(tot(cur(), $("#wr").value));
}
// ===== HALAMAN PESAN =====
// choose: simpan buket terpilih + buat kode pesanan TFS-xxxx
function choose(j, it, w, x) {
  sel = { j, it, w, ...x, k: "TFS-" + Math.floor(1000 + Math.random() * 9000) };
  show();
}
// show: tampilkan ringkasan buket terpilih (rekomendasi / custom)
function show() {
  const s = sel,
    back = `<a class="back" href="#${s.j == "custom" ? "custom" : "rekomendasi"}">Ganti buket</a>`;
  if (s.j == "rekomendasi") {
    $("#sum").innerHTML =
      `<div class="res mini"><div class="art">${pic(s.name, s.it)}</div><div><span class="tag">Rekomendasi</span><h3>Buket ${s.name}</h3><div class="price">${rp(tot(s.it, s.w))}</div>${back}</div></div>`;
    return;
  }
  const b = s.it.filter((x) => x.q > 0);
  $("#sum").innerHTML =
    `<span class="tag">Custom</span><p class="top">Acara: <b>${s.ac}</b><br>Tujuan: <b>${s.pn}</b></p><table class="tb"><tr><th>Jenis</th><th>Tangkai</th><th>Harga</th></tr>${b.map((x) => `<tr><td>${x.n} ${x.c}</td><td>${x.q}</td><td>${rp(P[x.n] * x.q)}</td></tr>`).join("")}<tr><td>Pembungkus: ${s.wl}</td><td></td><td>${rp(s.w)}</td></tr></table><div class="price">${rp(tot(s.it, s.w))}</div><p class="note">Kartu ucapan diisi di form di bawah. Tanpa foto preview, florist akan mengonfirmasi tampilan buket lewat WhatsApp.</p>${back}`;
}
// show0: tampilan awal bila belum ada buket dipilih
function show0() {
  $("#sum").innerHTML =
    '<p class="empty">Belum ada buket dipilih. Mulai dari <a href="#rekomendasi" class="lk">rekomendasi</a> atau <a href="#custom" class="lk">rangkai sendiri</a>.</p>';
}
// Helper tanggal/jam: p2 = 2 digit, ymd = YYYY-MM-DD, SL = slot jam kirim 08:00-17:00 per 30 menit
const p2 = (n) => String(n).padStart(2, "0"),
  ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()),
  SL = [];
for (let h = 8; h <= 17; h++) {
  SL.push(p2(h) + ":00");
  if (h < 17) SL.push(p2(h) + ":30");
}
// order: validasi form, susun teks pesan, buka WhatsApp
function order() {
  const e = $("#er3");
  if (!sel) {
    e.textContent = "Pilih buket dulu lewat rekomendasi atau custom.";
    return;
  }
  const v = (i) => $(i).value.trim();
  if (!v("#n1") || !/^[0-9+ ]{9,16}$/.test(v("#hp")) || !v("#n2") || !v("#al") || !v("#tg") || !v("#jm")) {
    e.textContent = "Lengkapi nama, nomor HP yang valid, penerima, alamat, tanggal, dan jam kirim.";
    return;
  }
  const now = new Date(),
    td = ymd(now);
  if (v("#tg") < td) {
    e.textContent = "Tanggal kirim tidak boleh sebelum hari ini.";
    return;
  }
  if (v("#tg") == td && v("#jm") <= p2(now.getHours()) + ":" + p2(now.getMinutes())) {
    e.textContent = "Jam kirim hari ini sudah lewat, pilih jam lain.";
    return;
  }
  e.textContent = "";
  const s = sel,
    t = rp(tot(s.it, s.w)),
    b = s.it.filter((x) => x.q > 0),
    kt = v("#kt") || "-";
  const head =
    s.j == "rekomendasi"
      ? `Nama buket: ${s.name}${FOTO[s.name] ? "\nFoto: " + FOTO[s.name] : ""}\nAcara: ${s.ac}\nTujuan: ${s.pn}\n\nRincian bunga:\n${b.map((x) => `- ${x.n} ${x.c}: ${x.q} tangkai x ${rp(P[x.n])} = ${rp(P[x.n] * x.q)}`).join("\n")}\nPembungkus: ${s.wl} = ${rp(s.w)}\nKartu ucapan: ${kt}\n\nTotal estimasi: ${t}`
      : `Acara: ${s.ac}\nTujuan: ${s.pn}\n\nRincian bunga:\n${b.map((x) => `- ${x.n} ${x.c}: ${x.q} tangkai x ${rp(P[x.n])} = ${rp(P[x.n] * x.q)}`).join("\n")}\nPembungkus: ${s.wl} = ${rp(s.w)}\nKartu ucapan: ${kt}\n\nTotal estimasi: ${t}`;
  const txt = `Halo, saya ingin memesan buket${s.j == "custom" ? " custom" : ""}.\n\nKode pesanan: ${s.k}${s.j == "custom" ? " [CUSTOM]" : ""}\n${head}\n\nPemesan: ${v("#n1")} (${v("#hp")})\nPenerima: ${v("#n2")}\nAlamat: ${v("#al")}\nTanggal kirim: ${v("#tg")}, pukul ${v("#jm")} WIB\n\nMohon konfirmasi ketersediaan dan total pembayaran.`;
  const u = `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`,
    a = document.createElement("a");
  a.href = u;
  a.target = "_blank";
  a.rel = "noopener";
  a.click();
  $("#wl").innerHTML =
    `Pesanan ${s.k} siap dikirim. Jika WhatsApp tidak terbuka, <a href="${u}" target="_blank" rel="noopener" class="lk">buka tautan ini</a>.`;
}
// ===== NAVIGASI (hash routing) =====
// V = daftar halaman; nav = pindah halaman; route = tampilkan halaman sesuai #hash
const V = ["beranda", "rekomendasi", "custom", "pesan"];
function nav(h) {
  location.hash = h;
}
function route() {
  let h = location.hash.slice(1);
  if (!V.includes(h)) h = "beranda";
  V.forEach((v) => {
    $("#v-" + v).hidden = v != h;
  });
  document.querySelectorAll("nav a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.v == h));
  window.scrollTo(0, 0);
}
// ===== INISIALISASI: isi dropdown & pasang event =====
// Dropdown halaman Rekomendasi
$("#ac").innerHTML = opt(Object.keys(AC));
$("#pn").innerHTML = opt(Object.keys(PN));
$("#bd").innerHTML = RG.map((r, i) => `<option value="${i}"${i == 1 ? " selected" : ""}>${r[2]}</option>`).join("");
// Baris input bunga halaman Custom (4 baris) + nilai awal
$("#rows").innerHTML = [1, 2, 3, 4]
  .map(
    (i) =>
      `<div class="cg mb"><label>Jenis ${i}${i > 1 ? " (opsional)" : ""}<select id="f${i}">${opt(i < 2 ? N : ["Tidak ada", ...N])}</select></label><label>Warna<select id="c${i}"></select></label><label>Tangkai<input id="q${i}" type="number" min="0" max="30" value="${[10, 5, 0, 0][i - 1]}"></label></div>`,
  )
  .join("");
$("#f1").value = "Rose";
$("#f2").value = "Daisy";
cols();
$("#c1").value = "merah";
$("#c2").value = "putih";
// Dropdown Custom/Pesan: acara, tujuan, jam kirim, tanggal minimum = hari ini
$("#ca").innerHTML = '<option value="">Pilih acara</option>' + opt([...Object.keys(AC), "Lainnya"]);
$("#cn").innerHTML = '<option value="">Pilih tujuan</option>' + opt([...Object.keys(PN), "Lainnya"]);
$("#jm").innerHTML = '<option value="">Pilih jam</option>' + opt(SL);
$("#tg").min = ymd(new Date());
// Event tombol utama
$("#go").onclick = rec;
$("#wa").onclick = order;
// Tombol "Pesan buket ini" (Custom): validasi lalu lanjut ke halaman Pesan
$("#use").onclick = () => {
  const e = $("#er2"),
    it = cur(),
    k = it.map((x) => x.n + x.c);
  if (it.length < 1) {
    e.textContent = "Pilih minimal 1 jenis bunga. Warna berbeda dihitung sebagai jenis berbeda.";
    return;
  }
  if (it.some((x) => !(x.q >= 1))) {
    e.textContent = "Setiap jenis yang dipilih butuh minimal 1 tangkai.";
    return;
  }
  if (new Set(k).size < k.length) {
    e.textContent = "Ada jenis bunga dan warna yang sama dipilih dua kali.";
    return;
  }
  if (!$("#ca").value || !$("#cn").value) {
    e.textContent = "Pilih acara dan tujuan buket.";
    return;
  }
  e.textContent = "";
  const wl = $("#wr").selectedOptions[0].text.split(" (")[0],
    same = lastRec && lastRec.length == it.length && lastRec.every((x) => k.includes(x.n + x.c));
  choose(same ? "rekomendasi" : "custom", it, $("#wr").value, {
    wl,
    ac: $("#ca").value,
    pn: $("#cn").value,
    name: lastName,
  });
  nav("pesan");
};
// Hitung ulang harga/warna saat form Custom berubah
for (let i = 1; i <= 4; i++) {
  $("#f" + i).onchange = () => {
    cols();
    price();
  };
  $("#c" + i).oninput = $("#q" + i).oninput = price;
}
$("#wr").oninput = price;
// Ilustrasi hero + jalankan aplikasi
$("#heroart").innerHTML = art([
  { n: "Rose", c: "merah", q: 10 },
  { n: "Tulip", c: "pink", q: 6 },
  { n: "Daisy", c: "putih", q: 5 },
]);
addEventListener("hashchange", route);
price();
show0();
route();
