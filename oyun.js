/* ============================================================
   HAYVANLAR GALAKSİSİ — ANA OYUN MOTORU
   ------------------------------------------------------------
   47 Görsellik TÜBİTAK Proje Dökümanı + Biyolojik Özellikler PDF'i
   Akış:
     Giriş (01) → Kara Delik (02) → Zülal (04) → Hayvan Seçimi (11)
     → Zorluk Seçimi (47) → Tek Galaksi Haritası (12 gezegen + kara delik + roket)
     → İnteraktif Gezegen Görevleri → Çevre Krizi (Haritadan kırmızı alarm!)
     → Kara Delik & Kurtarma (sadece o gezegen sıfırlanır)
     → Roket (41) → Dünya'ya Yolculuk (42) → Güvenli Varış (43)
   ============================================================ */

const $ = (s, k = document) => k.querySelector(s);
const ui = $('#ui');
const katman = $('#katman');

const KAYIT_ANAHTARI = 'hayvanlar-galaksisi-v2';
let D = yeniDurum();

function yeniDurum() {
  return {
    hayvan: null,
    zorluk: 'orta',
    biten: [],
    aktifGorev: null,   // { id, step } — görev ortasından devam için (PDF Sayfa 46)
    krizAktif: false,   // true ise haritada Su Gezegeni kırmızı yanıp söner
    krizBitti: false,
    krizOnceki: null,   // { id, step } — kriz sonrası yarım kalan göreve dönüş (Sayfa 35)
    puan: 0,
    hata: 0,
    kurtarma: 0,
  };
}

function kaydet() {
  try { localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(D)); } catch (e) {}
}
function kayitOku() {
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI));
    return k && HAYVANLAR[k.hayvan] && Array.isArray(k.biten) ? k : null;
  } catch (e) { return null; }
}
function kayitSil() {
  try { localStorage.removeItem(KAYIT_ANAHTARI); } catch (e) {}
}

const hayvan = () => HAYVANLAR[D.hayvan];
const zorluk = () => ZORLUKLAR[D.zorluk] || ZORLUKLAR.orta;
const temiz = (y) => String(y).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Arka Plan Geçişi ---------- */
let arkaSira = 0;
let simdikiArka = '';
function arka(no) {
  if (simdikiArka === no) return;
  simdikiArka = no;
  const kat = [$('#arka-a'), $('#arka-b')];
  arkaSira = 1 - arkaSira;
  if (no === 'uzay') {
    kat[arkaSira].style.backgroundImage = 'radial-gradient(circle at 20% 25%, rgba(65,130,190,0.28), transparent 45%), radial-gradient(circle at 82% 72%, rgba(130,65,190,0.3), transparent 48%), linear-gradient(160deg, #060e24 0%, #0b1938 55%, #071128 100%)';
  } else {
    kat[arkaSira].style.backgroundImage = `url(assets/bg/${no}.jpg)`;
  }
  kat[arkaSira].classList.add('gorunur');
  kat[1 - arkaSira].classList.remove('gorunur');
}

function ekran(arkaNo, html, dugmeler = {}) {
  arka(arkaNo);
  pencereKapat();
  ui.innerHTML = html;
  for (const [ad, fn] of Object.entries(dugmeler)) {
    const d = $(`[data-is="${ad}"]`, ui);
    if (d) d.addEventListener('click', fn);
  }
}

function pencere(tur, baslik, metin, dugmeYazi, sonra, ek = '') {
  katman.innerHTML = `
    <div class="cam bildirim ${tur}" role="dialog" aria-live="assertive">
      <h3>${temiz(baslik)}</h3>
      <p>${temiz(metin)}</p>
      ${ek ? `<p class="ek">${temiz(ek)}</p>` : ''}
      <div class="sira-dugmeler" style="justify-content:flex-end">
        <button class="dugme ana" data-is="tamam">${temiz(dugmeYazi)}</button>
      </div>
    </div>`;
  katman.hidden = false;
  const d = $('[data-is="tamam"]', katman);
  d.addEventListener('click', () => { pencereKapat(); if (sonra) sonra(); });
  d.focus({ preventScroll: true });
}

