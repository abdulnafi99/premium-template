/* =========================================================
   Data kedai — tukar fail ini untuk setiap kedai baru.
   Admin (admin.html) boleh menimpa data ini; perubahan admin
   disimpan dalam pelayar (mod demo) atau Firestore shop/config.
   ========================================================= */

window.SHOP_SETTINGS = {
  name: "Kopi Arka",              // nama kedai (huruf pertama dilukis pada cawan)
  theme: "arc",                   // reka bentuk aktif
  menuView: "arc",                // paparan menu lalai: "arc" (arka + karusel) atau "grid" (grid 2×2)
  open: "08:00",
  close: "22:00",
  prep: 15,                       // minit masa penyediaan
  preorder: true,
  address: "No. 12, Jalan Kafe 3, 47300 Petaling Jaya",
  phone: "03-5555 0123",
  promoInterval: 4,               // saat setiap banner promosi
  authDomain: "kafe.app",         // nombor telefon -> 0123456789@kafe.app
  adminPin: "1234",               // PIN demo admin (bukan keselamatan sebenar)
  pointPerRM: 1                   // point untuk setiap RM1
};

window.SHOP_THEMES = [
  { id: "arc", name: "Café Arc", desc: "Arka hijau · karusel minuman",
    sw: ["#FFFFFF", "#49A56F", "#1E2A24", "#C98A45"], meta: "#49A56F",
    stamp: "cup", art: "drink", special: true }
];

