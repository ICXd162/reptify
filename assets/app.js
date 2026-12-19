(function () {
  "use strict";
  var C = window.REPTIFY_CONFIG || {};
  var CARE = window.REPTIFY_CARE || {};
  var app = document.getElementById("app");
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = { animals: [], species: "all", sort: "code", updatedAt: 0, liff: false, fromList: false, error: false };

  var SPECIES = {
    "leopard gecko": "Leopard Gecko", "ball python": "Ball Python", "rat snake": "Rat Snake", "texas rat snake": "Texas Rat Snake",
    "corn snake": "Corn Snake", "king": "Kingsnake", "kingsnake": "Kingsnake", "king snake": "Kingsnake",
    "honduran milk snake": "Honduran Milk Snake", "milk snake": "Honduran Milk Snake",
    "gtp": "Green Tree Python", "green tree python": "Green Tree Python"
  };
  var SEX = {
    MALE: { th: "ตัวผู้", n: "1.0" }, FEMALE: { th: "ตัวเมีย", n: "0.1" }, UNKNOWN: { th: "ยังไม่ระบุเพศ", n: "0.0.1" }
  };
  var ICONS = window.REPTIFY_ICONS || {};
  // Phosphor icon by name (icons.js). size in px, or sized by CSS when left out.
  function ic(name, size) {
    return '<svg class="ic" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"' +
      (size ? ' width="' + size + '" height="' + size + '"' : "") + ">" + (ICONS[name] || "") + "</svg>";
  }
  // LINE and Messenger marks from Simple Icons (CC0, simpleicons.org)
  var BRAND = { line: "M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314", messenger: "M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13" };
  function bic(name) { return '<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + BRAND[name] + '"/></svg>'; }
  // Shop wordmark: the shop's R mark stands in for the first letter of the name
  function wordmark(dark) {
    var name = C.SHOP_NAME || "Reptify";
    var mk = '<img class="mk" src="assets/logo-' + (dark ? "k" : "w") + '.png" alt="" width="216" height="256">';
    return /^r/i.test(name) ? mk + '<span aria-hidden="true">' + esc(name.slice(1)) + "</span>" : mk + '<span aria-hidden="true">' + esc(name) + "</span>";
  }
  var ICON_BACK = ic("caret-left");
  var ICON_NEXT = ic("caret-right");
  var SEX_ICON = { MALE: "gender-male", FEMALE: "gender-female", UNKNOWN: "question" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function titleCase(s) { return String(s || "").trim().replace(/\s+/g, " ").replace(/(^|[\s\-\/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function speciesName(s) { var k = String(s || "").trim().toLowerCase(); return SPECIES[k] || titleCase(s); }
  function money(n) { return Number(n || 0).toLocaleString("en-US"); }
  function yy(y) { return y ? "Y" + String(y).slice(-2) : ""; }
  // เรียงแบบชั้นวาง: ตุ๊กแกก่อนงู แล้วตามสายพันธุ์ แล้วตามเลขลำดับท้ายรหัส (ลำดับที่รับเข้า)
  function group(a) { var g = String(a.code).split("-")[0]; return g === "GK" ? 0 : g === "SN" ? 1 : 2; }
  function seq(a) { var m = String(a.code).match(/(\d+)\s*$/); return m ? +m[1] : 9999; }
  function bySpecies(x, y) { return group(x) - group(y) || x.species.localeCompare(y.species); }
  function byShelf(a, b) { return bySpecies(a, b) || seq(a) - seq(b) || a.code.localeCompare(b.code); }

  function normalize(r) {
    var sex = String(r.sex || "UNKNOWN").toUpperCase();
    if (!SEX[sex]) sex = "UNKNOWN";
    var photos = Array.isArray(r.photos) ? r.photos : String(r.photos || "").split(",");
    photos = photos.map(function (p) { return String(p).trim(); }).filter(Boolean);
    var by = parseInt(r.birthYear, 10);
    var species = speciesName(r.species);
    // the shop's rat snakes are Texas rat snakes; a Beauty rat snake is a different species
    if (species === "Rat Snake" && !/beauty/i.test(String(r.morph || ""))) species = "Texas Rat Snake";
    return {
      code: String(r.code || "").trim(),
      species: species,
      morph: titleCase(r.morph) || "Normal",
      sex: sex,
      birthYear: by > 1990 && by < 2100 ? by : null,
      price: Number(String(r.price || "0").replace(/[^\d.]/g, "")) || 0,
      photos: photos,
      status: String(r.status || "AVAILABLE").toUpperCase(),
      updatedAt: Number(r.updatedAt) || 0
    };
  }

  function photoUrl(p, w) {
    if (/[\/.]/.test(p)) return p; // a path or full URL
    return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(p) + "&sz=w" + w;
  }

  // ---------- data ----------
  function loadSheet() {
    return new Promise(function (resolve, reject) {
      var cb = "__reptify" + Date.now();
      var s = document.createElement("script");
      var t = setTimeout(function () { cleanup(); reject(new Error("timeout")); }, 15000);
      function cleanup() { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } s.remove(); }
      window[cb] = function (res) {
        cleanup();
        if (!res || res.status === "error" || !res.table) return reject(new Error("sheet"));
        var cols = res.table.cols.map(function (c) { return (c.label || c.id || "").trim(); });
        var rows = res.table.rows.map(function (row) {
          var o = {};
          (row.c || []).forEach(function (cell, i) { o[cols[i]] = cell ? (cell.v != null ? cell.v : cell.f) : ""; });
          return o;
        });
        resolve(rows);
      };
      s.onerror = function () { cleanup(); reject(new Error("network")); };
      s.src = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(C.SHEET_ID) +
        "/gviz/tq?headers=1&sheet=" + encodeURIComponent(C.SHEET_TAB || "animals") +
        "&tqx=out:json;responseHandler:" + cb + "&t=" + Date.now();
      document.head.appendChild(s);
    });
  }

  function loadData() {
    var p = C.SHEET_ID ? loadSheet() : Promise.resolve(window.REPTIFY_SNAPSHOT || []);
    return p.then(function (rows) {
      // ตัวที่จองแล้วยังแสดงแบบจางๆ ท้ายรายการ ตัวที่ขายแล้วหรือยังไม่พร้อมขายไม่แสดง
      var list = rows.map(normalize).filter(function (a) { return a.code && (a.status === "AVAILABLE" || a.status === "RESERVED"); });
      list.sort(byShelf);
      state.animals = list;
      state.updatedAt = list.reduce(function (m, a) { return Math.max(m, a.updatedAt); }, 0);
    });
  }

  // ---------- LIFF ----------
  function initLiff() {
    if (!C.LIFF_ID) return Promise.resolve();
    return new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "https://static.line-scdn.net/liff/edge/2/sdk.js";
      s.onload = function () {
        window.liff.init({ liffId: C.LIFF_ID }).then(function () {
          state.liff = window.liff.isInClient();
          resolve();
        }).catch(function () { resolve(); });
      };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
  }

  // ---------- views ----------
  function isRes(a) { return a.status === "RESERVED"; }
  function forSale() { return state.animals.filter(function (a) { return !isRes(a); }); }
  function speciesList() {
    var seen = {}, out = [];
    state.animals.forEach(function (a) {
      if (!seen[a.species]) { seen[a.species] = { name: a.species, n: 0 }; out.push(seen[a.species]); }
      if (!isRes(a)) seen[a.species].n++;
    });
    return out; // state.animals เรียงตามชั้นวางแล้ว นับเฉพาะตัวที่ยังขาย
  }
  var SORTS = [["code", "ตามรหัส"], ["low", "ราคาต่ำไปสูง"], ["high", "ราคาสูงไปต่ำ"]];
  function sorted(list) {
    var by = state.sort === "low" ? function (x, y) { return x.price - y.price || byShelf(x, y); }
      : state.sort === "high" ? function (x, y) { return y.price - x.price || byShelf(x, y); } : byShelf;
    return list.slice().sort(function (x, y) { return (isRes(x) - isRes(y)) || by(x, y); });
  }
  // Shipping as icon chips: EMS fee, pickup places
  function shipChips() {
    var c = [];
    if (C.EMS_FEE != null && C.EMS_FEE !== "") c.push(ic("truck") + "<span>ส่ง EMS <b>" + money(C.EMS_FEE) + " ฿</b></span>");
    if (C.PICKUP && C.PICKUP.length) c.push(ic("map-pin") + "<span>นัดรับ " + esc(C.PICKUP.join(" ")) + "</span>");
    return c.length ? '<ul class="chips">' + c.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "";
  }
  function glossary() {
    return '<div class="gloss"><h3>อ่านป้ายยังไง</h3><ul class="gsex">' +
      '<li>' + ic("gender-male") + '<b class="mono">1.0</b><span>ตัวผู้</span></li>' +
      '<li>' + ic("gender-female") + '<b class="mono">0.1</b><span>ตัวเมีย</span></li>' +
      '<li>' + ic("question") + '<b class="mono">0.0.1</b><span>ยังไม่ระบุเพศ</span></li>' +
      '</ul><dl>' +
      "<div><dt>มอร์ฟ</dt><dd>ชื่อตัวใหญ่บนป้าย บอกลายและสีที่ได้จากพันธุกรรม</dd></div>" +
      "<div><dt>รหัส</dt><dd>บอกรหัสนี้ตอนทักร้าน ร้านจะรู้ทันทีว่าเป็นตัวไหน</dd></div>" +
      "</dl></div>";
  }
  function howTo() {
    return '<section class="how" aria-labelledby="how-h"><div class="wrap"><div class="plate">' +
      '<h2 id="how-h">ซื้อยังไง</h2><ol>' +
      '<li><i>' + ic("chat-circle-dots") + '</i><b>ทักร้าน บอกรหัส</b><span>กด สนใจตัวนี้ แล้วเลือก LINE หรือ Messenger</span></li>' +
      "<li><i>" + ic("seal-check") + "</i><b>ร้านเช็กว่าตัวยังว่าง</b><span>ยืนยันกับคุณ แล้วส่งรายละเอียดการชำระเงินให้ในแชท</span></li>" +
      "<li><i>" + ic("hand-coins") + "</i><b>โอน ส่งสลิป</b><span>ส่งสลิปมาในแชท</span></li>" +
      "<li><i>" + ic("truck") + "</i><b>ร้านยืนยันออเดอร์</b><span>แจ้งรายละเอียดการจัดส่งให้ทีหลัง</span>" + shipChips() + "</li>" +
      "</ol>" + glossary() + "</div></div></section>";
  }

  function imgTag(src, alt, cls, lazy) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (cls ? ' class="' + cls + '"' : "") +
      (lazy ? ' loading="lazy" decoding="async"' : "") + '>';
  }
  function skeleton() {
    var c = "";
    for (var i = 0; i < 6; i++) c += '<div class="card skel" aria-hidden="true"><div class="ph"></div><i></i><i></i></div>';
    return '<header class="mast"><div class="wrap"><h1 class="logo" aria-label="' + esc(C.SHOP_NAME || "Reptify") + '">' + wordmark() + '</h1><div class="intro"><p>กำลังโหลดรายการสัตว์</p></div></div></header>' +
      '<main class="wrap" aria-busy="true"><div class="grid">' + c + "</div></main>";
  }

  var ICON_SHARE = ic("export", 20);
  var ICON_ARROW = ic("arrow-right", 20);

  // Care block as pictures: temperature, humidity, food (owner removed the rest).
  var T_LO = 22, T_HI = 36;
  function tpos(t) { return ((t - T_LO) / (T_HI - T_LO) * 100).toFixed(2) + "%"; }
  function zone(r, cls) { return '<i class="z ' + cls + '" style="left:' + tpos(r[0]) + ";width:calc(" + tpos(r[1]) + " - " + tpos(r[0]) + ')"></i>'; }
  function careVis(care) {
    var v = care.vis, t = v.temp, f = v.feed, h = "";
    var keys = t.range
      ? '<div class="k"><i class="sw warm"></i><span>ช่วงที่เหมาะ</span><b>' + t.range[0] + "-" + t.range[1] + "°C</b></div>"
      : '<div class="k"><i class="sw cool"></i><span>ฝั่งเย็น</span><b>' + t.cool[0] + "-" + t.cool[1] + "°C</b></div>" +
        '<div class="k"><i class="sw warm"></i><span>ฝั่งอุ่น</span><b>' + t.warm[0] + "-" + t.warm[1] + "°C</b></div>";
    var ticks = "";
    for (var d = 24; d <= 34; d += 2) ticks += '<span style="left:' + tpos(d) + '">' + d + "</span>";
    var hu = v.hum, humHtml = "";
    if (hu) {
      var hz = function (r, cls) { return '<i class="z ' + cls + '" style="left:' + r[0] + "%;width:" + (r[1] - r[0]) + '%"></i>'; };
      var hticks = "";
      for (var p = 0; p <= 100; p += 25) hticks += '<span style="left:' + p + '%">' + p + "</span>";
      humHtml = '<div class="hum"><h4>' + ic("drop-half") + "ความชื้นในตู้</h4>" +
        '<div class="gauge" role="img" aria-label="' + esc("ความชื้นในตู้ " + hu.range.join(" ถึง ") + " เปอร์เซ็นต์" + (hu.hide ? " กล่องชื้น " + hu.hide.join(" ถึง ") + " เปอร์เซ็นต์" : "")) + '">' +
        '<div class="bar">' + hz(hu.range, "warm") + (hu.hide ? hz(hu.hide, "cool") : "") + '</div><div class="ticks" aria-hidden="true">' + hticks + "</div></div>" +
        '<div class="keys"><div class="k"><i class="sw warm"></i><span>ในตู้</span><b>' + hu.range[0] + "-" + hu.range[1] + "%</b></div>" +
        (hu.hide ? '<div class="k"><i class="sw cool"></i><span>กล่องชื้น</span><b>' + hu.hide[0] + "-" + hu.hide[1] + "%</b></div>" : "") + "</div></div>";
    }
    h += '<div class="cbox temp"><h3>' + ic("thermometer-simple") + "อุณหภูมิในตู้</h3>" +
      '<div class="gauge" role="img" aria-label="' + esc((t.range ? "ช่วงที่เหมาะ " + t.range.join(" ถึง ") : "ฝั่งเย็น " + t.cool.join(" ถึง ") + " ฝั่งอุ่น " + t.warm.join(" ถึง ")) + " องศา ห้ามเกิน " + t.max + " องศา") + '">' +
      '<div class="bar">' + (t.range ? zone(t.range, "warm") : zone(t.cool, "cool") + zone(t.warm, "warm")) +
      '<i class="max" style="left:' + tpos(t.max) + '"></i></div><div class="ticks" aria-hidden="true">' + ticks + "</div></div>" +
      '<div class="keys">' + keys + '<div class="k"><i class="sw max"></i><span>ห้ามเกิน</span><b>' + t.max + "°C</b></div></div>" + humHtml + "</div>";
    h += '<div class="cbox feed"><h3>' + ic(f.icon) + "อาหาร</h3><p class=\"what\">" + esc(f.what) + "</p>" +
      '<div class="freq"><div><span>ตัวเล็ก</span><b>' + esc(f.young) + "</b></div><div><span>ตัวโต</span><b>" + esc(f.adult) + "</b></div></div>" +
      (f.water ? '<p class="water">' + ic("drop") + esc(f.water) + "</p>" : "") + "</div>";
    return '<div class="cvis">' + h + "</div>";
  }

  function stamp() {
    if (!state.updatedAt) return "";
    return new Date(state.updatedAt).toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
  }
  function sexLabel(a) { var s = SEX[a.sex]; return s.th + " " + s.n; }
  function sexHtml(a, short) {
    var s = SEX[a.sex];
    if (short) return '<span class="sx mono" aria-label="' + esc(s.th) + '">' + ic(SEX_ICON[a.sex]) + esc(s.n) + "</span>";
    return '<span class="sx">' + ic(SEX_ICON[a.sex]) + esc(sexLabel(a)) + "</span>";
  }

  function renderList() {
    var shop = C.SHOP_NAME || "Reptify";
    document.title = shop + " | สัตว์พร้อมย้ายบ้าน";
    var sp = speciesList();
    if (state.species !== "all" && !sp.some(function (s) { return s.name === state.species; })) state.species = "all";
    var list = sorted(state.animals.filter(function (a) { return state.species === "all" || a.species === state.species; }));
    var nList = list.filter(function (a) { return !isRes(a); }).length;

    var tabs = '<button class="tab" role="tab" data-sp="all" aria-selected="' + (state.species === "all") + '"><span class="th">ทั้งหมด</span></button>' +
      sp.map(function (s) {
        return '<button class="tab" role="tab" data-sp="' + esc(s.name) + '" aria-selected="' + (state.species === s.name) + '">' + esc(s.name) + "</button>";
      }).join("");

    var body;
    if (state.error) {
      body = '<div class="empty"><h2>โหลดรายการไม่สำเร็จ</h2><p>ลองดึงหน้าจอลงเพื่อโหลดใหม่ หรือทักร้านใน LINE ' + esc(C.LINE_OA) + "</p></div>";
    } else if (!list.length) {
      body = '<div class="empty"><h2>ยังไม่มีตัวที่พร้อมขาย</h2><p>ตัวใหม่กำลังจะมา ทักร้านใน LINE ' + esc(C.LINE_OA) + " เพื่อถามล่วงหน้าได้เลย</p></div>";
    } else {
      var bar = list.length > 1 ? '<div class="bar"><span class="cnt">' + (nList ? "" : "จองแล้วทั้งหมด") + "</span>" +
        '<label class="sort"><span>เรียง</span><select id="sort" aria-label="เรียงรายการ">' +
        SORTS.map(function (o) { return '<option value="' + o[0] + '"' + (state.sort === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") +
        "</select></label></div>" : "";
      body = bar + '<div class="grid">' + list.map(card).join("") + "</div>";
    }

    app.innerHTML =
      '<header class="mast"><div class="wrap"><h1 class="logo" aria-label="' + esc(shop) + '">' + wordmark() + "</h1>" +
      '<div class="intro"><p>สัตว์พร้อมย้ายบ้าน แตะเพื่อดูรูปและรายละเอียด</p>' +
      (stamp() ? '<span class="upd">อัปเดต ' + esc(stamp()) + "</span>" : "") + "</div></div></header>" +
      (state.animals.length > 1 && sp.length > 1 ? '<nav class="tabs" role="tablist" aria-label="เลือกสายพันธุ์"><div class="row">' + tabs + "</div></nav>" : "") +
      '<main class="wrap">' + body + "</main>" + (state.error ? "" : howTo()) +
      '<footer class="foot"><div class="wrap in"><span class="wd name" role="img" aria-label="' + esc(shop) + '">' + wordmark() + "</span>" +
      '<div class="chat"><p>ทักร้านได้ทาง</p><div class="btns">' +
      '<a class="cbtn line" href="https://line.me/R/ti/p/' + esc(encodeURIComponent(C.LINE_OA || "")) + '" target="_blank" rel="noopener">' + bic("line") + "<span>LINE<small>" + esc(C.LINE_OA) + "</small></span></a>" +
      (C.MESSENGER_URL ? '<a class="cbtn ms" href="' + esc(C.MESSENGER_URL) + '" target="_blank" rel="noopener">' + bic("messenger") + "<span>Messenger<small>Facebook</small></span></a>" : "") +
      "</div></div></div></footer>" +
      '<button class="fab" id="ask" aria-haspopup="dialog">ทักร้าน</button>';

    fadeIn();
    app.querySelectorAll(".tab").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-selected") === "true") return;
        var row = app.querySelector(".tabs .row"), rowX = row ? row.scrollLeft : 0;
        var nav = app.querySelector(".tabs"), navTop = nav ? nav.getBoundingClientRect().top + window.scrollY : 0;
        var wasBelow = window.scrollY > navTop;
        state.species = b.getAttribute("data-sp");
        history.replaceState(null, "", state.species === "all" ? "#" : "#sp=" + encodeURIComponent(state.species));
        renderList();
        // keep the tab row where it was and bring the new list's first row into view
        var row2 = app.querySelector(".tabs .row");
        if (row2) row2.scrollLeft = rowX;
        var sel = app.querySelector('.tab[aria-selected="true"]');
        if (sel) { sel.scrollIntoView({ block: "nearest", inline: "nearest" }); sel.focus({ preventScroll: true }); }
        if (wasBelow) window.scrollTo(0, navTop);
      });
    });
    app.querySelectorAll("a.card").forEach(function (a) {
      a.addEventListener("click", function () { state.fromList = true; state.listScroll = window.scrollY; });
    });
    var so = document.getElementById("sort");
    if (so) so.addEventListener("change", function () {
      state.sort = so.value;
      var y = window.scrollY; renderList(); window.scrollTo(0, y);
      var s2 = document.getElementById("sort"); if (s2) s2.focus({ preventScroll: true });
    });
    document.getElementById("ask").onclick = function () { openAsk(); };
  }

  function card(a, i, extra) {
    var res = isRes(a);
    var ph = a.photos.length
      ? imgTag(photoUrl(a.photos[0], 800), a.morph + " " + a.species, "", true)
      : '<div class="none">รูปกำลังมา<br>ทักถามร้านได้</div>';
    var inner = '<div class="ph">' + ph + (res ? '<span class="stamp">มีคนจองแล้ว</span>' : "") + "</div>" +
      '<span class="mono code">' + esc(a.code) + "</span>" +
      '<h3 class="wd">' + esc(a.morph) + '</h3><div class="sp">' + esc(a.species) + "</div>" +
      '<div class="row2">' + sexHtml(a, true) + '<span class="price">' + money(a.price) + " ฿</span></div>";
    var cls = "card" + (extra ? " " + extra : "");
    // ตัวที่จองแล้วกดเข้าไปไม่ได้ แค่ให้เห็นว่าร้านมีตัวแบบนี้
    if (res) return '<div class="' + cls + ' res" style="--i:' + Math.min(i, 12) + '" aria-label="' + esc(a.code + " " + a.morph + " มีคนจองแล้ว") + '">' + inner + "</div>";
    return '<a class="' + cls + '" style="--i:' + Math.min(i, 12) + '" href="#a=' + encodeURIComponent(a.code) + '">' + inner + "</a>";
  }
  function similar(a) {
    var pool = forSale().filter(function (x) { return x.code !== a.code; });
    var same = pool.filter(function (x) { return x.species === a.species; });
    var pick = same.length ? same : pool;
    if (!pick.length) return "";
    return '<section class="others" aria-labelledby="oth-h"><h2 id="oth-h">' + (same.length ? "ตัวอื่นที่คล้ายกัน" : "ตัวอื่นในร้าน") + "</h2>" +
      '<div class="strip">' + pick.slice(0, 4).map(function (x, i) { return card(x, i, "mini"); }).join("") + "</div></section>";
  }

  function renderDetail(code) {
    var a = state.animals.find(function (x) { return x.code === code; });
    var shop = C.SHOP_NAME || "Reptify";
    var backBtn = '<div class="topbar"><button class="back" id="back" aria-label="กลับไปหน้ารวม">' + ICON_BACK + 'กลับ</button><a class="wd home" id="home" href="#" aria-label="หน้าแรก ' + esc(shop) + '">' + wordmark(true) + "</a></div>";
    if (!a) {
      app.innerHTML = backBtn + '<div class="wrap empty gone"><h2>ตัวนี้ไม่อยู่ในรายการแล้ว</h2><p>อาจมีคนรับไปแล้ว ลองดูตัวอื่นในร้านได้เลย</p><a class="more" href="#">ดูตัวอื่นในร้าน</a></div>';
      document.getElementById("back").onclick = goBack;
      document.getElementById("home").onclick = goHome;
      return;
    }
    var care = CARE[a.species];
    document.title = a.morph + " " + a.species + " | " + shop;
    var res = isRes(a);
    var slides = a.photos.length
      ? a.photos.map(function (p, i) { return '<button type="button" class="slide" data-i="' + i + '" aria-label="ดูรูปที่ ' + (i + 1) + ' เต็มจอ">' + imgTag(photoUrl(p, 1600), a.morph + " รูปที่ " + (i + 1), "", i > 0) + "</button>"; }).join("")
      : '<div class="slide"><div class="ph full"><div class="none">รูปกำลังมา<br>ทักถามร้านได้</div></div></div>';

    var multi = a.photos.length > 1;
    // film strip under the big photo: shows how many photos there are and jumps to one
    var thumbs = multi ? '<div class="thumbs" id="thumbs" role="group" aria-label="รูปทั้งหมด ' + a.photos.length + ' รูป">' +
      a.photos.map(function (p, i) {
        return '<button type="button" class="tn' + (i ? "" : " on") + '" data-i="' + i + '" aria-label="รูปที่ ' + (i + 1) + ' จาก ' + a.photos.length + '"' + (i ? "" : ' aria-current="true"') + ">" +
          imgTag(photoUrl(p, 240), "", "", i > 3) + "</button>";
      }).join("") + "</div>" : "";

    app.innerHTML = backBtn +
      '<article class="detail"><div class="dgrid">' +
      '<div class="gal' + (multi ? " has-thumbs" : "") + '"><div class="stage"><div class="track" id="track">' + slides + "</div>" +
      "</div>" + thumbs + "</div>" +
      "<div>" +
      '<div class="label info"><div class="top mono"><span>' + esc(a.code) + "</span>" + (res ? '<span class="rs">มีคนจองแล้ว</span>' : "<span>" + esc(SEX[a.sex].n) + "</span>") + "</div>" +
      '<h1 class="wd">' + esc(a.morph) + '</h1><div class="sp">' + esc(a.species) + (care ? ' <span>' + esc(care.th) + "</span>" : "") + "</div>" +
      '<div class="price">' + money(a.price) + "<small>บาท</small></div>" +
      '<dl class="spec"><div><dt>เพศ</dt><dd>' + sexHtml(a) + "</dd></div>" + row("ปีที่เกิด", a.birthYear || "ไม่ระบุ") + "</dl>" +
      shipChips() + "</div>" +
      (care && care.vis ? '<section class="care" aria-label="การเลี้ยง ' + esc(care.th) + '">' + careVis(care) + '</section>' : "") +
      "</div></div>" + similar(a) + "</article>" +
      '<div class="cta"><div class="in"><button class="share" id="share" aria-label="แชร์ตัวนี้">' + ICON_SHARE + "<span>แชร์</span></button>" +
      (res ? '<button id="want" class="res" aria-haspopup="dialog"><span>มีคนจองแล้ว</span><span class="pr">ถามตัวที่คล้ายกัน</span>' + ICON_ARROW + "</button>"
        : '<button id="want" aria-haspopup="dialog"><span>สนใจตัวนี้</span><span class="pr">' + money(a.price) + " ฿</span>" + ICON_ARROW + "</button>") +
      "</div></div>";

    window.scrollTo(0, 0);
    fadeIn();
    document.getElementById("back").onclick = goBack;
    document.getElementById("home").onclick = goHome;
    document.getElementById("want").onclick = function () { if (res) openAsk(a); else interested(a); };
    document.getElementById("share").onclick = function () { shareAnimal(a); };
    app.querySelectorAll("a.card").forEach(function (el) { el.addEventListener("click", function () { state.fromList = true; }); });
    var track = document.getElementById("track"), strip = document.getElementById("thumbs");
    var dragged = false;
    if (a.photos.length) track.addEventListener("click", function (e) {
      if (dragged) { dragged = false; return; }
      var b = e.target.closest(".slide"); if (b) openViewer(a, +b.getAttribute("data-i"));
    });
    // mouse: drag the photo left or right like a finger swipe, then settle on the nearest photo
    if (a.photos.length > 1) {
      var dx0 = 0, sx0 = 0, down = false;
      track.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true; dragged = false; dx0 = e.clientX; sx0 = track.scrollLeft;
      });
      window.addEventListener("pointermove", function (e) {
        if (!down) return;
        var d = e.clientX - dx0;
        if (!dragged && Math.abs(d) > 6) { dragged = true; track.classList.add("drag"); }
        if (dragged) track.scrollLeft = sx0 - d;
      });
      window.addEventListener("pointerup", function (e) {
        if (!down) return;
        down = false;
        if (!dragged) return;
        track.classList.remove("drag");
        var w = track.clientWidth, d = e.clientX - dx0, i0 = Math.round(sx0 / w);
        var i = Math.abs(d) > w * 0.15 ? i0 + (d < 0 ? 1 : -1) : i0;
        i = Math.max(0, Math.min(a.photos.length - 1, i));
        track.scrollTo({ left: i * w, behavior: REDUCED ? "auto" : "smooth" });
      });
    }
    if (strip) {
      var cur = 0, ths = strip.querySelectorAll(".tn");
      var mark = function (i) {
        if (i === cur || !ths[i]) return;
        ths[cur].classList.remove("on"); ths[cur].removeAttribute("aria-current");
        ths[i].classList.add("on"); ths[i].setAttribute("aria-current", "true");
        cur = i;
        // keep the active thumb in view without moving the page
        var t = ths[i], sr = strip.getBoundingClientRect(), tr = t.getBoundingClientRect();
        if (tr.left < sr.left || tr.right > sr.right || tr.top < sr.top || tr.bottom > sr.bottom)
          strip.scrollBy({ left: (tr.left + tr.width / 2) - (sr.left + sr.width / 2), top: (tr.top + tr.height / 2) - (sr.top + sr.height / 2), behavior: REDUCED ? "auto" : "smooth" });
      };
      track.addEventListener("scroll", function () {
        mark(Math.round(track.scrollLeft / track.clientWidth));
      }, { passive: true });
      // left and right keys move between photos when the photo or the strip has focus
      var go = function (d) {
        var i = Math.max(0, Math.min(ths.length - 1, cur + d));
        track.scrollTo({ left: i * track.clientWidth, behavior: REDUCED ? "auto" : "smooth" }); mark(i);
      };
      [track, strip].forEach(function (el) {
        el.addEventListener("keydown", function (e) {
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
          else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
        });
      });
      strip.addEventListener("click", function (e) {
        var b = e.target.closest(".tn"); if (!b) return;
        var i = +b.getAttribute("data-i");
        track.scrollTo({ left: i * track.clientWidth, behavior: REDUCED ? "auto" : "smooth" });
        mark(i);
      });
    }
  }
  function fadeIn() {
    app.querySelectorAll(".ph img, .slide img").forEach(function (im) {
      function broken() {
        var d = document.createElement("div"); d.className = "none"; d.textContent = "รูปโหลดไม่ขึ้น";
        im.replaceWith(d);
      }
      if (im.complete && im.naturalWidth) im.classList.add("on");
      else if (im.complete && im.src) broken();
      else {
        im.addEventListener("load", function () { im.classList.add("on"); }, { once: true });
        im.addEventListener("error", broken, { once: true });
      }
    });
  }
  function row(k, v, m) { return "<div><dt>" + esc(k) + "</dt><dd" + (m ? ' class="m"' : "") + ">" + esc(v) + "</dd></div>"; }

  function goHome(e) {
    if (e) e.preventDefault();
    state.species = "all"; state.listScroll = 0; state.fromList = false;
    if (location.hash) location.hash = ""; else route();
  }
  function goBack() {
    if (state.fromList) { state.fromList = false; history.back(); }
    else { location.hash = state.species === "all" ? "" : "sp=" + encodeURIComponent(state.species); }
  }

  // ---------- "สนใจตัวนี้" ----------
  function messageFor(a) {
    var s = SEX[a.sex];
    return "สนใจตัวนี้\nรหัส " + a.code + "\n" + a.morph + " " + a.species + " " + s.th + " " + s.n + "\nราคา " + money(a.price) + " บาท";
  }

  function interested(a) {
    var text = messageFor(a);
    if (state.liff && window.liff) {
      // "สนใจตัวนี้" goes alone first so the LINE keyword auto-reply (payment details) matches it exactly
      window.liff.sendMessages([
        { type: "text", text: "สนใจตัวนี้" },
        { type: "text", text: text.replace(/^สนใจตัวนี้\n/, "") }
      ])
        .then(function () { window.liff.closeWindow(); })
        .catch(function () { location.href = lineUrl(text); });
      return;
    }
    openSheet(a, text);
  }
  function lineUrl(text) {
    return "https://line.me/R/oaMessage/" + encodeURIComponent(C.LINE_OA || "") + "/?" + encodeURIComponent(text);
  }

  function copy(text) {
    function fallback() {
      var t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove(); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  var toastT;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }

  var lastFocus;
  function onKey(e) {
    if (e.key === "Escape") return closeSheet(true);
    if (e.key !== "Tab") return;
    var sh = document.getElementById("sheet"); if (!sh) return;
    var f = sh.querySelectorAll("a, button"), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  // one bottom sheet for every chooser: contact about an animal, contact the shop, share
  function sheet(title, desc, inner) {
    closeSheet();
    lastFocus = document.activeElement;
    var scrim = document.createElement("div"); scrim.className = "scrim"; scrim.id = "scrim";
    var sh = document.createElement("div"); sh.className = "sheet"; sh.id = "sheet";
    sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", title);
    sh.innerHTML = "<h2>" + esc(title) + "</h2><p>" + esc(desc) + "</p>" + inner + '<button class="close" id="o-close">ปิด</button>';
    document.body.appendChild(scrim); document.body.appendChild(sh);
    requestAnimationFrame(function () {
      scrim.classList.add("on"); sh.classList.add("on");
      setTimeout(function () { var l = sh.querySelector(".opt"); if (l && document.contains(l)) l.focus({ preventScroll: true }); }, 60);
    });
    document.addEventListener("keydown", onKey);
    scrim.onclick = function () { closeSheet(true); };
    document.getElementById("o-close").onclick = function () { closeSheet(true); };
    return sh;
  }
  function chatOpts(text) {
    return '<a class="opt" id="o-line" href="' + esc(lineUrl(text)) + '" target="_blank" rel="noopener"><i class="ln">' + bic("line") + '</i>ทักใน LINE<em>' + esc(C.LINE_OA) + "</em></a>" +
      (C.MESSENGER_URL ? '<a class="opt" id="o-ms" href="' + esc(C.MESSENGER_URL) + '" target="_blank" rel="noopener"><i class="ms">' + bic("messenger") + '</i>ทักใน Messenger<em>Facebook</em></a>' : "");
  }
  function openSheet(a, text) {
    sheet("ทักร้านเรื่องตัวนี้", "เลือกแชทที่สะดวก รหัสตัวนี้คัดลอกไว้แล้ว วางในแชทได้เลย",
      '<div class="codebox"><b>' + esc(a.code) + "</b><span>" + esc(a.morph) + "</span></div>" + chatOpts(text));
    copy(text).then(function (ok) { toast(ok ? "คัดลอกรหัส " + a.code + " แล้ว" : "รหัสตัวนี้คือ " + a.code); });
    var ms = document.getElementById("o-ms"); if (ms) ms.addEventListener("click", function () { copy(text); });
  }
  // ทักร้านเรื่องทั่วไป (ปุ่มลอยในหน้ารวม) หรือถามหาตัวที่คล้ายตัวที่จองแล้ว
  function openAsk(a) {
    var text = a ? "ตัวรหัส " + a.code + " มีคนจองแล้ว\nมีตัวที่คล้าย " + a.morph + " " + a.species + " ไหม" : "สอบถามสัตว์ในร้าน";
    sheet(a ? "ถามหาตัวที่คล้ายกัน" : "ทักร้าน", a ? "ร้านจะช่วยดูตัวที่ใกล้เคียงให้ เลือกแชทที่สะดวก" : "ถามเรื่องสัตว์ การเลี้ยง หรือการส่งได้เลย เลือกแชทที่สะดวก", chatOpts(text));
  }

  // ---------- share ----------
  function shareUrl(a) {
    if (C.LIFF_ID) return "https://liff.line.me/" + C.LIFF_ID + "?a=" + encodeURIComponent(a.code);
    return location.origin + location.pathname + "#a=" + encodeURIComponent(a.code);
  }
  function shareAnimal(a) {
    var url = shareUrl(a), s = SEX[a.sex];
    var text = a.morph + " " + a.species + " " + s.th + " " + s.n + " ราคา " + money(a.price) + " บาท ที่ " + (C.SHOP_NAME || "Reptify");
    if (navigator.share) {
      navigator.share({ title: a.morph + " " + a.species, text: text, url: url }).catch(function (e) {
        if (!e || e.name !== "AbortError") openShare(a, text, url);
      });
      return;
    }
    openShare(a, text, url);
  }
  function openShare(a, text, url) {
    sheet("แชร์ตัวนี้", "ส่งให้เพื่อนดู หรือคัดลอกลิงก์ไปวางที่ไหนก็ได้",
      '<a class="opt" href="https://line.me/R/share?text=' + encodeURIComponent(text + "\n" + url) + '" target="_blank" rel="noopener"><i class="ln">' + bic("line") + '</i>ส่งใน LINE<em>เลือกเพื่อนหรือกลุ่ม</em></a>' +
      '<button class="opt" id="o-copy" type="button"><i class="cp">' + ICON_LINK + "</i>คัดลอกลิงก์<em>" + esc(a.code) + "</em></button>");
    document.getElementById("o-copy").onclick = function () {
      copy(url).then(function (ok) { closeSheet(true); toast(ok ? "คัดลอกลิงก์แล้ว" : "คัดลอกไม่ได้ ลองกดค้างที่ลิงก์ในแถบที่อยู่"); });
    };
  }
  var ICON_LINK = ic("link-simple", 18);

  // animated = slide out first (user closed it); otherwise remove at once (page change)
  function closeSheet(animated) {
    document.removeEventListener("keydown", onKey);
    ["scrim", "sheet"].forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      el.removeAttribute("id");
      if (animated === true) { el.classList.add("off"); setTimeout(function () { el.remove(); }, 210); }
      else el.remove();
    });
    if (animated === true && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  // ---------- full screen photos ----------
  var vFocus, vPushed = false;
  function vKey(e) {
    var v = document.getElementById("viewer"); if (!v) return;
    var t = document.getElementById("vtrack");
    if (e.key === "Escape") { e.preventDefault(); return closeViewer(); }
    if (e.key === "ArrowRight") { e.preventDefault(); return t.scrollBy({ left: t.clientWidth }); }
    if (e.key === "ArrowLeft") { e.preventDefault(); return t.scrollBy({ left: -t.clientWidth }); }
    if (e.key === "Tab") {
      var f = Array.prototype.filter.call(v.querySelectorAll("button"), function (b) { return b.offsetParent !== null; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  }
  function unzoom(sl) {
    if (!sl || !sl.classList.contains("z")) return;
    sl.classList.remove("z"); var im = sl.querySelector("img"); if (im) im.style.width = "";
    sl.scrollTo(0, 0); sl.setAttribute("aria-pressed", "false");
  }
  function openViewer(a, start) {
    closeViewer(true);
    vFocus = document.activeElement;
    var n = a.photos.length;
    var v = document.createElement("div"); v.className = "viewer"; v.id = "viewer";
    v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "รูป " + a.morph + " เต็มจอ");
    v.innerHTML = '<div class="vtop"><span class="mono" id="vctr">' + (start + 1) + "/" + n + '</span><button class="vclose" id="vclose" type="button">ปิด</button></div>' +
      '<div class="vtrack" id="vtrack">' + a.photos.map(function (p, i) {
        return '<button type="button" class="vslide" aria-pressed="false" aria-label="ซูมรูปที่ ' + (i + 1) + '"><img src="' + esc(photoUrl(p, 1600)) + '" alt="' + esc(a.morph + " รูปที่ " + (i + 1)) + '" draggable="false"></button>';
      }).join("") + "</div>" +
      '<p class="vhint">แตะรูปเพื่อซูม' + (n > 1 ? " ปัดเพื่อดูรูปถัดไป" : "") + "</p>" +
      (n > 1 ? '<div class="vnav"><button type="button" id="vp" class="flip" aria-label="รูปก่อนหน้า">' + ICON_NEXT + '</button><button type="button" id="vn" aria-label="รูปถัดไป">' + ICON_NEXT + "</button></div>" : "");
    document.body.appendChild(v);
    document.documentElement.classList.add("lock");
    var t = document.getElementById("vtrack"), ctr = document.getElementById("vctr"), cur = start;
    t.scrollLeft = t.clientWidth * start;
    requestAnimationFrame(function () { v.classList.add("on"); document.getElementById("vclose").focus({ preventScroll: true }); });
    t.addEventListener("scroll", function () {
      var i = Math.round(t.scrollLeft / t.clientWidth);
      if (i !== cur) { unzoom(t.children[cur]); cur = i; ctr.textContent = (i + 1) + "/" + n; }
    }, { passive: true });
    t.addEventListener("click", function (e) {
      var sl = e.target.closest(".vslide"); if (!sl) return;
      var im = sl.querySelector("img"); if (!im || !im.naturalWidth) return;
      if (sl.classList.contains("z")) { unzoom(sl); t.classList.remove("hold"); return; }
      var r = im.getBoundingClientRect();
      var fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      if (!e.clientX && !e.clientY) { fx = .5; fy = .5; } // keyboard press
      im.style.width = Math.round(r.width * 2.2) + "px";
      sl.classList.add("z"); sl.setAttribute("aria-pressed", "true"); t.classList.add("hold");
      sl.scrollTo(sl.scrollWidth * fx - sl.clientWidth / 2, sl.scrollHeight * fy - sl.clientHeight / 2);
    });
    document.getElementById("vclose").onclick = function () { closeViewer(); };
    if (n > 1) {
      document.getElementById("vp").onclick = function () { t.scrollBy({ left: -t.clientWidth }); };
      document.getElementById("vn").onclick = function () { t.scrollBy({ left: t.clientWidth }); };
    }
    document.addEventListener("keydown", vKey);
    // the phone's back button closes the photos instead of leaving the page
    try { history.pushState({ viewer: 1 }, "", location.href); vPushed = true; } catch (e) { vPushed = false; }
  }
  // quiet = remove at once without touching history (page change, back button)
  function closeViewer(quiet) {
    var v = document.getElementById("viewer"); if (!v) return;
    document.removeEventListener("keydown", vKey);
    v.removeAttribute("id");
    document.documentElement.classList.remove("lock");
    if (quiet === true) v.remove();
    else { v.classList.remove("on"); v.classList.add("off"); setTimeout(function () { v.remove(); }, 200); }
    if (vFocus && document.contains(vFocus)) vFocus.focus({ preventScroll: true });
    if (quiet !== true && vPushed) { vPushed = false; history.back(); }
  }
  window.addEventListener("popstate", function () {
    if (document.getElementById("viewer")) { vPushed = false; closeViewer(true); }
  });

  // ---------- routing ----------
  function route() {
    closeSheet(); vPushed = false; closeViewer(true);
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    var m = /^a=(.+)$/.exec(h);
    if (m) return renderDetail(m[1]);
    var sp = /^sp=(.+)$/.exec(h);
    state.species = sp ? sp[1] : (state.species || "all");
    if (!sp && !h) state.species = "all";
    renderList();
    if (typeof state.listScroll === "number") { window.scrollTo(0, state.listScroll); state.listScroll = null; }
  }

  app.innerHTML = skeleton();
  Promise.all([initLiff(), loadData().catch(function () { state.error = true; })]).then(function () {
    var q = /[?&]a=([^&#]+)/.exec(location.search);
    if (q && !location.hash) history.replaceState(null, "", location.pathname + "#a=" + q[1]);
    window.addEventListener("hashchange", route);
    route();
  });
  // refresh the list when the customer comes back to the page
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && C.SHEET_ID) {
      loadData().then(function () {
        state.error = false;
        if (/^#a=/.test(location.hash) || document.getElementById("sheet") || document.getElementById("viewer")) return;
        var y = window.scrollY; renderList(); window.scrollTo(0, y);
      }).catch(function () {});
    }
  });
})();
