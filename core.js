/* =========================================================
   core.js — dikongsi oleh index.html dan admin.html
   Storan, auth (Firebase atau mod demo), ahli, pesanan,
   lukisan minuman SVG dan ikon.
   ========================================================= */
(function (W) {
  "use strict";

  /* ---------- storan pelayar (selamat bila disekat) ---------- */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* abai */ } }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rm = n => "RM" + Number(n || 0).toFixed(2);

  /* ---------- nombor telefon ---------- */
  const settings = () => W.SHOP_SETTINGS || {};
  const domain = () => settings().authDomain || "kafe.app";
  function digits(v) {
    let d = String(v || "").replace(/\D/g, "");
    if (d.startsWith("60")) d = "0" + d.slice(2);
    return d;
  }
  function toEmail(ph) {
    let d = digits(ph);
    if (!d.startsWith("0")) d = "0" + d;
    return d + "@" + domain();
  }
  const validPhone = v => /^01\d{8,9}$/.test(digits(v));
  function formatPhone(v) {
    let d = digits(v);
    const long = d.startsWith("011");
    d = d.slice(0, long ? 11 : 10);
    const mid = long ? 4 : 3;
    if (d.length <= 3) return d;
    if (d.length <= 3 + mid) return d.slice(0, 3) + "-" + d.slice(3);
    return d.slice(0, 3) + "-" + d.slice(3, 3 + mid) + " " + d.slice(3 + mid);
  }

  async function sha(s) {
    try {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
    } catch (e) { return "p:" + s; }
  }
  function err(code) { const e = new Error(code); e.code = code; return e; }

  /* ---------- Firebase (dimuat hanya jika dikonfigurasi) ---------- */
  let fbP = null;
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function firebaseReady() {
    if (fbP) return fbP;
    const cfg = W.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey) return (fbP = Promise.resolve(null));
    const b = "https://www.gstatic.com/firebasejs/10.12.2/";
    fbP = loadScript(b + "firebase-app-compat.js")
      .then(() => Promise.all([loadScript(b + "firebase-auth-compat.js"), loadScript(b + "firebase-firestore-compat.js")]))
      .then(() => {
        W.firebase.initializeApp(cfg);
        return { auth: W.firebase.auth(), db: W.firebase.firestore() };
      })
      .catch(e => { console.warn("Firebase gagal dimuat — guna mod demo.", e); return null; });
    return fbP;
  }

  /* ---------- data kedai ---------- */
  const SHOP_KEY = "arc_shop_v1";
  function defaults() {
    return clone({
      menu: W.SHOP_MENU || [], settings: W.SHOP_SETTINGS || {},
      promos: W.SHOP_PROMOS || [], rewards: W.SHOP_REWARDS || []
    });
  }
  function merge(d, o) {
    if (!o) return d;
    ["menu", "promos", "rewards"].forEach(k => { if (Array.isArray(o[k])) d[k] = o[k]; });
    if (o.settings) d.settings = Object.assign({}, d.settings, o.settings);
    return d;
  }
  const Store = {
    async load() {
      const d = merge(defaults(), LS.get(SHOP_KEY, null));
      const f = await firebaseReady();
      if (f) {
        try { const s = await f.db.doc("shop/config").get(); if (s.exists) merge(d, s.data()); }
        catch (e) { console.warn("Gagal baca shop/config", e); }
      }
      W.SHOP_SETTINGS = d.settings;
      return d;
    },
    async save(data) {
      const f = await firebaseReady();
      if (f) await f.db.doc("shop/config").set(clone(data));
      if (!LS.set(SHOP_KEY, data) && !f) throw new Error("Storan pelayar penuh. Kecilkan gambar atau buang beberapa gambar.");
      W.SHOP_SETTINGS = data.settings;
    },
    reset() { LS.del(SHOP_KEY); },
    defaults
  };

  /* ---------- ahli ---------- */
  function tier(m) {
    const l = (m && m.lifetime) || 0;
    if (l >= 500) return { name: "Gold", icon: "👑", next: null, from: 500 };
    if (l >= 200) return { name: "Silver", icon: "🥈", next: 500, from: 200 };
    return { name: "Bronze", icon: "🌱", next: 200, from: 0 };
  }
  function newMember(name, phone, email) {
    return {
      name: name || "Ahli", phone: formatPhone(phone), email,
      id: "CA" + digits(phone).slice(-8).padStart(8, "0"),
      points: 50, lifetime: 50, stamps: 0, redeemed: 0, notif: true,
      history: [{ t: Date.now(), text: "Point selamat datang", pts: 50 }],
      created: Date.now()
    };
  }

  const USERS = "arc_users_v1", SESSION = "arc_session_v1";
  const DEMO = { phone: "012-345 6789", pw: "kafe1234", name: "Aina" };
  async function seedDemo() {
    const users = LS.get(USERS, {});
    const e = toEmail(DEMO.phone);
    if (users[e]) return;
    users[e] = { name: DEMO.name, pw: await sha(DEMO.pw) };
    LS.set(USERS, users);
    const m = newMember(DEMO.name, DEMO.phone, e);
    const day = 864e5, now = Date.now();
    Object.assign(m, {
      points: 420, lifetime: 680, stamps: 7, redeemed: 3,
      history: [
        { t: now - day * 1, text: "Pesanan #A214 · Karamel Frappe", pts: 14 },
        { t: now - day * 3, text: "Tebus: Upsize percuma", pts: -80 },
        { t: now - day * 6, text: "Pesanan #A187 · Kopi Signature ×2", pts: 20 },
        { t: now - day * 30, text: "Point selamat datang", pts: 50 }
      ]
    });
    LS.set("arc_member:" + e, m);
  }

  let uid = null;
  const Members = {
    async load(user, phone) {
      const f = await firebaseReady();
      let m = null;
      const mk = () => newMember(user.displayName || "Ahli", phone || String(user.email).split("@")[0], user.email);
      if (f) {
        const ref = f.db.doc("members/" + user.uid);
        const s = await ref.get();
        m = s.exists ? s.data() : null;
        if (!m) { m = mk(); await ref.set(m); }
      } else {
        m = LS.get("arc_member:" + user.uid, null);
        if (!m) { m = mk(); LS.set("arc_member:" + user.uid, m); }
      }
      return m;
    },
    async save(m) {
      if (!uid || !m || m.guest) return;
      const f = await firebaseReady();
      if (f) await f.db.doc("members/" + uid).set(clone(m));
      else LS.set("arc_member:" + uid, m);
    }
  };

  const Auth = {
    demo: DEMO,
    get uid() { return uid; },
    async restore() {
      const f = await firebaseReady();
      if (f) {
        const user = await new Promise(r => { const un = f.auth.onAuthStateChanged(u => { un(); r(u); }); });
        if (!user) return null;
        uid = user.uid;
        return Members.load(user);
      }
      await seedDemo();
      const e = LS.get(SESSION, null);
      if (!e) return null;
      uid = e;
      return Members.load({ uid: e, email: e });
    },
    async signIn(phone, pw) {
      const email = toEmail(phone);
      const f = await firebaseReady();
      if (f) {
        const c = await f.auth.signInWithEmailAndPassword(email, pw);
        uid = c.user.uid;
        return Members.load(c.user, phone);
      }
      await seedDemo();
      const u = LS.get(USERS, {})[email];
      if (!u) throw err("auth/user-not-found");
      if (u.pw !== await sha(pw)) throw err("auth/wrong-password");
      LS.set(SESSION, email); uid = email;
      return Members.load({ uid: email, email, displayName: u.name }, phone);
    },
    async signUp(name, phone, pw) {
      const email = toEmail(phone);
      if (String(pw).length < 6) throw err("auth/weak-password");
      const f = await firebaseReady();
      const m = newMember(name, phone, email);
      if (f) {
        const c = await f.auth.createUserWithEmailAndPassword(email, pw);
        await c.user.updateProfile({ displayName: name });
        uid = c.user.uid;
        await f.db.doc("members/" + uid).set(m);
        return m;
      }
      await seedDemo();
      const users = LS.get(USERS, {});
      if (users[email]) throw err("auth/email-already-in-use");
      users[email] = { name, pw: await sha(pw) };
      LS.set(USERS, users); LS.set(SESSION, email); uid = email;
      LS.set("arc_member:" + email, m);
      return m;
    },
    async signOut() {
      const f = await firebaseReady();
      if (f) await f.auth.signOut();
      LS.del(SESSION); uid = null;
    }
  };

  /* ---------- pesanan ---------- */
  const ORD = "arc_orders_v1";
  const Orders = {
    async add(o) {
      const f = await firebaseReady();
      if (f) await f.db.collection("orders").add(clone(o));
      else { const a = LS.get(ORD, []); a.unshift(o); LS.set(ORD, a.slice(0, 150)); }
      return o;
    },
    async list() {
      const f = await firebaseReady();
      if (f) {
        const s = await f.db.collection("orders").orderBy("created", "desc").limit(80).get();
        return s.docs.map(d => Object.assign({ _id: d.id }, d.data()));
      }
      return LS.get(ORD, []).map(o => Object.assign({ _id: o.no + "-" + o.created }, o));
    },
    async setStatus(o, status) {
      const f = await firebaseReady();
      if (f) return f.db.doc("orders/" + o._id).update({ status });
      const a = LS.get(ORD, []);
      const x = a.find(y => y.no + "-" + y.created === o._id);
      if (x) { x.status = status; LS.set(ORD, a); }
    }
  };

  /* ---------- lukisan minuman (SVG asal) ---------- */
  let gid = 0;
  function cup(a, id, letter) {
    return `<svg class="art" viewBox="0 0 160 192" aria-hidden="true">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient>
<linearGradient id="${id}s" x1="0" x2="1"><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".26" stop-color="#fff" stop-opacity=".38"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<ellipse cx="80" cy="187" rx="44" ry="4.5" fill="#1E2A24" opacity=".14"/>
<rect x="96" y="0" width="10" height="76" rx="5" fill="#7FCB9E" transform="rotate(14 101 72)"/>
<rect x="99" y="0" width="3" height="70" rx="1.5" fill="#fff" opacity=".35" transform="rotate(14 101 72)"/>
<path d="M30 76H130L118.6 181.4Q118 186 113 186H47Q42 186 41.4 181.4Z" fill="url(#${id})"/>
<path d="M30 76H130L118.6 181.4Q118 186 113 186H47Q42 186 41.4 181.4Z" fill="url(#${id}s)"/>
<g fill="#fff" opacity=".32"><circle cx="50" cy="100" r="2.2"/><circle cx="58" cy="152" r="1.6"/><circle cx="110" cy="108" r="1.8"/><circle cx="104" cy="164" r="2.4"/><circle cx="46" cy="132" r="1.4"/></g>
<path d="M27 72Q25 52 45 47Q49 31 67 33Q78 19 94 30Q113 28 115 47Q135 52 133 72Z" fill="#FFF8EE"/>
<path d="M38 60Q58 50 79 58T122 55" stroke="${a[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M54 44Q70 38 84 44T106 42" stroke="${a[2]}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
<rect x="23" y="68" width="114" height="12" rx="6" fill="#fff"/>
<circle cx="80" cy="128" r="21" fill="#fff" opacity=".94"/>
<circle cx="80" cy="128" r="17" fill="none" stroke="${a[1]}" stroke-width="1.5" opacity=".5"/>
<text x="80" y="136" text-anchor="middle" font-family="Outfit,system-ui,sans-serif" font-weight="800" font-size="22" fill="${a[1]}">${esc(letter)}</text>
</svg>`;
  }
  function pastry(a, id) {
    return `<svg class="art" viewBox="0 0 160 192" aria-hidden="true">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient></defs>
<ellipse cx="80" cy="176" rx="70" ry="13" fill="#1E2A24" opacity=".12"/>
<ellipse cx="80" cy="170" rx="68" ry="14" fill="#fff"/>
<ellipse cx="80" cy="168" rx="56" ry="9" fill="#F3F6F2"/>
<path d="M18 152Q24 96 80 90Q136 96 142 152Q112 168 80 168Q48 168 18 152Z" fill="url(#${id})"/>
<path d="M50 99Q60 130 54 162M80 90Q86 128 80 168M110 99Q100 130 106 162" stroke="${a[2]}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".55"/>
<path d="M40 118Q52 104 70 100" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
</svg>`;
  }
  function art(item, letter) {
    if (item && item.img) return `<img class="art art-img" src="${esc(item.img)}" alt="" draggable="false">`;
    const a = (item && item.art && item.art.length === 3) ? item.art : ["#E6BE8A", "#5C3B22", "#8A5428"];
    const id = "ga" + (++gid);
    if (item && (item.icon === "bread" || item.cat === "Snek")) return pastry(a, id);
    return cup(a, id, letter || "K");
  }

  /* ---------- ikon (garis 24px) ---------- */
  const P = {
    phone: '<path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M11 18h2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.8M6.5 7.2A15.6 15.6 0 0 0 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.3-3.6 4.3-5.5 8-5.5s6.7 1.9 8 5.5"/>',
    home: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H5.5A1.5 1.5 0 0 1 4 19z"/>',
    cup: '<path d="M6 8h12l-1.3 11.2a1.5 1.5 0 0 1-1.5 1.3H8.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M5 8h14"/><path d="M8 8c0-2.5 1.8-4 4-4s4 1.5 4 4"/><path d="M13 4l1.5-2"/>',
    qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18.5 14h2"/>',
    gift: '<rect x="3.5" y="9" width="17" height="4" rx="1"/><path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M12 9v12"/><path d="M12 9S10.5 4 8 4.5 7 9 12 9zM12 9s1.5-5 4-4.5S17 9 12 9z"/>',
    stamp: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/>',
    cart: '<path d="M3 4h2l2.2 11.2a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    left: '<path d="M14.5 6l-6 6 6 6"/>',
    right: '<path d="M9.5 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    call: '<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.6-1-2.6 0-.9.7-1.5 1.6-1.5h2.1a4 4 0 0 0 4-4c0-4-3.8-7.2-8.5-7.2z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.3" r="1.1"/><circle cx="15" cy="7.8" r="1.1"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    leaf: '<path d="M5 19c0-8 5-13.5 15-14-.4 10-6 15-14 15"/><path d="M5 19c3-4 6-6.5 10-8.5"/>',
    choc: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M5 9.2h14M5 14.8h14M12 3.5v17"/>',
    bread: '<path d="M4 13.5C4 8.5 7.6 6 12 6s8 2.5 8 7.5c0 1.5-.8 2.5-2 2.5v3a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-3c-1.2 0-2-1-2-2.5z"/><path d="M9 10.5c.6-.8 1.6-1.3 3-1.3"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    logout: '<path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/>',
    trash: '<path d="M5 7h14M9.5 7V5h5v2M7 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17.5l5-4.5 4 3.5 2.5-2 4.5 3.5"/>',
    edit: '<path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8.5 18.5z"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    arc: '<path d="M3.5 18.5a8.5 8.5 0 0 1 17 0"/><rect x="9.5" y="10.5" width="5" height="8" rx="1.6"/>',
    spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>'
  };
  const ic = (n, cls) => `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.cup}</svg>`;
  function catIcon(cat) {
    const c = String(cat || "").toLowerCase();
    if (c.includes("teh") || c.includes("matcha")) return "leaf";
    if (c.includes("coklat") || c.includes("choc")) return "choc";
    if (c.includes("snek") || c.includes("roti") || c.includes("pastri") || c.includes("makan")) return "bread";
    return "cup";
  }

  W.ArcCore = {
    LS, clone, esc, rm, digits, toEmail, validPhone, formatPhone,
    firebaseReady, Store, Auth, Members, Orders, tier, newMember,
    art, ic, catIcon
  };
})(window);
