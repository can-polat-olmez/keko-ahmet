/* KEKO Ahmet İnşaat Malzemeleri — ortak betik */
(function () {
  "use strict";

  /* Mobil menü */
  var ust = document.querySelector(".ust"), ac = document.querySelector(".menu-ac");
  if (ac) {
    ac.addEventListener("click", function () {
      var acik = ust.classList.toggle("menu-acik");
      ac.setAttribute("aria-expanded", acik);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ust.classList.contains("menu-acik")) {
        ust.classList.remove("menu-acik"); ac.setAttribute("aria-expanded", "false"); ac.focus();
      }
    });
  }

  /* Telefonda üst bar: aşağı inerken gizlenir, yukarı kaydırınca geri gelir */
  if (ust) {
    var sonY = Math.max(0, scrollY);
    addEventListener("scroll", function () {
      /* iPhone'daki esneme payını sayma */
      var y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
      if (y > ust.offsetHeight && Math.abs(y - sonY) < 8) return;
      ust.classList.toggle("ust-gizli", y > sonY && y > ust.offsetHeight && !ust.classList.contains("menu-acik"));
      ust.classList.toggle("ust-yuzen", y > 4);
      sonY = y;
    }, { passive: true });
    ust.addEventListener("focusin", function () { ust.classList.remove("ust-gizli"); });
  }

  /* Hakkımızda: kamyon yolu görününce yola çıkar */
  var yolculuk = document.querySelector(".yolculuk");
  if (yolculuk) {
    if ("IntersectionObserver" in window) {
      var yio = new IntersectionObserver(function (g) { if (g[0].isIntersecting) { yolculuk.classList.add("basla"); yio.disconnect(); } }, { threshold: 0.6 });
      yio.observe(yolculuk);
    } else yolculuk.classList.add("basla");
  }

  /* Hızlı teklif: numarayı iletişim formuna taşır */
  var form = document.querySelector(".hizli-teklif");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = form.querySelector("input").value.trim();
    location.href = "iletisim.html" + (t ? "?tel=" + encodeURIComponent(t) : "") + "#form";
  });

  /* İletişim formu */
  var iform = document.querySelector(".iletisim-form");
  if (iform) {
    var gelen = new URLSearchParams(location.search).get("tel");
    if (gelen) { iform.tel.value = gelen; setTimeout(function () { iform.ad.focus({ preventScroll: true }); }, 50); }
    iform.addEventListener("submit", function (e) {
      e.preventDefault();
      var eksik = [iform.ad, iform.tel].filter(function (i) { return !i.value.trim(); });
      [iform.ad, iform.tel].forEach(function (i) { i.toggleAttribute("aria-invalid", eksik.indexOf(i) > -1); });
      iform.querySelector(".form-hata").hidden = !eksik.length;
      if (eksik.length) { eksik[0].focus(); return; }
      [].forEach.call(iform.querySelectorAll(".alan, .alan-ikili, .btn, .form-alt"), function (x) { x.hidden = true; });
      var ok = iform.querySelector(".form-tamam"); ok.hidden = false; ok.setAttribute("tabindex", "-1"); ok.focus();
    });
  }
  /* Ürünler: filtre, arama, teklif listesi */
  var katalog = document.querySelector(".katalog");
  if (katalog) {
    var kartlar = [].slice.call(katalog.querySelectorAll(".urun"));
    var sekmeler = [].slice.call(katalog.querySelectorAll(".sekme"));
    var araKutu = katalog.querySelector(".ara input"), ara = katalog.querySelector(".ara"), araAc = katalog.querySelector(".ara-ac"), yok = katalog.querySelector(".sonuc-yok");
    var kat = "hepsi";
    var sade = function (s) { return s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i"); };
    function suz() {
      var q = sade(araKutu.value.trim()), gorunen = 0;
      kartlar.forEach(function (k) {
        var uy = (kat === "hepsi" || k.getAttribute("data-kat") === kat) && (!q || sade(k.textContent).indexOf(q) > -1);
        k.hidden = !uy; if (uy) gorunen++;
      });
      yok.hidden = gorunen > 0;
    }
    sekmeler.forEach(function (s) {
      s.addEventListener("click", function () {
        kat = s.getAttribute("data-kat");
        sekmeler.forEach(function (x) { x.setAttribute("aria-pressed", x === s); });
        suz();
      });
    });
    araKutu.addEventListener("input", suz);
    function araAcik(acik) {
      ara.classList.toggle("acik", acik);
      araAc.setAttribute("aria-expanded", acik);
      araKutu.tabIndex = acik ? 0 : -1;
      if (acik) araKutu.focus(); else if (araKutu.value) { araKutu.value = ""; suz(); }
    }
    araAc.addEventListener("click", function () { araAcik(!ara.classList.contains("acik")); });
    araKutu.addEventListener("keydown", function (e) { if (e.key === "Escape") { araAcik(false); araAc.focus(); } });
    araKutu.addEventListener("blur", function () { setTimeout(function () { if (!araKutu.value && !ara.contains(document.activeElement)) araAcik(false); }, 150); });

    var para = new Intl.NumberFormat("tr-TR");
    var liste = {};
    try { liste = JSON.parse(localStorage.getItem("keko-liste")) || {}; } catch (e) {}
    var bilgi = {};
    kartlar.forEach(function (k) {
      bilgi[k.getAttribute("data-id")] = { ad: k.getAttribute("data-ad"), fiyat: +k.getAttribute("data-fiyat"), birim: k.getAttribute("data-birim"), img: k.querySelector("img").getAttribute("src"), kart: k };
    });
    Object.keys(liste).forEach(function (id) { if (!bilgi[id] || !(liste[id] > 0)) delete liste[id]; });

    var cubuk = document.querySelector(".liste-cubuk"), cekmece = document.querySelector(".liste"), perde = document.querySelector(".liste-perde");
    var kalemler = cekmece.querySelector(".liste-kalemler"), lform = cekmece.querySelector(".liste-form"), tamam = cekmece.querySelector(".liste-tamam");

    function sayac(id) {
      return '<div class="adet"><button type="button" data-islem="-" data-id="' + id + '" aria-label="Azalt">−</button><output>' + liste[id] + '</output><button type="button" data-islem="+" data-id="' + id + '" aria-label="Artır">+</button></div>';
    }
    function ciz() {
      var ids = Object.keys(liste), toplam = 0;
      kartlar.forEach(function (k) {
        var id = k.getAttribute("data-id"), alt = k.querySelector(".urun-alt"), eski = alt.querySelector(".ekle, .adet");
        var yeni = document.createElement("div");
        yeni.innerHTML = liste[id] ? sayac(id) : '<button class="ekle" type="button" data-islem="+" data-id="' + id + '">Listeye ekle</button>';
        var odak = eski.contains(document.activeElement) ? document.activeElement.getAttribute("data-islem") : null;
        alt.replaceChild(yeni.firstChild, eski);
        if (odak) { var h = alt.querySelector('[data-islem="' + odak + '"]') || alt.querySelector("button"); if (h) h.focus(); }
      });
      kalemler.innerHTML = ids.map(function (id) {
        var b = bilgi[id]; toplam += b.fiyat * liste[id];
        return '<li><img src="' + b.img + '" alt=""><div><b>' + b.ad + '</b><small>₺' + para.format(b.fiyat) + ' / ' + b.birim + '</small></div>' + sayac(id) + '</li>';
      }).join("");
      [].forEach.call(document.querySelectorAll('[data-liste="toplam"]'), function (e) { e.textContent = "₺" + para.format(toplam); });
      [].forEach.call(document.querySelectorAll('[data-liste="adet"]'), function (e) { e.textContent = ids.length; });
      cubuk.hidden = !ids.length || !cekmece.hidden;
      document.body.classList.toggle("listeli", ids.length > 0);
      if (!ids.length && !cekmece.hidden && tamam.hidden) kapat();
      try { localStorage.setItem("keko-liste", JSON.stringify(liste)); } catch (e) {}
    }
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-islem]");
      if (!b) return;
      var id = b.getAttribute("data-id");
      liste[id] = (liste[id] || 0) + (b.getAttribute("data-islem") === "+" ? 1 : -1);
      if (liste[id] <= 0) delete liste[id];
      ciz();
    });
    var donus = null;
    function ac() {
      donus = document.activeElement;
      lform.hidden = false; tamam.hidden = true;
      cekmece.hidden = false; perde.hidden = false; cubuk.hidden = true;
      document.body.classList.add("liste-acik");
      cekmece.querySelector(".liste-kapat").focus();
    }
    function kapat() {
      cekmece.hidden = true; perde.hidden = true;
      document.body.classList.remove("liste-acik");
      ciz();
      if (donus && document.contains(donus)) donus.focus();
    }
    document.querySelector(".liste-ac").addEventListener("click", ac);
    cekmece.querySelector(".liste-kapat").addEventListener("click", kapat);
    perde.addEventListener("click", kapat);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !cekmece.hidden) kapat(); });
    lform.addEventListener("submit", function (e) {
      e.preventDefault();
      lform.hidden = true; tamam.hidden = false;
      liste = {}; ciz(); kalemler.innerHTML = "";
    });
    ciz();
  }
  /* Teslimat haritası: ilçe seçilince kamyon depodan çıkar */
  var teslimat = document.querySelector(".teslimat");
  var veriEl = document.getElementById("teslimat-veri");
  if (teslimat && veriEl) {
    var ILCE = JSON.parse(veriEl.textContent);
    var kamyon = teslimat.querySelector(".kamyon"), govde = teslimat.querySelector(".kamyon-govde");
    var yol = teslimat.querySelector(".guzergah");
    var depo = teslimat.querySelector(".depo-isaret").transform.baseVal.consolidate().matrix;
    var bos = teslimat.querySelector(".panel-bos"), dolu = teslimat.querySelector(".panel-dolu");
    var azHareketHarita = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var yon = 1, kare = 0, zum = 1, kamyonYeri = [depo.e, depo.f];
    var kamyonKoy = function (x, y, y2) {
      if (y2 !== undefined) yon = y2;
      kamyonYeri = [x, y];
      kamyon.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + (1 / Math.max(1, zum)).toFixed(3) + ")");
      govde.setAttribute("transform", yon < 0 ? "scale(-1 1)" : "");
    };
    var etiket = function (id, sinif, acik) {
      [].forEach.call(teslimat.querySelectorAll('[data-ilce="' + id + '"]'), function (o) { o.classList.toggle(sinif, acik); });
    };
    var secili = null;
    var sec = function (id) {
      var v = ILCE[id]; if (!v) return;
      if (secili) etiket(secili, "secili", false);
      secili = id; etiket(id, "secili", true);
      [].forEach.call(teslimat.querySelectorAll(".il-yazi"), function (t) { t.classList.toggle("gizle", t.getAttribute("data-il") === v.il); });
      dolu.querySelector('[data-alan="ust"]').textContent = "Uludere'deki depomuzdan" + (v.il !== "Şırnak" ? " · " + v.il : "");
      ["ad", "sure", "km", "yol", "saat", "not"].forEach(function (k) { dolu.querySelector('[data-alan="' + k + '"]').textContent = k === "saat" ? v[k] + "’ye kadar" : v[k]; });
      bos.hidden = true; dolu.hidden = false;
      paneliGoster();

      cancelAnimationFrame(kare);
      teslimat.classList.toggle("yolda", !!v.rota);
      if (!v.rota) { yol.setAttribute("d", ""); kamyonKoy(depo.e, depo.f, 1); if (zum === 1) ortala(); else kaydirKoy(hedefKonum(depo.e, depo.f)); return; }
      yol.setAttribute("d", v.rota);
      var boy = yol.getTotalLength();
      yol.style.strokeDasharray = boy + " " + boy;
      var son = yol.getPointAtLength(boy), ilkKonum = [kaydir.scrollLeft, kaydir.scrollTop], sonKonum = hedefKonum(son.x, son.y);
      izle = kaydir.scrollWidth > kaydir.clientWidth || kaydir.scrollHeight > kaydir.clientHeight;
      var bitir = function () { var s = yol.getPointAtLength(boy), o = yol.getPointAtLength(boy - 2); yol.style.strokeDashoffset = 0; kamyonKoy(s.x, s.y, s.x >= o.x ? 1 : -1); };
      if (azHareketHarita) { if (izle) kaydirKoy(sonKonum); bitir(); return; }
      var sure = Math.min(2600, 700 + boy * 4), bas = null;
      var adim = function (t) {
        if (bas === null) bas = t;
        var p = Math.min(1, (t - bas) / sure);
        var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var l = boy * e, n = yol.getPointAtLength(l), ileri = yol.getPointAtLength(Math.min(boy, l + 3));
        yol.style.strokeDashoffset = boy - l;
        if (izle) kaydirKoy([ilkKonum[0] + (sonKonum[0] - ilkKonum[0]) * e, ilkKonum[1] + (sonKonum[1] - ilkKonum[1]) * e]);
        var dxx = ileri.x - n.x;
        kamyonKoy(n.x, n.y, Math.abs(dxx) > 0.3 ? (dxx > 0 ? 1 : -1) : yon);
        if (p < 1) kare = requestAnimationFrame(adim); else bitir();
      };
      yol.style.strokeDashoffset = boy;
      kamyonKoy(depo.e, depo.f, 1);
      kare = requestAnimationFrame(adim);
    };
    teslimat.addEventListener("click", function (e) {
      var o = e.target.closest(".ilce"); if (o) sec(o.getAttribute("data-ilce"));
    });
    teslimat.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("ilce")) { e.preventDefault(); sec(e.target.getAttribute("data-ilce")); }
    });
    /* telefonda harita ekrandan geniştir: açılışta Şırnak'ı ortala, seçimde kamyonu izle */
    var kaydir = teslimat.querySelector(".harita-kaydir"), svg = kaydir.querySelector("svg");
    var izle = false, genislik = kaydir.clientWidth;
    var olcek = function () { return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width; };
    var konum = function (x) { return (x - svg.viewBox.baseVal.x) * olcek() - kaydir.clientWidth / 2; };
    var kaydirKoy = function (k) { kaydir.scrollLeft = k[0]; kaydir.scrollTop = k[1]; };
    var hedefKonum = function (x, y) {
      /* depo ile hedef birlikte sığıyorsa ikisinin ortası, sığmıyorsa hedef */
      var o = olcek(), sigar = Math.abs(x - depo.e) * o < kaydir.clientWidth - 110 && Math.abs(y - depo.f) * o < kaydir.clientHeight - 90;
      if (sigar) { x = (x + depo.e) / 2; y = (y + depo.f) / 2; }
      return [Math.max(0, Math.min(kaydir.scrollWidth - kaydir.clientWidth, konum(x))),
        Math.max(0, Math.min(kaydir.scrollHeight - kaydir.clientHeight, (y - svg.viewBox.baseVal.y) * o - kaydir.clientHeight / 2))];
    };
    var ortala = function () {
      var sol = Infinity, sag = -Infinity;
      [].forEach.call(svg.querySelectorAll(".ilce.il-sirnak"), function (o) { var b = o.getBBox(); sol = Math.min(sol, b.x); sag = Math.max(sag, b.x + b.width); });
      kaydir.scrollLeft = konum((sol + sag) / 2);
    };
    var paneliGoster = function () {
      var panel = teslimat.querySelector(".teslimat-panel"), ust = panel.getBoundingClientRect().top;
      if (matchMedia("(max-width: 1080px)").matches && ust < 0) scrollBy({ top: ust - 12 - (matchMedia("(max-width: 860px)").matches ? document.querySelector(".ust").offsetHeight : 0), behavior: azHareketHarita ? "auto" : "smooth" });
    };
    ["touchstart", "pointerdown", "wheel"].forEach(function (o) { kaydir.addEventListener(o, function () { izle = false; }, { passive: true }); });
    ortala();
    /* adres çubuğu açılıp kapanınca da resize gelir; yalnızca genişlik değişirse ortala */
    addEventListener("resize", function () {
      if (kaydir.clientWidth === genislik) return;
      genislik = kaydir.clientWidth; izle = false; tut = null;
      kaydir.classList.remove("zumlu"); kaydir.style.height = ""; svg.style.transform = "";
      zumKoy(1); ortala();
    });

    /* iki parmakla yakınlaştırma: hareket sırasında yalnızca transform, parmak kalkınca gerçek boyut */
    var EN_COK = 4, tut = null;
    var zumKoy = function (z) {
      zum = z;
      teslimat.style.setProperty("--zum", z);
      teslimat.style.setProperty("--kucul", 1 / Math.max(1, z));
      teslimat.classList.toggle("yakin", z >= 1.8);
      kamyonKoy(kamyonYeri[0], kamyonYeri[1]);
    };
    var parmak = function (e) {
      var a = e.touches[0], b = e.touches[1], k = kaydir.getBoundingClientRect();
      return { x: (a.clientX + b.clientX) / 2 - k.left, y: (a.clientY + b.clientY) / 2 - k.top, ara: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) };
    };
    /* bir eksende: içerik kutudan küçükse ortala, büyükse kenarı boş bırakma */
    var sinirla = function (konum, icerik, kutu) { return icerik <= kutu ? (kutu - icerik) / 2 : Math.min(0, Math.max(kutu - icerik, konum)); };
    kaydir.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      if (!kaydir.classList.contains("zumlu")) { kaydir.style.height = kaydir.clientHeight + "px"; kaydir.classList.add("zumlu"); }
      var p = parmak(e), k = kaydir.getBoundingClientRect(), s = svg.getBoundingClientRect();
      tut = { ara: p.ara, zum: zum, en: s.width, boy: s.height, x: (p.x - (s.left - k.left)) / s.width, y: (p.y - (s.top - k.top)) / s.height, oran: 1, sol: s.left - k.left, ust: s.top - k.top,
        ilkSol: s.left - k.left + kaydir.scrollLeft, ilkUst: s.top - k.top + kaydir.scrollTop };
    }, { passive: false });
    kaydir.addEventListener("touchmove", function (e) {
      if (!tut || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      var p = parmak(e), enAz = Math.min(1, kaydir.clientWidth / (tut.en / tut.zum));
      tut.oran = Math.max(enAz, Math.min(EN_COK, tut.zum * p.ara / tut.ara)) / tut.zum;
      tut.sol = sinirla(p.x - tut.x * tut.en * tut.oran, tut.en * tut.oran, kaydir.clientWidth);
      tut.ust = sinirla(p.y - tut.y * tut.boy * tut.oran, tut.boy * tut.oran, kaydir.clientHeight);
      svg.style.transform = "translate(" + (tut.sol - tut.ilkSol + kaydir.scrollLeft) + "px," + (tut.ust - tut.ilkUst + kaydir.scrollTop) + "px) scale(" + tut.oran + ")";
    }, { passive: false });
    var birak = function (e) {
      if (!tut || e.touches.length > 1) return;
      var t = tut; tut = null;
      svg.style.transform = "";
      zumKoy(t.zum * t.oran);
      kaydirKoy([-t.sol, -t.ust]);
    };
    kaydir.addEventListener("touchend", birak); kaydir.addEventListener("touchcancel", birak);
    kaydir.addEventListener("gesturestart", function (e) { e.preventDefault(); });
    [].forEach.call(teslimat.querySelectorAll(".ilce"), function (o) {
      var id = o.getAttribute("data-ilce");
      o.addEventListener("mouseenter", function () { etiket(id, "goster", true); });
      o.addEventListener("mouseleave", function () { etiket(id, "goster", false); });
      o.addEventListener("focus", function () { etiket(id, "goster", true); });
      o.addEventListener("blur", function () { etiket(id, "goster", false); });
    });
  }

  /* Tanıtım videosu: kapaktaki düğmeyle sesli başlar, bitince kapağa döner */
  var tanitim = document.querySelector(".tanitim-video");
  if (tanitim) {
    var video = tanitim.querySelector("video"), oynat = tanitim.querySelector(".oynat");
    video.controls = false; oynat.hidden = false;
    oynat.addEventListener("click", function () { video.play().catch(function () { video.controls = true; }); });
    video.addEventListener("play", function () { oynat.hidden = true; video.controls = true; });
    video.addEventListener("ended", function () { video.load(); video.controls = false; oynat.hidden = false; });
  }

  /* Kaydırınca beliren öğeler ve sayaçlar */
  var ogeler = [].slice.call(document.querySelectorAll(".belir"));
  var sayilar = [].slice.call(document.querySelectorAll("[data-say]"));
  var azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tl = new Intl.NumberFormat("tr-TR");
  if (!("IntersectionObserver" in window)) {
    ogeler.forEach(function (o) { o.classList.add("gorundu"); });
  } else {
    var io = new IntersectionObserver(function (g) {
      g.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("gorundu"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    ogeler.forEach(function (o) { io.observe(o); });

    if (!azHareket) {
      var sayIo = new IntersectionObserver(function (g) {
        g.forEach(function (x) {
          if (!x.isIntersecting) return;
          sayIo.unobserve(x.target);
          var el = x.target, hedef = Number(el.getAttribute("data-say")), ek = el.getAttribute("data-ek") || "";
          var bas = performance.now(), sure = 1400;
          (function adim(t) {
            var p = Math.min(1, (t - bas) / sure), e = 1 - Math.pow(1 - p, 3);
            el.textContent = tl.format(Math.round(hedef * e)) + ek;
            if (p < 1) requestAnimationFrame(adim);
          })(bas);
        });
      }, { threshold: 0.5 });
      sayilar.forEach(function (s) { s.textContent = "0" + (s.getAttribute("data-ek") || ""); sayIo.observe(s); });
    }
  }
})();
