# 🪦 Crypto Graveyard — Paket Kiro untuk Kiroween 2026

**Kategori:** Costume Contest · **Deadline submit: Sabtu, 5 Des 2026, 05:00 WIB**
**Halaman lomba:** https://kiroween.devpost.com/

## Status: implementasi referensi sudah jadi ✅

Aplikasi sudah dibangun di sini mengikuti spec ini (`index.html`, `styles.css`, `app.js` di root folder ini) dan **diuji: 12/12 tes lolos** — aturan vonis diuji dengan data sintetis untuk semua batas (DEAD, RUG SUSPECT, UNDEAD, ALIVE, fresh-grave) plus cek live: WBNB di BSC → ALIVE (likuiditas ~$15 jt, volume 24j ~$1,6 jt), alamat acak → "No grave found".

Tugas 1–14 di `tasks.md` sudah dikerjakan sebagai implementasi referensi ini. Yang tersisa buat kamu: tugas 15–18 (deploy ke GitHub Pages, rekam video demo, submit di Devpost). Kalau mau, jalankan Kiro di atas repo ini untuk me-review / memoles hasilnya — itu tetap terhitung pemakaian Kiro (spec + steering + hooks tetap ada di folder `.kiro/`).

## Ide

Kuburan angker untuk koin-koin mati. Tempel alamat kontrak token BSC (atau cari berdasarkan nama) → aplikasi mengecek data live dari DexScreener, lalu memberi vonis: **ALIVE / UNDEAD / DEAD / RUG SUSPECT** — lengkap dengan "penyebab kematian", batu nisan di kuburan malam berkabut, dan surat kematian (death certificate) yang bisa dibagikan.

## Isi paket ini

```
.kiro/
  specs/crypto-graveyard/
    requirements.md   — 7 requirement + acceptance criteria (format EARS)
    design.md         — arsitektur, aturan vonis, desain UI, strategi tes
    tasks.md          — 18 tugas berurutan, tinggal dieksekusi Kiro
  steering/structure.md — aturan proyek (stack, kejujuran data, aturan UI/Kiro)
```

## Cara pakai (malam ini, ~30 menit)

1. **Daftar Devpost** — buka https://kiroween.devpost.com/, buat akun, klik "Join hackathon".
2. **Instal Kiro** — unduh dari https://kiro.dev/ dan login.
3. **Minta kredit Kiro gratis** — di halaman Devpost, tab Resources (khusus peserta terdaftar).
4. **Buat repo GitHub publik** bernama `crypto-graveyard`, dengan file `LICENSE` (MIT) supaya lisensinya terdeteksi.
5. **Salin folder `.kiro/` dari paket ini ke root repo.** Pastikan `.gitignore` TIDAK menulis `.kiro` — folder ini wajib ter-commit, itu bukti proyek dibangun dengan Kiro.
6. **Buka folder repo di Kiro**, lalu suruh Kiro menjalankan tugas dari `tasks.md` satu per satu (spec-driven development).
7. **Deploy ke GitHub Pages** (Settings → Pages → branch main) supaya ada URL live untuk submit.

## Data: DexScreener API (gratis, tanpa key)

- `GET https://api.dexscreener.com/latest/dex/tokens/{address}` — semua pair untuk satu token
- `GET https://api.dexscreener.com/latest/dex/search?q={query}` — cari berdasarkan nama/simbol/alamat
- Limit 300 request/menit. Tanpa API key, tanpa daftar.
- ⚠️ API ini TIDAK memberi data keamanan (honeypot, holder). Karena itu vonis di aplikasi ini hanya berdasarkan likuiditas, volume 24 jam, transaksi 24 jam, perubahan harga, dan umur pair — dan UI wajib menulis "bukan audit keamanan".

## Aturan vonis (autopsi)

| Kondisi | Vonis |
|---|---|
| Volume 24j = 0, transaksi 24j = 0, likuiditas < $100 | **DEAD** |
| Likuiditas < $500 tapi volume 24j > $1.000 | **RUG SUSPECT** |
| Likuiditas < $1.000, atau volume 24j < $100, atau harga -90% dalam 24j | **UNDEAD** |
| Selebihnya | **ALIVE** |
| Pair berumur < 24 jam | Tambah catatan "Fresh grave" |

## Rencana 3 hari

- **Malam ini (1 Des):** langkah 1–6 di atas, Kiro mulai kerjakan tugas 1–7.
- **2–3 Des:** Kiro kerjakan tugas 8–14 (UI kuburan + sertifikat + tes manual).
- **4 Des:** rekam video demo (< 3 menit, YouTube publik), tulis submission Devpost, submit sebelum 5 Des 05:00 WIB. Jangan lupa bonus: posting sosial dengan #KiroweenHackathon26 di awal + satu blog post tentang Kiro dan proyek ini.

## Checklist submit (lihat juga tasks.md no. 15–18)

- [ ] Repo GitHub publik, folder `/.kiro` ter-commit dan terlihat
- [ ] URL aplikasi live (GitHub Pages) berfungsi
- [ ] Kategori: Costume Contest
- [ ] Video demo < 3 menit di YouTube publik
- [ ] Deskripsi + tulisan penjelasan pemakaian Kiro
- [ ] Bonus: Social Blitz + Bonus Blog dicentang