function pencereKapat() {
  katman.hidden = true;
  katman.innerHTML = '';
}

/* ============================================================
   1. GİRİŞ, AÇILIŞ, ZÜLAL, HAYVAN & ZORLUK SEÇİMİ
   ============================================================ */
function baslikEkrani() {
  const kayit = kayitOku();
  const sonGezegen = kayit && kayit.aktifGorev ? GEZEGENLER.find((g) => g.id === kayit.aktifGorev.id) : null;
  ekran('01', `
    <div class="cam baslik-kutu">
      <span class="etiket">TÜBİTAK Bilim Oyunu</span>
      <h1>Hayvanlar <span>Galaksisi</span></h1>
      <p class="slogan">Hayvanları tanı, gezegenleri keşfet ve doğayı koru.</p>
      <div class="sira-dugmeler">
        <button class="dugme ana" data-is="yeni">▶ Oyuna Başla</button>
        ${kayit ? `<button class="dugme" data-is="devam">Kaldığın Yerden Devam Et</button>` : ''}
      </div>
      ${kayit ? `
        <div class="kayit-ozet">
          <b>Son kayıt:</b> ${temiz(HAYVANLAR[kayit.hayvan].ad)} · ${kayit.biten.length}/12 gezegen · ${temiz(ZORLUKLAR[kayit.zorluk || 'orta'].ad)}
          ${sonGezegen ? ` · <i>${temiz(sonGezegen.tamAd)} (sürüyor)</i>` : ''}
        </div>` : ''}
    </div>`, {
    yeni: acilisEkrani,
    devam: () => {
      D = Object.assign(yeniDurum(), kayit);
      if (D.aktifGorev && !D.krizAktif) {
        const g = GEZEGENLER.find((x) => x.id === D.aktifGorev.id);
        if (g) return gorevAc(g, D.aktifGorev.step || 0);
      }
      haritaEkrani();
    },
  });
}

function acilisEkrani() {
  ekran('02', `
    <div class="cam diyalog">
      <p class="uyari">⚠ Uzayda bir terslik var</p>
      <h2>Kara delik açıldı</h2>
      <p>Galaksinin uzak bir noktasında kaya parçaları mor ışıkla çevrili kara deliğe doğru sürükleniyor.</p>
      <button class="dugme ana" data-is="devam">Devam Et ›</button>
    </div>`, { devam: zulalEkrani });
}

function zulalEkrani() {
  ekran('04', `
    <div class="cam diyalog" style="border-color:var(--mor)">
      <p class="konusan">Zülal · Galaksideki düzeni bozan karakter</p>
      <p class="soz">«Seçeceğin hayvanı ne kadar iyi tanıyorsun? Gezegenlerdeki kayıtları karıştırdım; yanılırsan hayvanın kara deliğe sürüklenir!»</p>
      <button class="dugme mor" data-is="devam">Hayvanını Seç ›</button>
    </div>`, { devam: () => secimEkrani('tavsan') });
}

function secimEkrani(secili) {
  const h = HAYVANLAR[secili];
  const kartlar = Object.values(HAYVANLAR).map((hv) => `
    <button class="hayvan-kart ${hv.id === secili ? 'secili' : ''}" style="--h-renk:${hv.renk}" data-hayvan="${hv.id}">
      <img src="assets/char/${hv.id}.png" alt="${temiz(hv.ad)}">
      <b>${temiz(hv.ad)}</b>
      <small>${temiz(hv.grup)}</small>
    </button>`).join('');

  ekran('11', `
    <div class="secim-ust">
      <h2>Hayvanını seç</h2>
      <p>Her gezegendeki görev, seçtiğin hayvana göre değişir.</p>
    </div>
    <div class="hayvan-izgara">${kartlar}</div>
    <aside class="cam hayvan-detay" style="--h-renk:${h.renk}">
      <span class="etiket" style="color:${h.renk}">${temiz(h.ustGrup)} · ${temiz(h.grup)}</span>
      <h3>${temiz(h.ad)}</h3>
      <p class="bilimsel"><i>${temiz(h.bilimselAd)}</i> (${temiz(h.turAd)})</p>
      <ul>${h.ozellikler.map((o) => `<li>${temiz(o)}</li>`).join('')}</ul>
      <button class="dugme ana" data-is="devam">${temiz(h.la)} Devam Et ›</button>
    </aside>`, {
    devam: () => zorlukEkrani(secili),
  });

  ui.querySelectorAll('[data-hayvan]').forEach((b) => b.addEventListener('click', () => secimEkrani(b.dataset.hayvan)));
}

