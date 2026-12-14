
"use strict";

// =====================================
// 1. DATA BUKU SIMULASI
// =====================================

const buku = [
  { id: 1, judul: "Tunjuk Ajar Melayu", penulis: "Tenas Effendy", kategori: "Budaya Melayu" },
  { id: 2, judul: "Laskar Pelangi", penulis: "Andrea Hirata", kategori: "Fiksi" },
  { id: 3, judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", kategori: "Fiksi" },
  { id: 4, judul: "Negeri 5 Menara", penulis: "Ahmad Fuadi", kategori: "Fiksi" },
  { id: 5, judul: "Filosofi Teras", penulis: "Henry Manampiring", kategori: "Pengembangan Diri" },
  
];

const KUNCI = "pinjamDispusip";

const $ = id => document.getElementById(id);

let pinjaman = [];

try {
  const data = JSON.parse(localStorage.getItem(KUNCI) || "[]");
  pinjaman = Array.isArray(data) ? data : [];
} catch (error) {
  pinjaman = [];
}

let kategoriAktif = "Semua";

// =====================================
// 2. FUNGSI DASAR
// =====================================

function aman(teks) {
  return String(teks).replace(/[&<>"']/g, karakter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[karakter]);
}

function simpanData() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(pinjaman));
    return true;
  } catch (error) {
    tampilPesan("Penyimpanan browser tidak tersedia.", "error");
    return false;
  }
}

function sedangDipinjam(id) {
  return pinjaman.some(p =>
    p.idBuku === id && p.status === "Dipinjam"
  );
}

function tampilPesan(teks, tipe = "success") {
  const pesan = $("pesan");
  pesan.textContent = teks;
  pesan.className = "message " + tipe;
}

// =====================================
// 3. PENCARIAN DAN KATEGORI
// =====================================

function cocok(b, kata, kategori) {
  const pencarian = kata.toLowerCase().trim();

  const cocokKata =
    (b.judul + " " + b.penulis)
      .toLowerCase()
      .includes(pencarian);

  const cocokKategori =
    kategori === "Semua" || b.kategori === kategori;

  return cocokKata && cocokKategori;
}

function buatKartuBuku(b) {
  const status = sedangDipinjam(b.id);

  return `
    <article class="book-card">
      <div class="book-cover">📖</div>
      <h3>${aman(b.judul)}</h3>
      <p>Penulis: ${aman(b.penulis)}</p>
      <p>Kategori: ${aman(b.kategori)}</p>
      <span class="book-status ${status ? "busy" : ""}">
        ${status ? "Sedang Dipinjam" : "Tersedia"}
      </span>
    </article>
  `;
}

function tampilKoleksi() {
  const hasil = buku.filter(b =>
    cocok(b, $("cari").value, $("filterKategori").value)
  );

  $("daftarBuku").innerHTML =
    hasil.map(buatKartuBuku).join("") ||
    '<p>Buku tidak ditemukan.</p>';
}

function tampilKatalog() {
  const hasil = buku.filter(b =>
    cocok(b, $("katalogCari").value, kategoriAktif)
  );

  $("jumlahHasil").textContent =
    `${hasil.length} buku ditemukan`;

  $("hasilKatalog").innerHTML =
    hasil.map(buatKartuBuku).join("") ||
    "<p>Buku tidak ditemukan.</p>";
}

// =====================================
// 4. MEMBUAT FILTER KATEGORI
// =====================================

function buatKategori() {
  const kategori = [
    ...new Set(buku.map(b => b.kategori))
  ];

  kategori.forEach(k => {
    $("filterKategori").add(
      new Option(k, k)
    );
  });

  const daftar = ["Semua", ...kategori];

  daftar.forEach(k => {
    const tombol = document.createElement("button");

    tombol.type = "button";
    tombol.textContent = k;

    if (k === "Semua") {
      tombol.classList.add("active");
    }

    tombol.addEventListener("click", () => {
      kategoriAktif = k;

      document.querySelectorAll("#chipKategori button")
        .forEach(t => t.classList.remove("active"));

      tombol.classList.add("active");

      tampilKatalog();
    });

    $("chipKategori").appendChild(tombol);
  });
}

