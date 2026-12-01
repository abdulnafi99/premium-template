# premium-template · Café Arc ★

Template app loyalti + order kafe (PWA). Reka bentuk **Café Arc**: menu di atas arka hijau, kategori di bibir arka, minuman di atas karusel, dan halaman butiran dengan bulatan hijau.

Semua minuman dilukis sebagai SVG asal dengan huruf pertama nama kedai pada cawan. Tiada logo, nama atau foto jenama lain. Pemilik kedai boleh muat naik gambar sendiri melalui admin.

## Cuba

```bash
python3 -m http.server 8000
# buka http://localhost:8000/index.html?tema=arc
```

| | |
|---|---|
| Akaun demo | `012-345 6789` / `kafe1234` (atau tekan **Isi akaun demo**) |
| Admin | `admin.html`, PIN `1234` |
| Tetamu | **Masuk sebagai tetamu** di halaman log masuk |

## Fail

| Fail | Isi |
|---|---|
| `index.html` | App: log masuk/daftar, Utama, Menu (arka + karusel, atau grid 2×2), butiran item + add-on, troli, Kod QR + kad cap, Ganjaran, Profil |
| `admin.html` | PIN, pesanan, edit menu (gambar, add-on), promosi, tetapan (waktu, alamat, telefon, reka bentuk, paparan menu lalai) |
| `menu.js` | Data kedai: `SHOP_SETTINGS`, `SHOP_THEMES`, `SHOP_MENU`, `SHOP_PROMOS`, `SHOP_REWARDS` |
| `core.js` | Dikongsi: storan, auth, ahli, pesanan, lukisan SVG, ikon |
| `firebase-config.js` | `null` = mod demo; isi untuk guna Firebase |
| `sw.js` | Service worker. **Naikkan `VERSION`** setiap kali kemas kini |
| `vendor/qrcode.js` | Penjana QR (MIT, Kazuhiko Arase), supaya kod ahli berfungsi luar talian |

## Kedai baru

1. Tukar `menu.js`: nama, waktu, alamat, telefon, menu, promosi, ganjaran.
2. Tukar `name` dan huruf dalam `manifest.webmanifest` dan `icon.svg`.
3. Atau ubah semuanya dalam `admin.html`, kemudian tekan **Eksport menu.js** dan ganti fail asal.

## Mod demo vs Firebase

**Mod demo** (`FIREBASE_CONFIG = null`): akaun, point dan pesanan disimpan dalam pelayar itu sahaja. Sesuai untuk pratonton dan jualan template.

**Firebase**: isi `firebase-config.js`, hidupkan Authentication → Email/Password, dan cipta Firestore.

- Nombor telefon ditukar jadi emel tetap: `012-345 6789` → `0123456789@kafe.app` (tukar `authDomain` dalam `menu.js`; domain tak perlu wujud).
- Ahli disimpan di `members/{uid}`, pesanan di `orders`, data kedai di `shop/config`.

Peraturan Firestore permulaan:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /shop/config   { allow read: if true;
                           allow write: if request.auth.token.admin == true; }
    match /members/{uid} { allow read, write: if request.auth.uid == uid; }
    match /orders/{id}   { allow create: if true;
                           allow read, update: if request.auth.token.admin == true; }
  }
}
```

**Had yang perlu diketahui sebelum guna untuk kedai sebenar:**
- PIN admin hanya halangan dalam pelayar, bukan keselamatan. Dengan peraturan di atas, admin perlu log masuk Firebase dengan akaun yang ada custom claim `admin` (belum ada skrin log masuk Firebase untuk admin dalam `admin.html`).
- Point dan cap dikira di telefon pelanggan. Untuk elak penipuan, pindahkan pengiraan point ke Cloud Function atau imbasan di kaunter.

## Ujian yang telah dibuat

Diuji dengan Chromium (Playwright): format nombor, Firebase ID, semua mesej ralat log masuk/daftar, akaun demo, tetamu, daftar (+50 point), leret karusel & arka, ketik kategori, add-on (harga dikemas kini), troli & checkout, kad cap, tebus ganjaran (baucar 10 minit), gambar admin muncul di karusel & Home, alamat/telefon dari Tetapan, `prefers-reduced-motion`. Butang "Pilih & tambah" berada di atas nav pada 320×568, 375×600, 390×664, 430×880 dan 1440×900, tanpa skrol mendatar. Tiada ralat konsol.

Belum diuji pada iPhone/Safari sebenar, dan sambungan Firebase sebenar belum diuji (hanya mod demo).