function zorlukEkrani(hayvanId, seciliZorluk = 'orta') {
  ekran('47', `
    <div class="cam zorluk-kutu">
      <span class="etiket">Görev zorluğu</span>
      <h2>Oynamak istediğin destek düzeyini seç</h2>
      <div class="zorluk-grid">
        ${Object.values(ZORLUKLAR).map((z) => `
          <button class="zorluk-kart ${z.id === seciliZorluk ? 'secili' : ''}" style="--z-renk:${z.renk}" data-z="${z.id}">
            <h3>${temiz(z.ad)}</h3>
            <p>${temiz(z.aciklama)}</p>
          </button>`).join('')}
      </div>
      <div class="sira-dugmeler" style="justify-content:space-between;margin-top:1em">
        <button class="dugme kucuk" data-is="geri">‹ Hayvan Seçimine Dön</button>
        <button class="dugme ana" data-is="basla">▶ ${temiz(ZORLUKLAR[seciliZorluk].ad)} ile Başla</button>
      </div>
    </div>`, {
    geri: () => secimEkrani(hayvanId),
    basla: () => {
      D = yeniDurum();
      D.hayvan = hayvanId;
      D.zorluk = seciliZorluk;
      kaydet();
      haritaEkrani();
    },
  });

  ui.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => zorlukEkrani(hayvanId, b.dataset.z)));
}

/* ============================================================
   2. TEK GALAKSİ HARİTASI (PDF Sayfa 12, 13, 33)
   ============================================================ */