window.SHOP_MENU = [
  { id: "sig", name: "Kopi Signature", desc: "Kopi susu dengan gula hangus, lembut dan pekat.", price: 9.90,
    cat: "Kopi", tag: "KOPI SUSU", popular: true, icon: "cup",
    art: ["#E6BE8A", "#5C3B22", "#8A5428"], active: true,
    groups: [
      { id: "size", name: "Saiz", type: "single", required: true, options: [
        { id: "r", name: "Biasa 12oz", price: 0, active: true },
        { id: "l", name: "Besar 16oz", price: 2, active: true },
        { id: "xl", name: "Jumbo 24oz", price: 3.5, active: true } ] },
      { id: "sugar", name: "Tahap manis", type: "single", required: true, options: [
        { id: "n", name: "Biasa", price: 0, active: true },
        { id: "k", name: "Kurang manis", price: 0, active: true },
        { id: "t", name: "Tanpa gula", price: 0, active: true } ] },
      { id: "top", name: "Tambahan", type: "multi", max: 3, options: [
        { id: "shot", name: "Extra shot", price: 2, max: 2, active: true },
        { id: "cream", name: "Krim putar", price: 1.5, max: 1, active: true },
        { id: "oat", name: "Susu oat", price: 2.5, max: 1, active: true } ] }
    ] },
  { id: "caramel", name: "Karamel Frappe", desc: "Kopi ais dikisar dengan karamel dan krim putar.", price: 13.90,
    cat: "Kopi", tag: "FRAPPE", popular: true, icon: "cup",
    art: ["#E9C79A", "#9A6233", "#C98A45"], active: true,
    groups: [
      { id: "size", name: "Saiz", type: "single", required: true, options: [
        { id: "r", name: "Biasa 16oz", price: 0, active: true },
        { id: "xl", name: "Jumbo 24oz", price: 3, active: true } ] },
      { id: "top", name: "Tambahan", type: "multi", max: 2, options: [
        { id: "drz", name: "Lebih karamel", price: 1.5, max: 2, active: true },
        { id: "shot", name: "Extra shot", price: 2, max: 1, active: true } ] }
    ] },
  { id: "latte", name: "Latte Panas", desc: "Espresso dan susu segar berbuih halus.", price: 10.50,
    cat: "Kopi", tag: "ESPRESSO", icon: "cup",
    art: ["#F1DDC2", "#A9764A", "#7A4E2C"], active: true,
    groups: [
      { id: "milk", name: "Susu", type: "single", required: true, options: [
        { id: "f", name: "Susu segar", price: 0, active: true },
        { id: "o", name: "Susu oat", price: 2.5, active: true } ] }
    ] },
  { id: "americano", name: "Americano Ais", desc: "Espresso dua shot atas ais, segar tanpa susu.", price: 8.50,
    cat: "Kopi", tag: "HITAM", icon: "cup",
    art: ["#9C6B45", "#2E1D12", "#5A3A22"], active: true, groups: [] },

  { id: "matcha", name: "Matcha Latte", desc: "Matcha Uji dipukul bersama susu segar.", price: 12.90,
    cat: "Teh & Matcha", tag: "MATCHA", popular: true, icon: "leaf",
    art: ["#CFE6B8", "#5E8F3A", "#3E6B26"], active: true,
    groups: [
      { id: "sugar", name: "Tahap manis", type: "single", required: true, options: [
        { id: "n", name: "Biasa", price: 0, active: true },
        { id: "k", name: "Kurang manis", price: 0, active: true } ] },
      { id: "top", name: "Tambahan", type: "multi", max: 2, options: [
        { id: "cream", name: "Krim keju", price: 2.5, max: 1, active: true },
        { id: "boba", name: "Mutiara boba", price: 2, max: 1, active: true } ] }
    ] },
  { id: "tarik", name: "Teh Tarik Ais", desc: "Teh pekat ditarik berbuih, rasa kedai mamak.", price: 6.90,
    cat: "Teh & Matcha", tag: "TEH SUSU", icon: "leaf",
    art: ["#EBC9A0", "#A0683C", "#7B4A26"], active: true, groups: [] },
  { id: "peach", name: "Teh Pic Ais", desc: "Teh hitam ringan dengan pic dan hirisan buah.", price: 8.90,
    cat: "Teh & Matcha", tag: "TEH BUAH", icon: "leaf",
    art: ["#FFD3A8", "#E9875A", "#F2A96E"], active: true, groups: [] },

  { id: "choc", name: "Coklat Belgium", desc: "Coklat gelap 54% dengan susu, panas atau ais.", price: 11.90,
    cat: "Coklat", tag: "COKLAT", popular: true, icon: "choc",
    art: ["#B98A6A", "#3D2418", "#6B3E26"], active: true,
    groups: [
      { id: "temp", name: "Suhu", type: "single", required: true, options: [
        { id: "ice", name: "Ais", price: 0, active: true },
        { id: "hot", name: "Panas", price: 0, active: true } ] }
    ] },
  { id: "mocha", name: "Mocha Ais", desc: "Coklat bertemu espresso, diakhiri krim putar.", price: 12.50,
    cat: "Coklat", tag: "MOCHA", icon: "choc",
    art: ["#C9A07E", "#4A2C1C", "#7E4E30"], active: true, groups: [] },

  { id: "croissant", name: "Croissant Mentega", desc: "Lapisan rangup, dibakar setiap pagi.", price: 7.50,
    cat: "Snek", tag: "PASTRI", icon: "bread",
    art: ["#F3C77E", "#C9862F", "#A86A1F"], active: true, groups: [] },
  { id: "bun", name: "Roti Kaya Bakar", desc: "Roti lembut, kaya pandan dan mentega sejuk.", price: 5.90,
    cat: "Snek", tag: "ROTI", icon: "bread",
    art: ["#F6D9A6", "#D29A52", "#7BAA5A"], active: true, groups: [] },
  { id: "cookie", name: "Biskut Coklat Cip", desc: "Lembut di tengah, rangup di tepi.", price: 4.90,
    cat: "Snek", tag: "BISKUT", icon: "bread",
    art: ["#E7B985", "#9C6236", "#4A2C1C"], active: true, groups: [] }
];

window.SHOP_PROMOS = [
  { id: "p1", title: "Beli 2 Frappe, jimat RM5", sub: "Setiap Isnin hingga Khamis", color: "#49A56F", color2: "#2F7D50", active: true },
  { id: "p2", title: "Point berganda hujung minggu", sub: "Sabtu & Ahad, semua minuman", color: "#C98A45", color2: "#9A6233", active: true },
  { id: "p3", title: "Matcha baharu sudah tiba", sub: "Cuba Matcha Latte krim keju", color: "#3C915F", color2: "#1E2A24", active: true }
];

window.SHOP_REWARDS = [
  { id: "r1", name: "Upsize percuma", points: 80, icon: "cup", desc: "Naik satu saiz untuk mana-mana minuman" },
  { id: "r2", name: "Diskaun RM5", points: 150, icon: "gift", desc: "Untuk pesanan RM20 ke atas" },
  { id: "r3", name: "Croissant percuma", points: 200, icon: "bread", desc: "Croissant mentega, dibakar pagi ini" },
  { id: "r4", name: "Minuman percuma", points: 300, icon: "cup", desc: "Mana-mana minuman saiz biasa" }
];