// =====================================
// 5. DAFTAR PEMINJAMAN
// =====================================

function tombolAksi(p) {
  if (p.status === "Dipinjam") {
    return `
      <button type="button" data-kembali="${p.id}">
        Kembalikan
      </button>
    `;
  }

  return "Selesai";
}

function tampilDaftarPinjam() {
  $("isiPinjam").innerHTML = pinjaman.map(p => `
    <tr>
      <td>${aman(p.judul)}</td>
      <td>${aman(p.nama)}</td>
      <td>${aman(p.tanggal)}</td>
      <td>${aman(p.status)}</td>
      <td>${tombolAksi(p)}</td>
    </tr>
  `).join("") || `
    <tr>
      <td colspan="5" style="text-align:center">
        Belum ada data peminjaman.
      </td>
    </tr>
  `;
}

// =====================================
// 6. STATISTIK KOLEKSI
// =====================================

function tampilStatistik() {
  const jumlahDipinjam = buku.filter(b =>
    sedangDipinjam(b.id)
  ).length;

  $("statTotal").textContent = buku.length;

  $("statDipinjam").textContent =
    jumlahDipinjam;

  $("statTersedia").textContent =
    buku.length - jumlahDipinjam;
}

// =====================================
// 7. PILIHAN BUKU PADA FORMULIR
// =====================================

function tampilPilihanBuku() {
  const pilihan = buku.filter(b =>
    !sedangDipinjam(b.id)
  );

  $("pilihBuku").innerHTML =
    '<option value="">Pilih buku tersedia</option>' +
    pilihan.map(b => `
      <option value="${b.id}">
        ${aman(b.judul)}
      </option>
    `).join("");
}

// =====================================
// 8. CEK PEMINJAMAN
// =====================================

function tampilCek() {
  const kata = $("cekKata").value
    .trim()
    .toLowerCase();

  if (!kata) {
    $("hasilCek").innerHTML =
      "<p>Masukkan nama atau nomor identitas.</p>";
    return;
  }

  const hasil = pinjaman.filter(p =>
    p.nim.toLowerCase() === kata ||
    p.nama.toLowerCase().includes(kata)
  );

  $("hasilCek").innerHTML = hasil.map(p => `
    <div>
      <strong>${aman(p.judul)}</strong>
      <p>Nama: ${aman(p.nama)}</p>
      <p>Tanggal: ${aman(p.tanggal)}</p>
      <p>Status: ${aman(p.status)}</p>
      ${tombolAksi(p)}
    </div>
  `).join("") || "<p>Data peminjaman tidak ditemukan.</p>";
}

// =====================================
// 9. REFRESH SEMUA TAMPILAN
// =====================================

function tampilSemua() {
  tampilStatistik();
  tampilPilihanBuku();
  tampilDaftarPinjam();
  tampilKoleksi();
  tampilKatalog();
  tampilCek();
}

// =====================================
// 10. PROSES PEMINJAMAN
// =====================================

$("formPinjam").addEventListener("submit", function(e) {
  e.preventDefault();

  const idBuku = Number($("pilihBuku").value);

  const b = buku.find(x => x.id === idBuku);

  const nama = $("nama").value.trim();
  const nim = $("nim").value.trim();
  const tanggal = $("tanggal").value;

  if (!b || !nama || !nim || !tanggal) {
    tampilPesan("Mohon lengkapi seluruh formulir.", "error");
    return;
  }

  if (sedangDipinjam(idBuku)) {
    tampilPesan("Buku sedang dipinjam.", "error");
    return;
  }

  const tanggalPilih = new Date(tanggal + "T00:00:00");
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);

  if (isNaN(tanggalPilih.getTime()) || tanggalPilih < hariIni) {
    tampilPesan("Tanggal peminjaman tidak valid.", "error");
    return;
  }

  const dataBaru = {
    id: Date.now(),
    idBuku: b.id,
    judul: b.judul,
    nama: nama,
    nim: nim,
    tanggal: tanggal,
    status: "Dipinjam"
  };

  pinjaman.push(dataBaru);

  if (!simpanData()) {
    pinjaman.pop();
    return;
  }

  this.reset();

  tampilPesan(
    `Simulasi peminjaman "${b.judul}" berhasil disimpan.`,
    "success"
  );

  tampilSemua();
});