function haritaEkrani() {
  const h = hayvan();
  const hepsiBitti = D.biten.length === GEZEGENLER.length && !D.krizAktif;
  const satir1 = GEZEGENLER.filter((g) => g.satir === 1);
  const satir2 = GEZEGENLER.filter((g) => g.satir === 2);

  const gezegenBtn = (g) => {
    const bitti = D.biten.includes(g.id);
    const tehlike = D.krizAktif && g.id === 'su';
    const durumSinif = tehlike ? 'tehlike' : bitti ? 'tamam' : 'acik';
    const durumYazi = tehlike ? '⚠ Tehlikede' : bitti ? '✓ Tamamlandı' : '▶ Açık görev';
    return `
      <button class="galaksi-gezegen ${durumSinif}" style="--g-renk:${g.renk}" data-gid="${g.id}">
        <span class="g-daire">${SIMGELER[g.id]}</span>
        <b>${temiz(g.ad)}</b>
        <small>${durumYazi}</small>
      </button>`;
  };

  ekran('uzay', `
    ${typeof VFX !== 'undefined' ? VFX.yildizlarHtml(46) : ''}
    <div class="galaksi-harita">
      <header class="harita-ustbar">
        <div>
          <h2>Galaksi Haritası</h2>
          <p class="${D.krizAktif ? 'uyari-txt' : ''}">
            ${D.krizAktif
              ? '⚠ Kırmızı Alarm · Su Gezegeni tehlikede! Haritadan Su Gezegeni’ne tıkla ve krizi çöz.'
              : hepsiBitti
                ? '✓ 12 gezegen tamamlandı! Sağ alttaki Roket’e tıklayarak Dünya’ya dön.'
                : 'Bir görev gezegeni seç ve keşfe başla.'}
          </p>
        </div>
        <div class="sira-dugmeler">
          <button class="dugme kucuk" data-is="ses">${SES.acik ? '🔊 Ses' : '🔇 Sessiz'}</button>
          <button class="dugme kucuk" data-is="defter">📖 Gözlem Defteri</button>
          <button class="dugme kucuk" data-is="maceram">🏅 Maceram (${D.biten.length}/12)</button>
          <button class="dugme kucuk" data-is="menu">Ana Menü</button>
        </div>
      </header>

      <div class="yorunge-satir">
        <div class="yorunge-cizgi"></div>
        ${satir1.map(gezegenBtn).join('')}
        <div class="galaksi-ozel karadelik" title="Yanlış cevaplarda hayvanın sürüklendiği kara delik">
          <span class="g-daire">${SIMGELER.karadelik}</span>
          <b>Kara Delik</b>
          <small>Tehlike</small>
        </div>
      </div>

      <div class="yorunge-satir">
        <div class="yorunge-cizgi"></div>
        ${satir2.map(gezegenBtn).join('')}
        <button class="galaksi-ozel roket ${hepsiBitti ? 'hazir' : ''}" data-is="roket" ${hepsiBitti ? '' : 'disabled'}>
          <span class="g-daire">${SIMGELER.roket}</span>
          <b>Roket</b>
          <small>${hepsiBitti ? '▶ Dünya’ya Git' : `${D.biten.length}/12 görev`}</small>
        </button>
      </div>

      <footer class="harita-altbar cam">
        <div class="alt-hayvan">
          <img src="assets/char/${h.id}.png" alt="${temiz(h.ad)}">
          <div>
            <b>${temiz(h.ad)}</b>
            <small><i>${temiz(h.bilimselAd)}</i> · ${temiz(zorluk().ad)}</small>
          </div>
        </div>
        <div class="durum-lejant">
          <span class="lej acik">▶ Açık görev</span>
          <span class="lej tehlike">⚠ Tehlikede</span>
          <span class="lej tamam">✓ Tamamlandı</span>
        </div>
        ${D.krizAktif
          ? `<button class="dugme tehlike-btn" data-is="krize-git">⚠ Su Gezegeni’ne Git</button>`
          : `<span class="puan-rozet">Puan: <b>${D.puan}</b></span>`}
      </footer>
    </div>`, {
    ses: () => { SES.degistir(); haritaEkrani(); },
    defter: gozlemDefteriAc,
    maceram: maceramAc,
    menu: baslikEkrani,
    roket: () => { if (hepsiBitti) roketEkrani(); },
    'krize-git': krizGoreviAc,
  });

  ui.querySelectorAll('[data-gid]').forEach((b) => {
    b.addEventListener('click', () => {
      const gid = b.dataset.gid;
      if (D.krizAktif) {
        if (gid === 'su') return krizGoreviAc();
        return pencere('kritik', '⚠ Önce Su Gezegeni’ni kurtar!',
          'Zülal Su Gezegeni’ni kirletti. Kırmızı yörüngeli Su Gezegeni’ne giderek krizi çözmelisin.', 'Tamam');
      }
      const g = GEZEGENLER.find((x) => x.id === gid);
      gorevAc(g, 0);
    });
  });
}

/* ============================================================
   3. GEZEGEN GÖREV EKRANI & MİNİ-OYUN BAĞLANTISI
   ============================================================ */
