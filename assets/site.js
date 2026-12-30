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
    var yon = 1, kare = 0;
    var kamyonKoy = function (x, y, y2) {
      if (y2 !== undefined) yon = y2;
      kamyon.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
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
      if (!v.rota) { yol.setAttribute("d", ""); kamyonKoy(depo.e, depo.f, 1); ortala(); return; }
      yol.setAttribute("d", v.rota);
      var boy = yol.getTotalLength();
      yol.style.strokeDasharray = boy + " " + boy;
      var son = yol.getPointAtLength(boy), ilkKonum = kaydir.scrollLeft, sonKonum = hedefKonum(son.x);
      izle = kaydir.scrollWidth > kaydir.clientWidth;
      var bitir = function () { var s = yol.getPointAtLength(boy), o = yol.getPointAtLength(boy - 2); yol.style.strokeDashoffset = 0; kamyonKoy(s.x, s.y, s.x >= o.x ? 1 : -1); };
      if (azHareketHarita) { if (izle) kaydir.scrollLeft = sonKonum; bitir(); return; }
      var sure = Math.min(2600, 700 + boy * 4), bas = null;
      var adim = function (t) {
        if (bas === null) bas = t;
        var p = Math.min(1, (t - bas) / sure);
        var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var l = boy * e, n = yol.getPointAtLength(l), ileri = yol.getPointAtLength(Math.min(boy, l + 3));
        yol.style.strokeDashoffset = boy - l;
        if (izle) kaydir.scrollLeft = ilkKonum + (sonKonum - ilkKonum) * e;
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
    var hedefKonum = function (x) {
      /* depo ile hedef birlikte sığıyorsa ikisinin ortası, sığmıyorsa hedef */
      var sigar = Math.abs(x - depo.e) * olcek() < kaydir.clientWidth - 110;
      return Math.max(0, Math.min(kaydir.scrollWidth - kaydir.clientWidth, konum(sigar ? (x + depo.e) / 2 : x)));
    };
    var ortala = function () {
      var sol = Infinity, sag = -Infinity;
      [].forEach.call(svg.querySelectorAll(".ilce.il-sirnak"), function (o) { var b = o.getBBox(); sol = Math.min(sol, b.x); sag = Math.max(sag, b.x + b.width); });
      kaydir.scrollLeft = konum((sol + sag) / 2);
    };
    var paneliGoster = function () {
      var panel = teslimat.querySelector(".teslimat-panel"), ust = panel.getBoundingClientRect().top;
      if (matchMedia("(max-width: 1080px)").matches && ust < 0) scrollBy({ top: ust - 12, behavior: azHareketHarita ? "auto" : "smooth" });
    };
    ["touchstart", "pointerdown", "wheel"].forEach(function (o) { kaydir.addEventListener(o, function () { izle = false; }, { passive: true }); });
    ortala();
    /* adres çubuğu açılıp kapanınca da resize gelir; yalnızca genişlik değişirse ortala */
    addEventListener("resize", function () {
      if (kaydir.clientWidth === genislik) return;
      genislik = kaydir.clientWidth; izle = false; ortala();
    });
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