// =====================================
// 11. PENGEMBALIAN BUKU
// =====================================

document.addEventListener("click", function(e) {
  const tombol = e.target.closest("[data-kembali]");

  if (!tombol) return;

  const id = Number(tombol.dataset.kembali);

  const data = pinjaman.find(p => p.id === id);

  if (!data || data.status !== "Dipinjam") return;

  if (!confirm("Apakah buku ini sudah dikembalikan?")) {
    return;
  }

  data.status = "Dikembalikan";

  if (!simpanData()) {
    data.status = "Dipinjam";
    return;
  }

  tampilSemua();
});

// =====================================
// 12. HAPUS DATA
// =====================================

$("hapusSemua").addEventListener("click", () => {
  if (!pinjaman.length) {
    alert("Belum ada data peminjaman.");
    return;
  }

  const yakin = confirm(
    "Apakah kamu yakin ingin menghapus semua data peminjaman?"
  );

  if (!yakin) return;

  const dataLama = pinjaman;
  pinjaman = [];

  if (!simpanData()) {
    pinjaman = dataLama;
    return;
  }

  tampilPesan("Semua data simulasi berhasil dihapus.", "success");

  tampilSemua();
});

// =====================================
// 13. FITUR PENCARIAN
// =====================================

$("cari").addEventListener("input", tampilKoleksi);

$("filterKategori").addEventListener("change", tampilKoleksi);

$("katalogCari").addEventListener("input", tampilKatalog);

$("cekTombol").addEventListener("click", tampilCek);

$("cekKata").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    tampilCek();
  }
});

// =====================================
// 14. MODAL LAYANAN
// =====================================

function bukaModal(id) {
  const modal = $(id);

  if (!modal) return;

  tutupModal();

  modal.hidden = false;

  document.body.classList.add("modal-open");

  const tombolTutup = modal.querySelector("[data-tutup]");

  if (tombolTutup) tombolTutup.focus();
}

function tutupModal() {
  document.querySelectorAll(".modal").forEach(modal => {
    modal.hidden = true;
  });

  document.body.classList.remove("modal-open");
}

document.addEventListener("click", e => {
  const buka = e.target.closest("[data-buka]");

  if (buka) {
    bukaModal(buka.dataset.buka);
  }

  if (
    e.target.hasAttribute("data-tutup") ||
    e.target.classList.contains("modal")
  ) {
    tutupModal();
  }
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    tutupModal();
  }
});

// =====================================
// 15. NAVIGASI MOBILE
// =====================================

const menuToggle = $("menuToggle");
const mainNav = $("mainNav");

menuToggle.addEventListener("click", () => {
  const terbuka = mainNav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", terbuka);

  menuToggle.textContent = terbuka ? "✕" : "☰";
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// =====================================
// 16. TOMBOL KEMBALI KE ATAS
// =====================================

const backTop = $("backTop");

window.addEventListener("scroll", () => {
  backTop.classList.toggle(
    "show",
    window.scrollY > 400
  );
});

backTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// =====================================
// 17. NAVIGASI AKTIF
// =====================================

const bagian = document.querySelectorAll("main section[id], main section");

const navLinks = document.querySelectorAll(".nav a");

const pengamat = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const id = entry.target.id;

    navLinks.forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === "#" + id
      );
    });
  });
}, {
  rootMargin: "-30% 0px -60% 0px"
});

bagian.forEach(section => {
  if (section.id) pengamat.observe(section);
});

// =====================================
// 18. TAHUN OTOMATIS
// =====================================

$("tahun").textContent = new Date().getFullYear();

// =====================================
// 19. TANGGAL FORMULIR
// =====================================

const tanggalInput = $("tanggal");

const tanggalLokal = new Date();
const tahun = tanggalLokal.getFullYear();
const bulan = String(tanggalLokal.getMonth() + 1).padStart(2, "0");
const hari = String(tanggalLokal.getDate()).padStart(2, "0");

tanggalInput.min = `${tahun}-${bulan}-${hari}`;

// =====================================
// 20. JALANKAN WEBSITE
// =====================================

buatKategori();
tampilSemua();