function gorevAc(gezegen, startStep = 0) {
  const h = hayvan();
  const z = zorluk();
  let gorevHata = 0;

  D.aktifGorev = { id: gezegen.id, step: startStep };
  kaydet();

  ekran(gezegen.arka, `
    <div class="gorev-kabuk">
      <header class="gorev-ustbar cam">
        <div class="gu-sol">
          <span class="gu-ikon" style="color:${gezegen.renk}">${SIMGELER[gezegen.id]}</span>
          <div>
            <h2>${temiz(gezegen.tamAd)}</h2>
            <p>${temiz(gezegen.yonerge)}</p>
          </div>
        </div>
        <div class="gu-sag">
          <div class="gu-hayvan">
            <img src="assets/char/${h.id}.png" alt="">
            <span>${temiz(h.ad)}</span>
          </div>
          ${z.ipucuAcik ? `<button class="dugme kucuk" data-is="ipucu">? İpucu</button>` : ''}
          <button class="dugme kucuk" data-is="harita">Haritaya Dön</button>
        </div>
      </header>
      <section class="gorev-govde" id="mg-root"></section>
    </div>`, {
    harita: haritaEkrani,
    ipucu: () => pencere('bilgi', 'Bir ipucu ister misin?', gezegen.yonerge + ' · ' + (h.biyoloji[gezegen.id] || 'Görsellerdeki detaylara dikkat et.'), 'Göreve Dön'),
  });

  const ctx = {
    zorluk: z,
    startStep,
    toast(tur, baslik, metin, sonra) {
      if (tur === 'dogru') { SES.dogru(); VFX.parcacik({ x: 50, y: 45 }, '#8ef0b2', 16); }
      pencere(tur, baslik, metin, 'Devam Et', sonra);
    },
    onStepProgress(stepIndex) {
      D.aktifGorev = { id: gezegen.id, step: stepIndex };
      kaydet();
      // 4 gezegen tamamlandıysa ve 5. gezegende 2. adıma geçilirken Kırmızı Alarm (PDF Sayfa 32)!
      if (stepIndex === 1 && D.biten.length >= 4 && !D.krizBitti && !D.krizAktif && gezegen.id !== 'su') {
        D.krizAktif = true;
        D.krizOnceki = { id: gezegen.id, step: stepIndex };
        kaydet();
        kirmiziAlarmGoster();
      }
    },
    onMistake(neden, ipucu) {
      gorevHata++;
      D.hata++;
      kaydet();
      SES.yanlis();
      VFX.salla();
      if (gorevHata >= z.denemeHakki) {
        pencere('kritik', 'Yanlış cevap · Kara delik çekimi!',
          `${neden} ${h.ad} kara deliğin yörüngesine sürükleniyor!`, 'Devam Et',
          () => karaDelikEkrani(gezegen, () => {
            // Kurtarma başarılıysa göreve dön!
            gorevAc(gezegen, D.aktifGorev ? D.aktifGorev.step : 0);
          }));
      } else {
        pencere('tekrar', 'Tekrar dene', neden, 'Göreve Dön', null,
          z.ipucuAcik && ipucu ? `İpucu: ${ipucu}` : '');
      }
    },
    onComplete(ozetMetin) {
      if (!D.biten.includes(gezegen.id)) {
        D.biten.push(gezegen.id);
        D.puan += gorevHata === 0 ? 100 : 70;
      }
      D.aktifGorev = null;
      kaydet();
      SES.zafer();
      VFX.parcacik({ x: 50, y: 45 }, '#8ef0b2', 24);
      ekran('19', `
        <div class="cam diyalog orta" style="border-color:var(--yesil)">
          <div class="onay-ikon">✓</div>
          <h2>Görev tamamlandı</h2>
          <p class="onay">${temiz(gezegen.tamAd)}</p>
          <p>${temiz(ozetMetin)}</p>
          <div class="sira-dugmeler">
            <button class="dugme ana" data-is="harita">Haritaya Dön</button>
          </div>
        </div>`, { harita: haritaEkrani });
    },
  };

  MINIGAMES[gezegen.id]($('#mg-root', ui), h, ctx);
}

/* ============================================================
   4. ÇEVRE KRİZİ & KIRMIZI ALARM (PDF Sayfa 32–35)
   ============================================================ */
function kirmiziAlarmGoster() {
  SES.alarm();
  VFX.salla();
  katman.innerHTML = `
    <div class="cam bildirim kritik alarm-modal" role="alertdialog">
      <h3>⚠ Kırmızı Alarm</h3>
      <p class="uyari">Su Gezegeni tehlikede!</p>
      <p>Zülal su kaynaklarını kirletti. Galaksi haritasından kırmızı yörüngeli Su Gezegeni’ne ulaş ve habitatı kurtar.</p>
      <div class="sira-dugmeler" style="justify-content:flex-end">
        <button class="dugme tehlike-btn" data-is="haritaya">Haritayı Aç</button>
      </div>
    </div>`;
  katman.hidden = false;
  $('[data-is="haritaya"]', katman).addEventListener('click', () => { pencereKapat(); haritaEkrani(); });
}

function krizGoreviAc() {
  const h = hayvan();
  ekran('34', `
    <div class="gorev-kabuk">
      <header class="gorev-ustbar cam" style="border-color:var(--mercan)">
        <div class="gu-sol">
          <span class="gu-ikon" style="color:var(--mercan)">⚠</span>
          <div>
            <h2>Çevre Krizi · Su Gezegeni’ni Kurtar</h2>
            <p>Zülal’in bıraktığı atıkları ayırarak sulak alanın toparlanmasına yardım et.</p>
          </div>
        </div>
        <div class="gu-sag">
          <span class="etiket" style="color:var(--mercan)">Kriz Görevi</span>
        </div>
      </header>
      <section class="gorev-govde" id="kriz-root"></section>
    </div>`);

  MINIGAMES.insan($('#kriz-root', ui), h, {
    zorluk: { ...zorluk(), copSayisi: 5 },
    startStep: 0,
    toast: (t, b, m, s) => pencere(t, b, m, 'Devam Et', s),
    onStepProgress: () => {},
    onMistake: (n, ip) => pencere('tekrar', 'Tekrar dene', n, 'Devam Et', null, ip),
    onComplete: () => {
      D.krizAktif = false;
      D.krizBitti = true;
      D.puan += 150;
      kaydet();
      const onceki = D.krizOnceki ? GEZEGENLER.find((g) => g.id === D.krizOnceki.id) : null;
      ekran('34', `
        <div class="cam diyalog orta" style="border-color:var(--yesil)">
          <div class="onay-ikon">✓</div>
          <h2>Çevre krizi çözüldü!</h2>
          <p>Atıklar güvenle ayrıldı ve sulak alan zamanla toparlanmaya başladı. Yarım kalan görevin korundu.</p>
          <div class="sira-dugmeler">
            ${onceki ? `<button class="dugme ana" data-is="don">Önceki Göreve Dön (${temiz(onceki.ad)})</button>` : ''}
            <button class="dugme" data-is="harita">Galaksi Haritası</button>
          </div>
        </div>`, {
        don: () => {
          const step = D.krizOnceki ? D.krizOnceki.step : 0;
          D.krizOnceki = null;
          kaydet();
          gorevAc(onceki, step);
        },
        harita: () => { D.krizOnceki = null; kaydet(); haritaEkrani(); },
      });
    },
  });
}

/* ============================================================
   5. KARA DELİK & KURTARMA (PDF Sayfa 36–40)
   ============================================================ */
function karaDelikEkrani(gezegen, kurtulunca) {
  SES.karadelik();
  VFX.salla();
  const h = hayvan();
  ekran('02', `
    <div class="alarm-serit">⚠ Yanlış cevap · ${temiz(h.ad)} kara deliğe sürükleniyor</div>
    <div class="kapsul"><img src="assets/char/${h.id}.png" alt="${temiz(h.ad)}"></div>
    <div class="cam diyalog" data-karar hidden>
      <span class="etiket" style="color:var(--mor)">Kurtarma kararı</span>
      <h2>Seçtiğin hayvanı kurtarmak istiyor musun?</h2>
      <p>Bilimsel kurtarma sorusunu doğru yanıtlarsan ${temiz(h.ad.toLocaleLowerCase('tr'))} güvenli alana döner.</p>
      <div class="sira-dugmeler">
        <button class="dugme mor" data-is="evet">Evet, Kurtar</button>
        <button class="dugme" data-is="hayir">Hayır</button>
      </div>
    </div>`, {
    evet: () => kurtarmaSorusuEkrani(gezegen, kurtulunca),
    hayir: () => oyunSonuEkrani(gezegen, 'Kurtarmayı seçmedin.'),
  });

  const k = $('[data-karar]', ui);
  setTimeout(() => { if (k && k.isConnected) k.hidden = false; }, 1300);
}

function kurtarmaSorusuEkrani(gezegen, kurtulunca) {
  const h = hayvan();
  const havuz = kurtarmaSorulari(h);
  const soru = havuz[Math.floor(Math.random() * havuz.length)];
  const secenekler = mgKaristir(soru.secenekler.map((y, i) => ({ y, ok: i === soru.dogru })));

  ekran('02', `
    <div class="alarm-serit">Kurtarma sorusu · Tek şans</div>
    <div class="cam kurtarma-kutu">
      <div class="kurtarma-sol">
        <span class="etiket" style="color:var(--mor)">Kurtarma sorusu</span>
        <h3>${temiz(soru.soru)}</h3>
        <div class="mg-pill-grid">
          ${secenekler.map((s) => `<button class="mg-pill" data-ok="${s.ok}">${temiz(s.y)}</button>`).join('')}
        </div>
      </div>
      <img class="kurtarma-hayvan" src="assets/char/${h.id}.png" alt="${temiz(h.ad)}">
    </div>`);

  ui.querySelectorAll('[data-ok]').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.ok === 'true') {
        D.kurtarma++;
        kaydet();
        ekran('02', `
          <div class="cam diyalog" style="border-color:var(--yesil)">
            <div class="onay-ikon">✓</div>
            <h2>Kurtarma başarılı</h2>
            <p>${temiz(h.ad)} güvenli alana ulaştı. ${temiz(soru.aciklama)}</p>
            <button class="dugme ana" data-is="don">Göreve Dön</button>
          </div>
          <div class="kapsul guvenli"><img src="assets/char/${h.id}.png" alt=""></div>`, { don: kurtulunca });
      } else {
        oyunSonuEkrani(gezegen, `Kurtarma yanıtın yanlıştı. Doğru bilgi: ${soru.aciklama}`);
      }
    });
  });
}

/* Sadece bu gezegeni sıfırlar, diğer tamamlanan gezegenleri korur! */
function oyunSonuEkrani(gezegen, neden) {
  D.aktifGorev = null;
  kaydet();
  ekran('40', `
    <div class="cam diyalog orta" style="border-color:var(--mercan)">
      <div class="hata-ikon">✕</div>
      <h2>Görev sona erdi</h2>
      <p>${temiz(neden)}</p>
      <p class="ek">İyi haber: Diğer tamamlanan gezegenlerin (${D.biten.length}/12) korundu; yalnızca <b>${temiz(gezegen.tamAd)}</b> sıfırlandı.</p>
      <div class="sira-dugmeler">
        <button class="dugme ana" data-is="harita">Galaksi Haritasına Dön</button>
        <button class="dugme" data-is="tekrar">Bu Gezegeni Tekrar Dene</button>
      </div>
    </div>`, {
    harita: haritaEkrani,
    tekrar: () => gorevAc(gezegen, 0),
  });
}

/* ============================================================
   6. GÖZLEM DEFTERİ (KARŞILAŞTIRMA TABLOSU) & MACERAM (ROZETLER)
   ============================================================ */
function gozlemDefteriAc() {
  const satirlar = Object.values(HAYVANLAR).map((h) => `
    <tr class="${h.id === D.hayvan ? 'aktif-satir' : ''}">
      <td><b>${temiz(h.ad)}</b><br><small><i>${temiz(h.bilimselAd)}</i></small></td>
      <td>${temiz(h.tablo.sinif)}</td>
      <td>${temiz(h.tablo.iskelet)}</td>
      <td>${temiz(h.tablo.beslenme)}</td>
      <td>${temiz(h.tablo.solunum)}</td>
      <td>${temiz(h.tablo.ureme)}</td>
    </tr>`).join('');

  katman.innerHTML = `
    <div class="cam modal-genis">
      <div class="mg-row-head">
        <h3>📖 Gözlem Defteri · Karşılaştırma Tablosu</h3>
        <button class="dugme kucuk" data-is="kapat">Kapat ✕</button>
      </div>
      <p class="mg-sub">6 hayvanın temel biyolojik özellikleri (seçtiğin hayvan vurgulanmıştır):</p>
      <div class="tablo-sarici">
        <table class="karsilastirma-tablo">
          <thead><tr><th>Hayvan &amp; Bilimsel Ad</th><th>Sınıflandırma</th><th>İskelet</th><th>Beslenme</th><th>Solunum</th><th>Üreme</th></tr></thead>
          <tbody>${satirlar}</tbody>
        </table>
      </div>
      <p class="mg-note" style="margin-top:0.6em">Not: Köpek balığı, balıklar içinde kıkırdaklı balıklar grubunda yer alır.</p>
    </div>`;
  katman.hidden = false;
  $('[data-is="kapat"]', katman).addEventListener('click', pencereKapat);
}

function maceramAc() {
  const rozetHtml = ROZETLER.map((r) => {
    const kazandi = r.kosul(D);
    return `
      <div class="rozet-kart ${kazandi ? 'kazandi' : ''}">
        <span class="rozet-yildiz">${kazandi ? '✦' : '○'}</span>
        <div>
          <b>${temiz(r.ad)}</b>
          <small>${temiz(r.aciklama)}</small>
        </div>
      </div>`;
  }).join('');

  katman.innerHTML = `
    <div class="cam modal-genis">
      <div class="mg-row-head">
        <h3>🏅 Maceram · İlerleme ve Rozetler</h3>
        <button class="dugme kucuk" data-is="kapat">Kapat ✕</button>
      </div>
      <div class="ozet-satir">
        <span>Tamamlanan: ${D.biten.length}/12</span>
        <span>Puan: ${D.puan}</span>
        <span>Kurtarma: ${D.kurtarma}</span>
        <span>Zorluk: ${temiz(zorluk().ad)}</span>
      </div>
      <div class="rozet-grid">${rozetHtml}</div>
    </div>`;
  katman.hidden = false;
  $('[data-is="kapat"]', katman).addEventListener('click', pencereKapat);
}

/* ============================================================
   7. FİNAL: ROKET VE DÜNYA'YA VARIŞ (PDF Sayfa 41–43)
   ============================================================ */
function roketEkrani() {
  const h = hayvan();
  ekran('41', `
    <div class="cam diyalog">
      <span class="etiket" style="color:var(--yesil)">Gerekli görevler tamamlandı</span>
      <h2>Rokete bin</h2>
      <p>${temiz(h.ad)} Dünya yolculuğuna hazırlanıyor.</p>
      <button class="dugme ana" data-is="bin">▶ Rokete Geç</button>
    </div>
    <img class="final-hayvan" src="assets/char/${h.id}.png" alt="">`, { bin: yolculukEkrani });
}

function yolculukEkrani() {
  SES.roket();
  ekran('42', `
    <div class="cam diyalog">
      <span class="etiket">Rota · Dünya</span>
      <h2>Dünya’ya doğru</h2>
      <p>Roket galaksiden ayrılıyor ve Dünya’ya yöneliyor.</p>
      <button class="dugme ana" data-is="in">Dünya’ya İn ›</button>
    </div>`, { in: varisEkrani });
}

function varisEkrani() {
  const h = hayvan();
  const kazanilan = ROZETLER.filter((r) => r.kosul(D)).length;
  kayitSil();
  ekran('43', `
    <div class="cam diyalog" style="border-color:var(--yesil)">
      <div class="onay-ikon">✓</div>
      <h2>Dünya’ya ulaştın!</h2>
      <p>${temiz(h.ad)} (<i>${temiz(h.bilimselAd)}</i>) güvende. Galaksideki maceran tamamlandı.</p>
      <div class="ozet-satir">
        <span>Puan: ${D.puan}</span>
        <span>Rozetler: ${kazanilan}/${ROZETLER.length}</span>
        <span>Hata: ${D.hata}</span>
      </div>
      <div class="sira-dugmeler">
        <button class="dugme ana" data-is="yeniden">Yeni Hayvanla Oyna</button>
        <button class="dugme" data-is="defter">📖 Karşılaştırma Tablosu</button>
      </div>
    </div>
    <img class="final-hayvan" src="assets/char/${h.id}.png" alt="">`, {
    yeniden: baslikEkrani,
    ses: () => { SES.degistir(); haritaEkrani(); },
    defter: gozlemDefteriAc,
  });
}

/* ---------- Küresel düğme tıklama sesi & Başlat ---------- */
document.getElementById('sahne').addEventListener('click', (e) => {
  if (e.target.closest('button')) SES.tik();
});
baslikEkrani();
