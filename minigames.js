/* ============================================================
   HAYVANLAR GALAKSİSİ — İNTERAKTİF MİNİ-OYUN MOTORLARI
   ------------------------------------------------------------
   Her gezegenin kendine özgü, görsel ve etkileşimli bir oyun
   mekaniği vardır (büyüteç, X-ray iskelet kurma, besleme,
   canlı nehir temizliği, ekosistem simülatörü, zaman kaydırıcısı vb.).
   ============================================================ */

function mgTemiz(y) {
  return String(y).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function mgKaristir(d) {
  const a = d.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- X-Ray & Büyüteç için Şematik SVG Çizimleri ---------- */
function xraySvg(h) {
  if (h.iskeletTip === 'yok') {
    return `<svg class="xray-svg" viewBox="0 0 240 160">
      <g stroke="#ffb3d1" stroke-width="3" fill="none" opacity="0.9">
        <ellipse cx="125" cy="52" rx="34" ry="26" stroke-dasharray="5 4"/>
        <path d="M98 70 Q65 95 45 128 M110 74 Q85 110 75 142 M122 76 Q116 115 115 148 M136 76 Q146 114 156 144 M148 72 Q178 100 198 130"/>
        <circle cx="122" cy="78" r="6" fill="#ff9a85" stroke="#fff"/>
      </g>
      <text x="120" y="152" text-anchor="middle" fill="#ffb3d1" font-size="11" font-weight="700">SERT İÇ İSKELET YOK · KASLI DOKU</text>
    </svg>`;
  }
  if (h.iskeletTip === 'kikirdak') {
    return `<svg class="xray-svg" viewBox="0 0 240 160">
      <g stroke="#7ce8ff" stroke-width="3.2" fill="none" stroke-linecap="round">
        <path d="M35 80 Q115 58 195 78" stroke-dasharray="7 4"/>
        <path d="M105 64 L118 32 L134 62"/>
        <path d="M35 80 L16 52 M35 80 L20 112"/>
        <path d="M155 68 Q175 62 204 78 Q176 92 155 88"/>
        <path d="M138 72 L138 92 M146 71 L146 91 M154 71 L154 90"/>
      </g>
      <text x="120" y="148" text-anchor="middle" fill="#7ce8ff" font-size="11" font-weight="700">ESNEK KIKIRDAK İÇ İSKELET</text>
    </svg>`;
  }
  return `<svg class="xray-svg" viewBox="0 0 240 160">
    <g stroke="#e8f7ff" stroke-width="3.2" fill="none" stroke-linecap="round">
      <ellipse cx="64" cy="54" rx="20" ry="15"/>
      <path d="M84 58 Q128 50 176 74"/>
      <path d="M98 58 Q96 86 108 96 M112 56 Q110 86 122 96 M126 57 Q124 85 136 94 M140 60 Q138 84 148 92"/>
      <path d="M92 92 L82 132 M162 76 L184 108 L166 134"/>
    </g>
    <text x="120" y="150" text-anchor="middle" fill="#e8f7ff" font-size="11" font-weight="700">KEMİK İÇ İSKELET · OMURGA &amp; KABURGA</text>
  </svg>`;
}

function agizSvg(tur, sabotajli) {
  if (sabotajli) {
    return `<svg viewBox="0 0 180 120" class="agiz-svg">
      <rect x="10" y="10" width="160" height="100" rx="14" fill="rgba(90,28,135,0.45)" stroke="#d9b8ff" stroke-width="2" stroke-dasharray="6 4"/>
      <path d="M40 65 L52 44 L64 65 L76 44 L88 65 L100 44 L112 65 L124 44 L136 65" fill="none" stroke="#ff7ce5" stroke-width="4" stroke-linejoin="round"/>
      <text x="90" y="96" text-anchor="middle" fill="#f0d5ff" font-size="11" font-weight="700">⚠ ZÜLAL HOLOGRAMI</text>
    </svg>`;
  }
  const cizimler = {
    'tavsan-dis': `<svg viewBox="0 0 180 120" class="agiz-svg">
      <path d="M35 35 Q90 18 145 35" stroke="#f3d9a0" stroke-width="3" fill="none"/>
      <rect x="66" y="34" width="14" height="32" rx="3" fill="#fff" stroke="#8fe9f0" stroke-width="2"/>
      <rect x="84" y="34" width="14" height="32" rx="3" fill="#fff" stroke="#8fe9f0" stroke-width="2"/>
      <rect x="104" y="34" width="10" height="18" rx="2" fill="#d9f4ff" opacity="0.85"/>
      <rect x="120" y="54" width="12" height="14" rx="2" fill="#cde8f5"/><rect x="134" y="54" width="12" height="14" rx="2" fill="#cde8f5"/>
      <text x="90" y="104" text-anchor="middle" fill="#8fe9f0" font-size="10.5" font-weight="700">2 ÇİFT KESİCİ DİŞ + AZI DİŞLERİ</text>
    </svg>`,
    'kartal-gaga': `<svg viewBox="0 0 180 120" class="agiz-svg">
      <path d="M34 40 Q116 24 146 76 Q128 62 96 62 L34 62 Z" fill="#ffd38a" stroke="#fff" stroke-width="2"/>
      <path d="M34 64 L112 64 Q94 78 34 74 Z" fill="#d8a24a"/>
      <text x="90" y="104" text-anchor="middle" fill="#ffd38a" font-size="10.5" font-weight="700">DİŞ YOK · KIVRIK KANCALI GAGA</text>
    </svg>`,
    'yilan-dis': `<svg viewBox="0 0 180 120" class="agiz-svg">
      <path d="M30 48 Q90 24 150 48" stroke="#cbe58a" stroke-width="4" fill="none"/>
      <path d="M55 46 L52 60 M72 42 L69 56 M90 40 L87 54 M108 42 L105 56 M125 46 L122 60" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M30 78 Q90 98 150 78" stroke="#cbe58a" stroke-width="3" fill="none" stroke-dasharray="5 3"/>
      <text x="90" y="108" text-anchor="middle" fill="#cbe58a" font-size="10.5" font-weight="700">KÜÇÜK SİVRİ DİŞLER · ZEHİRSİZ</text>
    </svg>`,
    'kopekbaligi-dis': `<svg viewBox="0 0 180 120" class="agiz-svg">
      <path d="M28 34 L44 64 L60 34 L76 64 L92 34 L108 64 L124 34 L140 64 L152 34" fill="#fff" stroke="#9fd8ff" stroke-width="2"/>
      <path d="M36 22 L48 42 L60 22 L72 42 L84 22 L96 42 L108 22 L120 42 L132 22" fill="rgba(159,216,255,0.45)"/>
      <text x="90" y="104" text-anchor="middle" fill="#9fd8ff" font-size="10.5" font-weight="700">ÇOK SIRALI YENİLENEN ÜÇGEN DİŞLER</text>
    </svg>`,
    'kurbaga-dil': `<svg viewBox="0 0 180 120" class="agiz-svg">
      <path d="M28 52 Q85 36 144 52" stroke="#b6ea8c" stroke-width="4" fill="none"/>
      <path d="M46 52 L46 58 M62 50 L62 56 M78 49 L78 55" stroke="#fff" stroke-width="2"/>
      <path d="M48 64 Q102 64 148 42" stroke="#ff8fa3" stroke-width="8" stroke-linecap="round" fill="none"/>
      <circle cx="152" cy="40" r="6" fill="#ff8fa3"/>
      <text x="90" y="104" text-anchor="middle" fill="#b6ea8c" font-size="10.5" font-weight="700">ÜST ÇENE DİŞLERİ + YAPIŞKAN DİL</text>
    </svg>`,
    'ahtapot-gaga': `<svg viewBox="0 0 180 120" class="agiz-svg">
      <path d="M58 64 Q90 22 122 64 Q90 50 58 64 Z" fill="#ffb3d1" stroke="#fff" stroke-width="2"/>
      <path d="M64 68 Q90 96 116 68" stroke="#ffd38a" stroke-width="3" fill="none" stroke-dasharray="4 3"/>
      <text x="90" y="106" text-anchor="middle" fill="#ffb3d1" font-size="10.5" font-weight="700">PAPAĞAN GAGASI + RADULA</text>
    </svg>`,
  };
  return cizimler[tur] || cizimler['tavsan-dis'];
}

const MOUTH_PHOTOS = new Set(['tavsan', 'kartal', 'kopekbaligi', 'kurbaga', 'ahtapot']);

function agizGorselHtml(h, sabotajli) {
  if (!sabotajli && MOUTH_PHOTOS.has(h.id)) {
    return `<img class="mg-mag-photo" src="assets/mouth/${h.id}.jpg" alt="${mgTemiz(h.agizDetay.gercekBaslik)}">`;
  }
  return agizSvg(h.agizDetay.svgTur, sabotajli);
}
const MINIGAMES = {

  /* ---------- 1. SINIFLANDIRMA GEZEGENİ ---------- */
  sinif(el, h, ctx) {
    let phase = ctx.startStep || 0;
    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        el.innerHTML = `
          <div class="mg-stage mg-portal-stage">
            <img class="mg-bg" src="assets/bg/20.jpg" alt="">
            <div class="mg-portal left" data-portal="Omurgalı" tabindex="0" role="button">
              <span class="mg-portal-icon">${SIMGELER.sinif}</span>
              <b>Omurgalı</b>
              <small>Omurgası olan hayvanlar</small>
            </div>
            <div class="mg-portal right" data-portal="Omurgasız" tabindex="0" role="button">
              <span class="mg-portal-icon">${SIMGELER.sinif}</span>
              <b>Omurgasız</b>
              <small>Omurgası olmayan hayvanlar</small>
            </div>
            <div class="mg-drag-animal" draggable="true" title="Kapıya sürükle veya kapıya tıkla">
              <img src="assets/char/${h.id}.png" alt="${mgTemiz(h.ad)}">
              <span>${mgTemiz(h.ad)} · Sürükle veya kapı seç</span>
            </div>
          </div>
          <div class="mg-bar">
            <span><b>1. Adım:</b> ${mgTemiz(h.i)} doğru kapıya sürükle ya da uygun kapıya dokun.</span>
          </div>`;

        const sec = (secilen) => {
          if (secilen === h.ustGrup) {
            ctx.toast('dogru', `${h.ad} → ${h.ustGrup}`,
              h.ustGrup === 'Omurgalı'
                ? `${h.in} sırtı boyunca uzanan omurgası vardır; bu yüzden omurgalıdır.`
                : `${h.in} omurgası ve sert iç iskeleti yoktur; bu yüzden omurgasızdır.`,
              () => { phase = 1; render(); });
          } else {
            ctx.onMistake(`${h.ad} bu kapıya ait değil.`, 'Hayvanın gövdesinde omurga olup olmadığını düşün.');
          }
        };

        el.querySelectorAll('[data-portal]').forEach((p) => {
          p.addEventListener('click', () => sec(p.dataset.portal));
          p.addEventListener('dragover', (e) => { e.preventDefault(); p.classList.add('over'); });
          p.addEventListener('dragleave', () => p.classList.remove('over'));
          p.addEventListener('drop', (e) => { e.preventDefault(); p.classList.remove('over'); sec(p.dataset.portal); });
        });
      } else {
        const acilan = new Set();
        const gruplar = h.ustGrup === 'Omurgalı'
          ? ['Memeli', 'Kuş', 'Sürüngen', 'Balık (Kıkırdaklı)', 'İki yaşamlı']
          : ['Yumuşakça', 'Eklem bacaklı', 'Solucan', 'Derisi dikenli'];

        el.innerHTML = `
          <div class="mg-split">
            <div class="mg-card-panel">
              <div class="mg-animal-badge">
                <img src="assets/char/${h.id}.png" alt="">
                <div>
                  <h4>${mgTemiz(h.ad)}</h4>
                  <small><i>${mgTemiz(h.bilimselAd)}</i> · ${mgTemiz(h.ustGrup)}</small>
                </div>
              </div>
              <p class="mg-sub">Gözlem kartlarına dokunarak ipuçlarını aç:</p>
              <div class="mg-trait-list">
                ${h.sinifOzellikleri.map((o, idx) => `
                  <button class="mg-trait-btn" data-t="${idx}">
                    <b>${mgTemiz(o.etiket)}</b>
                    <span class="mg-trait-val">İncelemek için dokun</span>
                  </button>`).join('')}
              </div>
            </div>
            <div class="mg-card-panel">
              <h4>2. Adım: ${mgTemiz(h.ustGrup)} grubunu seç</h4>
              <p class="mg-sub">Özelliklere bakarak ${mgTemiz(h.in.toLocaleLowerCase('tr'))} sınıfını belirle:</p>
              <div class="mg-pill-grid">
                ${mgKaristir(gruplar).map((g) => `<button class="mg-pill" data-g="${mgTemiz(g)}">${mgTemiz(g)}</button>`).join('')}
              </div>
            </div>
          </div>`;

        el.querySelectorAll('[data-t]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.t);
            acilan.add(idx);
            btn.classList.add('acik');
            btn.querySelector('.mg-trait-val').textContent = h.sinifOzellikleri[idx].deger;
          });
        });

        el.querySelectorAll('[data-g]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.g === h.grup) {
              ctx.onComplete(`${h.ad} (${h.bilimselAd}), ${h.ustGrup.toLocaleLowerCase('tr')} hayvanlar içinde ${h.grup} grubunda sınıflandırıldı.`);
            } else {
              ctx.onMistake(`${h.ad}, ${btn.dataset.g} grubunda değildir.`, 'Sol taraftaki özellik kartlarını açıp vücut örtüsü ve üreme biçimine bak.');
            }
          });
        });
      }
    };
    render();
  },

  /* ---------- 2. İSKELET GEZEGENİ (X-Ray Tarayıcı + Parça Yerleştirme / Esneklik) ---------- */
  iskelet(el, h, ctx) {
    let phase = ctx.startStep || 0;

    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        let tarandi = false;
        el.innerHTML = `
          <div class="mg-split">
            <div class="mg-xray-box" id="xray-box">
              <img class="mg-xray-animal" src="assets/char/${h.id}.png" alt="${mgTemiz(h.ad)}" draggable="false">
              <div class="mg-xray-lens" id="xray-lens">
                <img class="mg-xray-img" src="assets/xray/${h.id}.jpg" alt="Röntgen görüntüsü" draggable="false">
              </div>
              <div class="mg-xray-hint">Röntgen tarayıcıyı hayvanın üzerinde gezdir</div>
            </div>
            <div class="mg-card-panel">
              <h4>1. Adım: Röntgen Taraması</h4>
              <p class="mg-sub">Tarayıcıyı ${mgTemiz(h.in.toLocaleLowerCase('tr'))} gövdesinde gezdirerek iç destek yapısını gör, sonra doğru türü seç.</p>
              <div class="mg-pill-grid tek">
                <button class="mg-pill" data-tip="kemik">🦴 Kemik iç iskelet</button>
                <button class="mg-pill" data-tip="kikirdak">🦈 Kıkırdak iç iskelet</button>
                <button class="mg-pill" data-tip="yok">🐙 Sert iç iskelet yok (kaslı yumuşak gövde)</button>
              </div>
              <p class="mg-note" id="xray-durum">Durum: Hayvanı taramaya başla...</p>
            </div>
          </div>`;

        const box = el.querySelector('#xray-box');
        const lens = el.querySelector('#xray-lens');
        const durum = el.querySelector('#xray-durum');
        const move = (e) => {
          const r = box.getBoundingClientRect();
          const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
          const y = Math.max(0, Math.min(r.height, e.clientY - r.top));
          lens.style.setProperty('--mx', `${x}px`);
          lens.style.setProperty('--my', `${y}px`);
          lens.classList.add('aktif');
          if (!tarandi) {
            tarandi = true;
            if (typeof SES !== 'undefined') SES.kilit();
            durum.textContent = '✓ İç yapı görüntülendi! Şimdi doğru destek yapısını seç.';
            durum.classList.add('ok');
          }
        };
        box.addEventListener('pointermove', move);
        box.addEventListener('pointerdown', move);

        el.querySelectorAll('[data-tip]').forEach((b) => {
          b.addEventListener('click', () => {
            if (b.dataset.tip === h.iskeletTip) {
              ctx.toast('dogru', 'İç yapı doğrulandı!', h.biyoloji.iskelet, () => { phase = 1; render(); });
            } else {
              ctx.onMistake('Röntgen görüntüsü bu seçenekle uyuşmuyor.', 'Tarayıcıyı hayvanın sırtı ve gövdesi boyunca gezdirip iç yapıyı incele.');
            }
          });
        });
      } else if (h.iskeletTip === 'yok') {
        // Ahtapot için özel: Dar kaya yarığından esneyerek geçiş mini-oyunu!
        el.innerHTML = `
          <div class="mg-split">
            <div class="mg-crevice-stage">
              <div class="mg-rock top">KAYA TAVANI</div>
              <div class="mg-crevice-gap">
                <img src="assets/char/ahtapot.png" id="octo-img" class="mg-octo" alt="Ahtapot">
              </div>
              <div class="mg-rock bottom">KAYA TABANI</div>
            </div>
            <div class="mg-card-panel">
              <h4>2. Adım: Esnek Gövde Deneyi</h4>
              <p class="mg-sub">Ahtapotun sert bir iç iskeleti yoktur. Kaydırıcıyı ileri çekerek dar kaya yarığından nasıl geçtiğini gözlemle!</p>
              <label class="mg-slider-label">
                <span>Yarıktan geçiş: <b id="octo-pct">0%</b></span>
                <input type="range" id="octo-range" min="0" max="100" value="0">
              </label>
              <p class="mg-note" id="octo-msg">Ahtapotu yarığın öbür tarafına geçir.</p>
              <button class="dugme ana" id="octo-done" disabled>Gözlemi Tamamla</button>
            </div>
          </div>`;
        const range = el.querySelector('#octo-range');
        const img = el.querySelector('#octo-img');
        const pct = el.querySelector('#octo-pct');
        const msg = el.querySelector('#octo-msg');
        const done = el.querySelector('#octo-done');
        range.addEventListener('input', () => {
          const v = Number(range.value);
          pct.textContent = `${v}%`;
          const squeeze = 1 - Math.sin((v / 100) * Math.PI) * 0.48;
          img.style.transform = `translateX(${(v - 50) * 1.4}%) scaleY(${squeeze.toFixed(2)}) scaleX(${(1 + (1 - squeeze) * 0.5).toFixed(2)})`;
          if (v >= 92) {
            msg.textContent = '✓ Başarılı! Sert kemik olmadığı için kaslı gövdesi biçim değiştirip yarıktan geçti.';
            msg.classList.add('ok');
            done.disabled = false;
          }
        });
        done.addEventListener('click', () => ctx.onComplete(h.biyoloji.iskelet + ' Vücudundaki tek sert yapı ağız gagasıdır.'));
      } else {
        // Kemik ve Kıkırdak hayvanlar için: Parçaları silüete sürükle / oturt!
        const yerlesen = new Set();
        let seciliParca = h.iskeletParcalar[0].id;
        const ciz = () => {
          const kalan = h.iskeletParcalar.filter((p) => !yerlesen.has(p.id));
          if (!yerlesen.has(seciliParca) && kalan.length) { /* koru */ }
          else seciliParca = kalan[0] ? kalan[0].id : null;

          el.innerHTML = `
            <div class="mg-split">
              <div class="mg-silhouette-box">
                <img src="assets/xray/${h.id}.jpg" class="mg-sil-img xray-bg" alt="">
                ${h.iskeletParcalar.map((p) => `
                  <button class="mg-socket ${yerlesen.has(p.id) ? 'dolu' : ''} ${seciliParca ? 'hedef' : ''}"
                    style="left:${p.x}%;top:${p.y}%" data-slot="${p.id}" title="${mgTemiz(p.ipucu)}">
                    ${yerlesen.has(p.id) ? `✓ ${mgTemiz(p.ad)}` : '?'}
                  </button>`).join('')}
              </div>
              <div class="mg-card-panel">
                <h4>2. Adım: İskelet Modelini Kur</h4>
                <p class="mg-sub">Aşağıdaki ${h.iskeletTip === 'kikirdak' ? 'kıkırdak' : 'kemik'} parçalarını hayvanın üzerindeki doğru yerlere sürükle veya tıkla (${yerlesen.size}/${h.iskeletParcalar.length}).</p>
                <div class="mg-parts">
                  ${h.iskeletParcalar.map((p) => `
                    <button class="mg-part ${yerlesen.has(p.id) ? 'bitti' : ''} ${seciliParca === p.id ? 'secili' : ''}"
                      draggable="${!yerlesen.has(p.id)}" data-part="${p.id}" ${yerlesen.has(p.id) ? 'disabled' : ''}>
                      <b>${mgTemiz(p.ad)}</b>
                      <small>${mgTemiz(p.ipucu)}</small>
                    </button>`).join('')}
                </div>
              </div>
            </div>`;

          el.querySelectorAll('[data-part]').forEach((b) => {
            b.addEventListener('click', () => { seciliParca = b.dataset.part; ciz(); });
            b.addEventListener('dragstart', (e) => { seciliParca = b.dataset.part; e.dataTransfer.setData('text/plain', b.dataset.part); });
          });

          const yerlestir = (slotId, partId, slotEl) => {
            if (!partId || yerlesen.has(slotId)) return;
            if (slotId === partId) {
              yerlesen.add(slotId);
              if (typeof SES !== 'undefined') SES.besle();
              if (typeof VFX !== 'undefined') { VFX.parcacik(slotEl, '#8ef0b2', 14); VFX.yazi(slotEl, '✓', '#8ef0b2'); }
              if (yerlesen.size === h.iskeletParcalar.length) {
                ctx.onComplete(h.biyoloji.iskelet);
              } else {
                ciz();
              }
            } else {
              const p = h.iskeletParcalar.find((x) => x.id === partId);
              ctx.onMistake(`"${p.ad}" bu bölgeye ait değil.`, p.ipucu);
            }
          };

          el.querySelectorAll('[data-slot]').forEach((s) => {
            s.addEventListener('click', () => yerlestir(s.dataset.slot, seciliParca, s));
            s.addEventListener('dragover', (e) => { e.preventDefault(); s.classList.add('over'); });
            s.addEventListener('dragleave', () => s.classList.remove('over'));
            s.addEventListener('drop', (e) => {
              e.preventDefault(); s.classList.remove('over');
              yerlestir(s.dataset.slot, e.dataTransfer.getData('text/plain') || seciliParca, s);
            });
          });
        };
        ciz();
      }
    };
    render();
  },

  /* ---------- 3. DİŞ VE AĞIZ YAPISI GEZEGENİ (Gerçek Büyüteç + Zülal Sabotajı) ---------- */
  agiz(el, h, ctx) {
    let sabotajVar = true;
    let odakBulundu = false;
    const d = h.agizDetay;

    const render = () => {
      el.innerHTML = `
        <div class="mg-split">
          <div class="mg-lens-stage" id="lens-stage">
            <img src="assets/char/${h.id}.png" class="mg-lens-animal" alt="${mgTemiz(h.ad)}" draggable="false">
            <div class="mg-mouth-marker ${sabotajVar ? 'sabotaj' : 'temiz'}" style="left:${d.odakX}%;top:${d.odakY}%"></div>
            <div class="mg-magnifier" id="magnifier">
              <div class="mg-mag-inner">${agizGorselHtml(h, sabotajVar)}</div>
            </div>
            <div class="mg-xray-hint">${sabotajVar ? 'Büyüteci hayvanın ağız bölgesine götür!' : '✓ Gerçek ağız yapısı ortaya çıktı!'}</div>
          </div>
          <div class="mg-card-panel">
            ${sabotajVar ? `
              <div class="mg-zulal-box">
                <img src="assets/char/zulal-yuz.png" alt="Zülal">
                <div>
                  <small>Zülal’in sahte iddiası</small>
                  <p>«${mgTemiz(d.zulalSahte)}»</p>
                </div>
              </div>
              <p class="mg-sub">Büyüteci ${mgTemiz(h.in.toLocaleLowerCase('tr'))} ağız bölgesinin üzerine getirerek sahte hologramı yakala ve temizle.</p>
              <button class="dugme mor" id="temizle-btn" ${odakBulundu ? '' : 'disabled'}>
                ${odakBulundu ? '✨ Sahte Hologramı Temizle!' : '🔍 Önce büyüteçle ağız bölgesini tara'}
              </button>
            ` : `
              <span class="etiket" style="color:var(--yesil)">✓ Gerçek Gözlem</span>
              <h4>${mgTemiz(d.gercekBaslik)}</h4>
              <p class="mg-sub">${mgTemiz(d.gercekAciklama)}</p>
              <p class="mg-sub"><b>Şimdi bu ağız yapısının beslenme işlevini seç:</b></p>
              <div class="mg-pill-grid tek">
                ${mgKaristir(d.islevler).map((is) => `<button class="mg-pill" data-ok="${is.dogru}">${mgTemiz(is.ad)}</button>`).join('')}
              </div>
            `}
          </div>
        </div>`;

      const stage = el.querySelector('#lens-stage');
      const mag = el.querySelector('#magnifier');
      const temizle = el.querySelector('#temizle-btn');

      const move = (e) => {
        const r = stage.getBoundingClientRect();
        const px = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
        const py = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
        mag.style.left = `${px}%`;
        mag.style.top = `${py}%`;
        mag.classList.add('aktif');
        const dist = Math.hypot(px - d.odakX, py - d.odakY);
        if (dist < 26) {
          mag.classList.add('kilitli');
          if (sabotajVar && !odakBulundu) {
            odakBulundu = true;
            if (typeof SES !== 'undefined') SES.kilit();
            if (temizle) {
              temizle.disabled = false;
              temizle.textContent = '✨ Sahte Hologramı Temizle!';
            }
          }
        } else {
          mag.classList.remove('kilitli');
        }
      };
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerdown', move);

      if (temizle) {
        temizle.addEventListener('click', () => {
          sabotajVar = false;
          if (typeof SES !== 'undefined') SES.temizle();
          if (typeof VFX !== 'undefined') VFX.parcacik(el.querySelector('.mg-mouth-marker'), '#d3adff', 20);
          ctx.toast('dogru', 'Zülal’in yanıltması temizlendi!', d.zulalAciklama, render);
        });
      }

      el.querySelectorAll('[data-ok]').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.ok === 'true') {
            ctx.onComplete(h.biyoloji.agiz);
          } else {
            ctx.onMistake('Bu işlev ağız yapısıyla uyuşmuyor.', d.gercekBaslik);
          }
        });
      });
    };
    render();
  },

  /* ---------- 4. BESİN GEZEGENİ (Canlı Besleme İstasyonu) ---------- */
  besin(el, h, ctx) {
    const hedef = Math.min(ctx.zorluk.besinHedef, h.besin.items.filter((i) => i.dogru).length);
    const yenen = new Set();
    let beslendi = false;
    const karisik = mgKaristir(h.besin.items);

    const render = () => {
      el.innerHTML = `
        <div class="mg-split">
          <div class="mg-feed-zone" id="feed-zone">
            <div class="mg-meter">
              <span>Beslenme Enerjisi</span>
              <div class="mg-meter-bar"><i style="width:${(yenen.size / hedef) * 100}%"></i></div>
              <b>${yenen.size}/${hedef}</b>
            </div>
            <img src="assets/char/${h.id}.png" class="mg-feed-animal" id="feed-animal" alt="${mgTemiz(h.ad)}">
            <p class="mg-note">${beslendi ? '✓ Hayvan doydu! Sağdan beslenme grubunu seç.' : 'Uygun besinleri hayvanın üzerine sürükle veya tıkla.'}</p>
            ${h.besin.iribasNot ? `<p class="mg-info-chip">💡 ${mgTemiz(h.besin.iribasNot)}</p>` : ''}
          </div>
          <div class="mg-card-panel">
            ${!beslendi ? `
              <h4>Doğal Besinleri Seç</h4>
              <div class="mg-food-grid">
                ${karisik.map((it, idx) => `
                  <button class="mg-food ${yenen.has(idx) ? 'bitti' : ''}" draggable="${!yenen.has(idx)}" data-f="${idx}" ${yenen.has(idx) ? 'disabled' : ''}>
                    <span class="mg-food-ico">${it.ikon}</span>
                    <b>${mgTemiz(it.ad)}</b>
                  </button>`).join('')}
              </div>
            ` : `
              <span class="etiket" style="color:var(--yesil)">✓ Beslenme Tamam</span>
              <h4>${mgTemiz(h.ad)} hangi gruptadır?</h4>
              <p class="mg-sub">Seçtiğin doğal besinlere göre beslenme tercihini belirle:</p>
              <div class="mg-pill-grid">
                <button class="mg-pill" data-tip="Otçul">🌿 Otçul</button>
                <button class="mg-pill" data-tip="Etçil">🥩 Etçil</button>
                <button class="mg-pill" data-tip="Hepçil">🍽️ Hepçil</button>
              </div>
            `}
          </div>
        </div>`;

      const besle = (idx) => {
        if (yenen.has(idx) || beslendi) return;
        const item = karisik[idx];
        const animal = el.querySelector('#feed-animal');
        if (item.dogru) {
          yenen.add(idx);
          if (typeof SES !== 'undefined') SES.besle();
          if (typeof VFX !== 'undefined') { VFX.parcacik(animal, '#8ef0b2', 14); VFX.yazi(animal, '+1 Enerji', '#8ef0b2'); }
          if (animal) { animal.classList.add('hop'); setTimeout(() => animal.classList.remove('hop'), 400); }
          if (yenen.size >= hedef) beslendi = true;
          render();
        } else {
          ctx.onMistake(`${item.ad}, ${h.in.toLocaleLowerCase('tr')} doğal besini değil.`, item.neden);
        }
      };

      const zone = el.querySelector('#feed-zone');
      zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('over'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault(); zone.classList.remove('over');
        const idx = Number(e.dataTransfer.getData('text/plain'));
        if (!Number.isNaN(idx)) besle(idx);
      });

      el.querySelectorAll('[data-f]').forEach((b) => {
        b.addEventListener('click', () => besle(Number(b.dataset.f)));
        b.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', b.dataset.f));
      });

      el.querySelectorAll('[data-tip]').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.tip === h.besin.tip) {
            ctx.onComplete(h.biyoloji.besin);
          } else {
            ctx.onMistake(`${h.ad}, ${b.dataset.tip.toLocaleLowerCase('tr')} değildir.`, 'Az önce verdiğin besinlerin bitkisel mi hayvansal mı olduğunu hatırla.');
          }
        });
      });
    };
    render();
  },

  /* ---------- 5. YAŞAM ALANI GEZEGENİ (Habitat Kurucu) ---------- */
  habitat(el, h, ctx) {
    const uygunSet = new Set(h.habitat.uygunlar);
    const yanlislar = mgKaristir(BIYOMLAR.filter((b) => !uygunSet.has(b.id))).slice(0, ctx.zorluk.id === 'kolay' ? 2 : 3);
    const biyomlar = mgKaristir([...BIYOMLAR.filter((b) => uygunSet.has(b.id)), ...yanlislar]);
    const secilenBiyom = new Set();
    const acilanGereksinim = new Set();
    let phase = ctx.startStep || 0;

    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        el.innerHTML = `
          <div class="mg-card-panel full">
            <div class="mg-row-head">
              <h4>1. Adım: ${mgTemiz(h.in)} yaşayabileceği tüm ortamları seç</h4>
              <span class="etiket">${secilenBiyom.size}/${uygunSet.size} uygun alan</span>
            </div>
            <p class="mg-sub">Bir türün birden fazla uygun yaşam alanı olabilir. Uygun kartlara dokun:</p>
            <div class="mg-biome-grid">
              ${biyomlar.map((b) => `
                <button class="mg-biome ${secilenBiyom.has(b.id) ? 'secili' : ''}" data-b="${b.id}">
                  <span class="mg-biome-ico">${b.ikon}</span>
                  <b>${mgTemiz(b.ad)}</b>
                  ${secilenBiyom.has(b.id) ? `<img class="mg-mini-token" src="assets/char/${h.id}.png" alt="">` : ''}
                </button>`).join('')}
            </div>
          </div>`;

        el.querySelectorAll('[data-b]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.b;
            if (secilenBiyom.has(id)) return;
            if (uygunSet.has(id)) {
              secilenBiyom.add(id);
              if (secilenBiyom.size === uygunSet.size) {
                ctx.toast('dogru', 'Uygun yaşam alanları bulundu!', h.biyoloji.habitat, () => { phase = 1; render(); });
              } else render();
            } else {
              ctx.onMistake(`${h.ad} bu ortamda yaşayamaz.`, 'Su, besin ve solunum gereksinimlerini düşün.');
            }
          });
        });
      } else {
        const gList = [
          { id: 'su', ad: 'Su', ikon: '💧', val: h.habitat.gereksinimler.su },
          { id: 'besin', ad: 'Besin', ikon: '🍃', val: h.habitat.gereksinimler.besin },
          { id: 'barinma', ad: 'Barınma', ikon: '🏕️', val: h.habitat.gereksinimler.barinma },
          { id: 'ureme', ad: 'Üreme', ikon: '🥚', val: h.habitat.gereksinimler.ureme },
        ];
        el.innerHTML = `
          <div class="mg-card-panel full">
            <div class="mg-row-head">
              <h4>2. Adım: Habitatın 4 Yaşam Gereksinimini Etkinleştir</h4>
              <div class="mg-meter inline">
                <div class="mg-meter-bar"><i style="width:${(acilanGereksinim.size / 4) * 100}%"></i></div>
                <b>%${acilanGereksinim.size * 25}</b>
              </div>
            </div>
            <p class="mg-sub">Her gereksinim düğmesine dokunarak ${mgTemiz(h.in.toLocaleLowerCase('tr'))} bu ortamda neden yaşayabildiğini doğrula:</p>
            <div class="mg-pillar-grid">
              ${gList.map((g) => `
                <button class="mg-pillar ${acilanGereksinim.has(g.id) ? 'acik' : ''}" data-p="${g.id}">
                  <span>${g.ikon}</span>
                  <b>${g.ad}</b>
                  <small>${acilanGereksinim.has(g.id) ? mgTemiz(g.val) : 'Doğrulamak için dokun'}</small>
                </button>`).join('')}
            </div>
            <div class="mg-right-actions">
              <button class="dugme ana" id="hab-ok" ${acilanGereksinim.size < 4 ? 'disabled' : ''}>Habitatı Onayla</button>
            </div>
          </div>`;

        el.querySelectorAll('[data-p]').forEach((b) => {
          b.addEventListener('click', () => { acilanGereksinim.add(b.dataset.p); render(); });
        });
        el.querySelector('#hab-ok').addEventListener('click', () => ctx.onComplete(h.biyoloji.habitat));
      }
    };
    render();
  },

  /* ---------- 6. ADAPTASYON GEZEGENİ (Hayvan Üzerinde Keşif + Kamuflaj + Zülal) ---------- */
  adaptasyon(el, h, ctx) {
    const kesfedilen = new Set();
    let kamuflajAktif = false;
    let phase = ctx.startStep || 0;

    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        const sonIdx = [...kesfedilen].pop();
        const sonNokta = sonIdx !== undefined ? h.adaptasyonNoktalar[sonIdx] : null;
        el.innerHTML = `
          <div class="mg-split">
            <div class="mg-hotspot-stage ${kamuflajAktif ? 'kamuflaj' : ''}">
              <img src="assets/char/${h.id}.png" class="mg-hot-animal" alt="${mgTemiz(h.ad)}">
              ${h.adaptasyonNoktalar.map((n, idx) => `
                <button class="mg-hotspot ${kesfedilen.has(idx) ? 'acik' : ''}" style="left:${n.x}%;top:${n.y}%" data-h="${idx}">
                  ${kesfedilen.has(idx) ? '✓' : '+'}
                </button>`).join('')}
              ${h.id === 'ahtapot' && kesfedilen.has(0) ? `
                <button class="dugme kucuk mg-camo-btn" id="camo-btn">
                  ${kamuflajAktif ? '🎨 Normal Renge Dön' : '🪸 Kamuflajı Dene!'}
                </button>` : ''}
            </div>
            <div class="mg-card-panel">
              <h4>1. Adım: Adaptasyon Noktalarını Keşfet (${kesfedilen.size}/${h.adaptasyonNoktalar.length})</h4>
              <p class="mg-sub">${mgTemiz(h.in)} üzerindeki parlayan <b>+</b> noktalarına dokunarak her özelliğin faydasını gör:</p>
              ${sonNokta ? `
                <div class="mg-discovery">
                  <b>✦ ${mgTemiz(sonNokta.ad)}</b>
                  <p>${mgTemiz(sonNokta.fayda)}</p>
                </div>` : '<p class="mg-note">Başlamak için hayvanın üzerindeki bir noktaya dokun.</p>'}
              <div class="mg-right-actions">
                <button class="dugme ana" id="ad-next" ${kesfedilen.size < h.adaptasyonNoktalar.length ? 'disabled' : ''}>Zülal’in İddiasına Geç ›</button>
              </div>
            </div>
          </div>`;

        el.querySelectorAll('[data-h]').forEach((b) => {
          b.addEventListener('click', () => { kesfedilen.add(Number(b.dataset.h)); render(); });
        });
        const camo = el.querySelector('#camo-btn');
        if (camo) camo.addEventListener('click', () => { kamuflajAktif = !kamuflajAktif; render(); });
        el.querySelector('#ad-next').addEventListener('click', () => { phase = 1; render(); });
      } else {
        const z = h.adaptasyonZulal;
        const secenekler = mgKaristir([
          { metin: z.dogruCevap, ok: true },
          { metin: z.yanlisCevap, ok: false },
        ]);
        el.innerHTML = `
          <div class="mg-card-panel full">
            <div class="mg-zulal-box">
              <img src="assets/char/zulal-yuz.png" alt="Zülal">
              <div>
                <small>Zülal’in iddiası</small>
                <p>«${mgTemiz(z.iddia)}»</p>
              </div>
            </div>
            <h4>2. Adım: Bilimsel açıklamayla Zülal’i çürüt</h4>
            <div class="mg-pill-grid tek">
              ${secenekler.map((s) => `<button class="mg-pill" data-ok="${s.ok}">${mgTemiz(s.metin)}</button>`).join('')}
            </div>
          </div>`;
        el.querySelectorAll('[data-ok]').forEach((b) => {
          b.addEventListener('click', () => {
            if (b.dataset.ok === 'true') ctx.onComplete(h.biyoloji.adaptasyon);
            else ctx.onMistake('Bu ifade bilimsel olarak doğru değil.', 'Zülal’in iddiasına karşı az önce keşfettiğin özellikleri düşün.');
          });
        });
      }
    };
    render();
  },

  /* ---------- 7. SOLUNUM GEZEGENİ (Oksijen Akış Simülasyonu + İribaş/Ergin Kaydırıcı) ---------- */
  solunum(el, h, ctx) {
    let phase = ctx.startStep || 0;
    let kaynak = null;
    let organ = null;

    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        const tamam = kaynak === h.solunum.kaynak && organ === h.solunum.organ;
        el.innerHTML = `
          <div class="mg-card-panel full">
            <h4>1. Adım: ${mgTemiz(h.in)} Oksijen Akışını Kur</h4>
            <p class="mg-sub">Doğru oksijen kaynağını ve solunum yapısını seçerek oksijen akışını başlat:</p>
            <div class="mg-o2-pipe ${tamam ? 'akiyor' : ''}">
              <div class="mg-o2-node">
                <small>Oksijen Kaynağı</small>
                <div class="mg-mini-btns">
                  <button class="mg-pill ${kaynak === 'hava' ? 'secili' : ''}" data-k="hava">🌬️ Hava</button>
                  <button class="mg-pill ${kaynak === 'su' ? 'secili' : ''}" data-k="su">💧 Su</button>
                </div>
              </div>
              <div class="mg-o2-stream"><span>O₂ → O₂ →</span></div>
              <div class="mg-o2-node">
                <small>Solunum Yapısı</small>
                <div class="mg-mini-btns">
                  <button class="mg-pill ${organ === 'akciger' ? 'secili' : ''}" data-o="akciger">Akciğer</button>
                  <button class="mg-pill ${organ === 'akciger-hava' ? 'secili' : ''}" data-o="akciger-hava">Akciğer + Hava kesesi</button>
                  <button class="mg-pill ${organ === 'solungac' ? 'secili' : ''}" data-o="solungac">Solungaç</button>
                  <button class="mg-pill ${organ === 'akciger-deri' ? 'secili' : ''}" data-o="akciger-deri">Akciğer + Deri</button>
                </div>
              </div>
              <div class="mg-o2-stream"><span>O₂ →</span></div>
              <div class="mg-o2-animal">
                <img src="assets/char/${h.id}.png" alt="">
                <b>${mgTemiz(h.ad)}</b>
              </div>
            </div>
            <div class="mg-right-actions">
              <button class="dugme ana" id="o2-test" ${!kaynak || !organ ? 'disabled' : ''}>Akışı Test Et</button>
            </div>
          </div>`;

        el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { kaynak = b.dataset.k; render(); }));
        el.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { organ = b.dataset.o; render(); }));
        el.querySelector('#o2-test').addEventListener('click', () => {
          if (kaynak === h.solunum.kaynak && organ === h.solunum.organ) {
            ctx.toast('dogru', 'Oksijen akışı sağlandı!', h.solunum.aciklama, () => { phase = 1; render(); });
          } else {
            ctx.onMistake('Oksijen kaynağı veya solunum yapısı uyuşmuyor.', `${h.ad} oksijeni havadan mı yoksa sudan mı alır?`);
          }
        });
      } else {
        // PDF Sayfa 26: Kurbağa iribaş vs ergin karşılaştırması
        let iribasSec = null;
        let erginSec = null;
        const ciz2 = () => {
          el.innerHTML = `
            <div class="mg-card-panel full">
              <h4>2. Adım: Yaşam Evresine Göre Değişen Solunum (Kurbağa)</h4>
              <p class="mg-sub">Kurbağanın iribaş ve ergin evreleri için doğru solunum yapısını eşleştir:</p>
              <div class="mg-two-col">
                <div class="mg-stage-card">
                  <b>🫧 İribaş (Larva · Su altı)</b>
                  <div class="mg-mini-btns">
                    <button class="mg-pill ${iribasSec === 'solungac' ? 'secili' : ''}" data-ir="solungac">Solungaç</button>
                    <button class="mg-pill ${iribasSec === 'akciger' ? 'secili' : ''}" data-ir="akciger">Akciğer ve deri</button>
                  </div>
                </div>
                <div class="mg-stage-card">
                  <b>🐸 Ergin Kurbağa (Kara &amp; Su)</b>
                  <div class="mg-mini-btns">
                    <button class="mg-pill ${erginSec === 'solungac' ? 'secili' : ''}" data-er="solungac">Solungaç</button>
                    <button class="mg-pill ${erginSec === 'akciger' ? 'secili' : ''}" data-er="akciger">Akciğer ve deri</button>
                  </div>
                </div>
              </div>
              <div class="mg-right-actions">
                <button class="dugme ana" id="sol2-ok" ${!iribasSec || !erginSec ? 'disabled' : ''}>Doğrula</button>
              </div>
            </div>`;
          el.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => { iribasSec = b.dataset.ir; ciz2(); }));
          el.querySelectorAll('[data-er]').forEach((b) => b.addEventListener('click', () => { erginSec = b.dataset.er; ciz2(); }));
          el.querySelector('#sol2-ok').addEventListener('click', () => {
            if (iribasSec === 'solungac' && erginSec === 'akciger') {
              ctx.onComplete('Harika! Bir canlının solunum yapısı gelişim sırasında değişebilir: kurbağa larvada solungaç, erginde akciğer ve deri solunumu yapar.');
            } else {
              ctx.onMistake('Evrelerin solunum yapıları karışmış.', 'İribaş tamamen suyun içinde yaşar; ergin kurbağa ise karaya çıkar.');
            }
          });
        };
        ciz2();
      }
    };
    render();
  },

  /* ---------- 8. ÜREME GEZEGENİ (Yaşam Döngüsü Sıralama + Döllenme) ---------- */
  ureme(el, h, ctx) {
    const havuzSira = mgKaristir(h.ureme.evreler.map((_, i) => i));
    if (havuzSira.every((v, i) => v === i)) havuzSira.reverse();
    const secilen = [];
    let phase = ctx.startStep || 0;

    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        const kalan = havuzSira.filter((i) => !secilen.includes(i));
        el.innerHTML = `
          <div class="mg-card-panel full">
            <h4>1. Adım: ${mgTemiz(h.in)} Yaşam Döngüsünü Sırala</h4>
            <p class="mg-sub">Kartlara baştan sona doğru sırayla dokun (geri almak için yuvadaki karta dokun):</p>
            <div class="mg-cycle-track">
              ${h.ureme.evreler.map((_, slot) => {
                const idx = secilen[slot];
                if (idx !== undefined) {
                  const ev = h.ureme.evreler[idx];
                  return `<button class="mg-cycle-slot dolu" data-geri="${slot}"><span>${ev.ikon}</span><b>${slot + 1}. ${mgTemiz(ev.ad)}</b></button>`;
                }
                return `<div class="mg-cycle-slot">${slot + 1}</div>`;
              }).join('<span class="mg-arrow">→</span>')}
            </div>
            <div class="mg-pool">
              ${kalan.map((i) => {
                const ev = h.ureme.evreler[i];
                return `<button class="mg-pill" data-ekle="${i}">${ev.ikon} ${mgTemiz(ev.ad)}</button>`;
              }).join('')}
            </div>
            <div class="mg-right-actions">
              <button class="dugme ana" id="ur-ok" ${kalan.length > 0 ? 'disabled' : ''}>Döngüyü Kontrol Et</button>
            </div>
          </div>`;

        el.querySelectorAll('[data-ekle]').forEach((b) => b.addEventListener('click', () => { secilen.push(Number(b.dataset.ekle)); render(); }));
        el.querySelectorAll('[data-geri]').forEach((b) => b.addEventListener('click', () => { secilen.splice(Number(b.dataset.geri), 1); render(); }));
        el.querySelector('#ur-ok').addEventListener('click', () => {
          if (secilen.every((v, i) => v === i)) {
            ctx.toast('dogru', 'Yaşam döngüsü kuruldu!', h.ureme.aciklama, () => { phase = 1; render(); });
          } else {
            ctx.onMistake('Evrelerin sırası doğru değil.', 'En erken gelişim aşamasından ergin bireye doğru sırala.');
          }
        });
      } else {
        let dol = null;
        let cog = null;
        const cogOps = ['Doğurarak (iç gelişme)', 'Yumurtlayarak (kuluçka)', 'Yumurtlayarak', 'Canlı doğum (anne vücudunda gelişim)', 'Yumurtlayarak (başkalaşım)', 'Yumurtlayarak (yumurta koruması)'];
        const dogruCog = h.ureme.cogalma;
        const gosterCog = mgKaristir([dogruCog, ...mgKaristir(cogOps.filter((x) => x !== dogruCog)).slice(0, 2)]);

        const ciz2 = () => {
          el.innerHTML = `
            <div class="mg-card-panel full">
              <h4>2. Adım: ${mgTemiz(h.ad)} (${mgTemiz(h.turAd)}) Üreme Kimliği</h4>
              <p class="mg-sub">Döllenme ve çoğalma biçimini seçerek kaydı tamamla:</p>
              <div class="mg-two-col">
                <div class="mg-stage-card">
                  <b>Döllenme Türü</b>
                  <div class="mg-mini-btns">
                    <button class="mg-pill ${dol === 'İç döllenme' ? 'secili' : ''}" data-d="İç döllenme">İç döllenme</button>
                    <button class="mg-pill ${dol === 'Dış döllenme' ? 'secili' : ''}" data-d="Dış döllenme">Dış döllenme</button>
                  </div>
                </div>
                <div class="mg-stage-card">
                  <b>Çoğalma Biçimi</b>
                  <div class="mg-mini-btns">
                    ${gosterCog.map((c) => `<button class="mg-pill ${cog === c ? 'secili' : ''}" data-c="${mgTemiz(c)}">${mgTemiz(c)}</button>`).join('')}
                  </div>
                </div>
              </div>
              <div class="mg-right-actions">
                <button class="dugme ana" id="ur2-ok" ${!dol || !cog ? 'disabled' : ''}>Kaydı Tamamla</button>
              </div>
            </div>`;
          el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { dol = b.dataset.d; ciz2(); }));
          el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { cog = b.dataset.c; ciz2(); }));
          el.querySelector('#ur2-ok').addEventListener('click', () => {
            if (dol === h.ureme.dollenme && cog === dogruCog) {
              ctx.onComplete(h.biyoloji.ureme);
            } else {
              ctx.onMistake('Döllenme veya çoğalma bilgisi uyuşmuyor.', h.ureme.aciklama);
            }
          });
        };
        ciz2();
      }
    };
    render();
  },

  /* ---------- 9. EKOSİSTEM GEZEGENİ (Enerji Okları + Canlı Popülasyon Simülatörü) ---------- */
  ekosistem(el, h, ctx) {
    let phase = ctx.startStep || 0;
    const zincir = [];
    const noktalar = [
      { ad: 'Bitki (Üretici)', x: 14, y: 50, ikon: '🌿' },
      { ad: 'Tavşan (Tüketici)', x: 50, y: 50, ikon: '🐇' },
      { ad: 'Tilki (Tüketici)', x: 84, y: 36, ikon: '🦊' },
    ];

    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        el.innerHTML = `
          <div class="mg-stage">
            <img class="mg-bg" src="assets/bg/28.jpg" alt="">
            <svg class="mg-svg-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs><marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#8fe9f0"/></marker></defs>
              ${zincir.slice(1).map((to, k) => {
                const a = noktalar[zincir[k]], b = noktalar[to];
                return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#8fe9f0" stroke-width="1.3" marker-end="url(#arr)"/>`;
              }).join('')}
            </svg>
            ${noktalar.map((n, i) => {
              const sira = zincir.indexOf(i);
              return `<button class="mg-eco-node ${sira !== -1 ? 'secili' : ''}" style="left:${n.x}%;top:${n.y}%" data-n="${i}">
                <span>${n.ikon}</span><b>${n.ad}</b>${sira !== -1 ? `<i>${sira + 1}</i>` : ''}
              </button>`;
            }).join('')}
          </div>
          <div class="mg-bar">
            <span><b>1. Adım:</b> Canlılara enerjinin aktarıldığı yönde (üreticiden tüketiciye) sırayla dokun.</span>
            <button class="dugme ana kucuk" id="eco-ok" ${zincir.length < 3 ? 'disabled' : ''}>Zinciri Bağla</button>
          </div>`;

        el.querySelectorAll('[data-n]').forEach((b) => {
          b.addEventListener('click', () => {
            const i = Number(b.dataset.n);
            const idx = zincir.indexOf(i);
            if (idx === -1) zincir.push(i); else zincir.splice(idx);
            render();
          });
        });
        el.querySelector('#eco-ok').addEventListener('click', () => {
          if (zincir[0] === 0 && zincir[1] === 1 && zincir[2] === 2) {
            ctx.toast('dogru', 'Bitki → Tavşan → Tilki', 'Enerji üreticiden tüketicilere doğru aktarılır. Şimdi dengenin nasıl bozulduğunu simülatörde test et!', () => { phase = 1; render(); });
          } else {
            ctx.onMistake('Enerji akış yönü yanlış.', 'Zincir her zaman kendi besinini üreten canlıdan (bitki) başlar.');
          }
        });
      } else {
        let tilkiVar = true;
        let testEdildi = false;
        const cizSim = () => {
          const bitki = tilkiVar ? 75 : 22;
          const tavsan = tilkiVar ? 60 : 94;
          const tilki = tilkiVar ? 50 : 0;
          el.innerHTML = `
            <div class="mg-card-panel full">
              <div class="mg-row-head">
                <h4>2. Adım: Canlı Ekosistem Denge Simülatörü</h4>
                <button class="dugme ${tilkiVar ? 'mor' : 'ana'} kucuk" id="sim-toggle">
                  ${tilkiVar ? '🦊 Tilkiyi Zincirden Çıkar (Test Et)' : '↺ Tilkiyi Geri Getir'}
                </button>
              </div>
              <div class="mg-sim-bars">
                <div class="mg-sim-row"><span>🌿 Bitki</span><div class="mg-meter-bar"><i style="width:${bitki}%;background:#8ef0a8"></i></div><b>%${bitki}</b></div>
                <div class="mg-sim-row"><span>🐇 Tavşan</span><div class="mg-meter-bar"><i style="width:${tavsan}%;background:#f3d9a0"></i></div><b>%${tavsan}</b></div>
                <div class="mg-sim-row"><span>🦊 Tilki</span><div class="mg-meter-bar"><i style="width:${tilki}%;background:#ff9a85"></i></div><b>%${tilki}</b></div>
              </div>
              <p class="mg-sub">${testEdildi ? 'Gözlemlediğine göre hangi bilimsel sonuç doğrudur?' : 'Önce yukarıdaki düğmeyle tilkiyi zincirden çıkarıp popülasyonların değişimini izle!'}</p>
              <div class="mg-pill-grid tek">
                <button class="mg-pill" data-ok="true" ${testEdildi ? '' : 'disabled'}>Bir canlı grubu azaldığında diğer canlıların sayısı da etkilenir; ekosistem dengesi bozulur.</button>
                <button class="mg-pill" data-ok="false" ${testEdildi ? '' : 'disabled'}>Bir halka eksilse bile diğer canlılar bundan hiç etkilenmez.</button>
              </div>
            </div>`;
          el.querySelector('#sim-toggle').addEventListener('click', () => { tilkiVar = !tilkiVar; testEdildi = true; cizSim(); });
          el.querySelectorAll('[data-ok]').forEach((b) => {
            b.addEventListener('click', () => {
              if (b.dataset.ok === 'true') ctx.onComplete('Ekosistemde tüm canlılar beslenme ilişkileriyle birbirine bağlıdır.');
              else ctx.onMistake('Simülasyonda gördüğün değişimi tekrar incele.', 'Tilki çıkınca tavşan hızla arttı, bitki örtüsü ise hızla azaldı.');
            });
          });
        };
        cizSim();
      }
    };
    render();
  },

  /* ---------- 10. SU GEZEGENİ (Su Azalması vs Kirlilik Teşhis & İyileştirme) ---------- */
  su(el, h, ctx) {
    const cozumler = mgKaristir([
      { id: 'damla', ad: '💧 Damla sulama & su tasarrufu', hedef: 'azalma' },
      { id: 'yagmur', ad: '🌧️ Yağmur suyu biriktirme', hedef: 'azalma' },
      { id: 'aritma', ad: '🏭 Atık su arıtma tesisi', hedef: 'kirlilik' },
      { id: 'bariyer', ad: '🧹 Atık bariyeri & kıyı temizliği', hedef: 'kirlilik' },
    ]);
    const yer = {};
    let secili = cozumler[0].id;

    const render = () => {
      const azalmaSayi = cozumler.filter((c) => yer[c.id] === 'azalma').length;
      const kirlilikSayi = cozumler.filter((c) => yer[c.id] === 'kirlilik').length;
      const kalan = cozumler.filter((c) => !yer[c.id]);
      if (!kalan.some((c) => c.id === secili)) secili = kalan[0] ? kalan[0].id : null;

      el.innerHTML = `
        <div class="mg-card-panel full">
          <h4>Su Sorununu Ayırt Et ve Doğru Müdahaleyi Uygula</h4>
          <p class="mg-sub">Her çözümü ilgili su sorununa sürükle veya tıkla. Doğru müdahale suyu iyileştirir!</p>
          <div class="mg-two-col">
            <div class="mg-basin ${secili ? 'hedef' : ''}" data-havza="azalma">
              <div class="mg-basin-visual azalma" style="--seviye:${35 + azalmaSayi * 32}%">
                <div class="mg-water"></div>
              </div>
              <b>Su Azalması (Kıyı gerilemiş)</b>
              <small>Su miktarı iyileşmesi: %${azalmaSayi * 50}</small>
            </div>
            <div class="mg-basin ${secili ? 'hedef' : ''}" data-havza="kirlilik">
              <div class="mg-basin-visual kirlilik" style="--temizlik:${kirlilikSayi * 50}%">
                <div class="mg-water"></div>
              </div>
              <b>Su Kirliliği (Yüzeyde atık/yağ)</b>
              <small>Su temizliği: %${kirlilikSayi * 50}</small>
            </div>
          </div>
          <div class="mg-pool">
            ${kalan.map((c) => `
              <button class="mg-pill ${secili === c.id ? 'secili' : ''}" draggable="true" data-c="${c.id}">${c.ad}</button>`).join('')}
          </div>
        </div>`;

      const uygula = (havza, cid) => {
        const c = cozumler.find((x) => x.id === cid);
        if (!c || yer[cid]) return;
        if (c.hedef === havza) {
          yer[cid] = havza;
          if (Object.keys(yer).length === cozumler.length) {
            ctx.onComplete('Su azalması miktarla (tasarruf), su kirliliği ise nitelikle (arıtma ve atık kontrolü) ilgilidir. İki havza da toparlandı!');
          } else render();
        } else {
          ctx.onMistake('Bu çözüm diğer su sorunu için daha uygundur.', 'Bu müdahale suyun miktarını mı koruyor, yoksa kirliliği mi önlüyor?');
        }
      };

      el.querySelectorAll('[data-c]').forEach((b) => {
        b.addEventListener('click', () => { secili = b.dataset.c; render(); });
        b.addEventListener('dragstart', (e) => { secili = b.dataset.c; e.dataTransfer.setData('text/plain', b.dataset.c); });
      });
      el.querySelectorAll('[data-havza]').forEach((box) => {
        box.addEventListener('click', () => uygula(box.dataset.havza, secili));
        box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('over'); });
        box.addEventListener('dragleave', () => box.classList.remove('over'));
        box.addEventListener('drop', (e) => {
          e.preventDefault(); box.classList.remove('over');
          uygula(box.dataset.havza, e.dataTransfer.getData('text/plain') || secili);
        });
      });
    };
    render();
  },

  /* ---------- 11. İKLİM GEZEGENİ (30 Yıllık Zaman Kaydırıcısı + Hava/İklim Ayrımı) ---------- */
  iklim(el, h, ctx) {
    let phase = ctx.startStep || 0;
    const render = () => {
      ctx.onStepProgress(phase);
      if (phase === 0) {
        let kaydirildi = false;
        const kartlar = mgKaristir([
          { id: 'h1', yazi: 'Bugün öğleden sonra sağanak yağış var.', tip: 'hava' },
          { id: 'h2', yazi: 'Yarın sabah bölgede sis bekleniyor.', tip: 'hava' },
          { id: 'i1', yazi: 'Son 30 yılda ortalama sıcaklık 1,5°C arttı.', tip: 'iklim' },
          { id: 'i2', yazi: 'Bölgede yazlar uzun yıllardır sıcak ve kurak geçer.', tip: 'iklim' },
        ]);
        const yer = {};
        let secili = kartlar[0].id;

        const ciz = () => {
          const kalan = kartlar.filter((k) => !yer[k.id]);
          if (!kalan.some((k) => k.id === secili)) secili = kalan[0] ? kalan[0].id : null;
          el.innerHTML = `
            <div class="mg-split">
              <div class="mg-slider-box">
                <div class="mg-compare" id="cmp-box">
                  <img src="assets/bg/30a.jpg" alt="1995">
                  <img src="assets/bg/30b.jpg" class="mg-cmp-after" id="cmp-after" alt="2025">
                  <span class="mg-tag sol">1995 · Başlangıç</span>
                  <span class="mg-tag sag">2025 · 30 Yıl Sonra</span>
                </div>
                <label class="mg-slider-label">
                  <span>Zamanı Kaydır: <b id="yil-txt">2010</b></span>
                  <input type="range" id="iklim-rng" min="0" max="100" value="50">
                </label>
                <div class="mg-gauges">
                  <span>🌡️ Sıcaklık: <b id="g-sic">+0.8°C</b></span>
                  <span>❄️ Buz Örtüsü: <b id="g-buz">%65</b></span>
                </div>
              </div>
              <div class="mg-card-panel">
                <h4>1. Adım: Hava Olayı mı, İklim mi?</h4>
                <p class="mg-sub">Zaman kaydırıcısıyla buzulu incele, sonra kartları doğru kutuya yerleştir:</p>
                <div class="mg-two-col compact">
                  <button class="mg-drop-mini ${secili ? 'hedef' : ''}" data-kutu="hava">🌦️ Tek Günlük Hava Olayı (${Object.values(yer).filter((v) => v === 'hava').length}/2)</button>
                  <button class="mg-drop-mini ${secili ? 'hedef' : ''}" data-kutu="iklim">🌍 Uzun Dönemli İklim (${Object.values(yer).filter((v) => v === 'iklim').length}/2)</button>
                </div>
                <div class="mg-pool">
                  ${kalan.map((k) => `<button class="mg-pill ${secili === k.id ? 'secili' : ''}" data-kart="${k.id}">${k.yazi}</button>`).join('')}
                </div>
              </div>
            </div>`;

          const rng = el.querySelector('#iklim-rng');
          const after = el.querySelector('#cmp-after');
          const yil = el.querySelector('#yil-txt');
          const sic = el.querySelector('#g-sic');
          const buz = el.querySelector('#g-buz');
          rng.addEventListener('input', () => {
            const v = Number(rng.value);
            kaydirildi = true;
            after.style.clipPath = `inset(0 0 0 ${100 - v}%)`;
            yil.textContent = String(Math.round(1995 + (v / 100) * 30));
            sic.textContent = `+${((v / 100) * 1.8).toFixed(1)}°C`;
            buz.textContent = `%${Math.round(100 - v * 0.68)}`;
          });

          el.querySelectorAll('[data-kart]').forEach((b) => b.addEventListener('click', () => { secili = b.dataset.kart; ciz(); }));
          el.querySelectorAll('[data-kutu]').forEach((b) => {
            b.addEventListener('click', () => {
              const k = kartlar.find((x) => x.id === secili);
              if (!k) return;
              if (k.tip === b.dataset.kutu) {
                yer[k.id] = k.tip;
                if (Object.keys(yer).length === kartlar.length) {
                  ctx.toast('dogru', 'Hava olayı ve iklim ayrıldı!', 'Tek bir günün hava durumu uzun dönemli iklim örüntüsünü göstermez.', () => { phase = 1; render(); });
                } else ciz();
              } else {
                ctx.onMistake('Bu kart diğer gruba ait.', 'Bir günü mü anlatıyor, yoksa uzun yılların ortalamasını mı?');
              }
            });
          });
        };
        ciz();
      } else {
        const ie = h.iklimEtki;
        const secenekler = mgKaristir(ie.secenekler.map((m, i) => ({ m, ok: i === 0 })));
        el.innerHTML = `
          <div class="mg-card-panel full">
            <h4>2. Adım: İklim Değişiminin ${mgTemiz(h.ad)} Üzerindeki Etkisi</h4>
            <p class="mg-sub">${mgTemiz(ie.soru)}</p>
            <div class="mg-pill-grid tek">
              ${secenekler.map((s) => `<button class="mg-pill" data-ok="${s.ok}">${mgTemiz(s.m)}</button>`).join('')}
            </div>
          </div>`;
        el.querySelectorAll('[data-ok]').forEach((b) => {
          b.addEventListener('click', () => {
            if (b.dataset.ok === 'true') ctx.onComplete(ie.aciklama);
            else ctx.onMistake('Bu sonuç bilimsel olarak olası değil.', `${h.in} yaşam alanını ve besin zincirindeki yerini düşün.`);
          });
        });
      }
    };
    render();
  },

  /* ---------- 12. İNSAN VE DOĞA GEZEGENİ (Canlı Nehir Temizliği!) ---------- */
  insan(el, h, ctx) {
    const tumCopler = [
      { id: 'c1', ad: 'Pet Şişe', ikon: '🧴', tip: 'plastik', x: 18, y: 66 },
      { id: 'c2', ad: 'Karton Kutu', ikon: '📦', tip: 'kagit', x: 42, y: 74 },
      { id: 'c3', ad: 'Cam Kavanoz', ikon: '🫙', tip: 'cam', x: 66, y: 62 },
      { id: 'c4', ad: 'Teneke Kutu', ikon: '🥫', tip: 'diger', x: 80, y: 76 },
      { id: 'c5', ad: 'Eski Gazete', ikon: '📰', tip: 'kagit', x: 28, y: 50 },
      { id: 'c6', ad: 'Plastik Poşet', ikon: '🛍️', tip: 'plastik', x: 56, y: 48 },
      { id: 'c7', ad: 'Cam Şişe', ikon: '🍾', tip: 'cam', x: 74, y: 44 },
    ].slice(0, ctx.zorluk.copSayisi);

    const temizlenen = new Set();
    let secili = tumCopler[0].id;

    const render = () => {
      const oran = temizlenen.size / tumCopler.length;
      const kalan = tumCopler.filter((c) => !temizlenen.has(c.id));
      if (!kalan.some((c) => c.id === secili)) secili = kalan[0] ? kalan[0].id : null;

      el.innerHTML = `
        <div class="mg-stage mg-cleanup-stage">
          <img class="mg-bg" src="assets/bg/34b.jpg" alt="Temiz habitat">
          <img class="mg-bg mg-dirty-layer" src="assets/bg/34a.jpg" style="opacity:${(1 - oran).toFixed(2)}" alt="Kirli habitat">
          <div class="mg-cleanup-hud">
            <span>Habitat İyileşmesi: <b>%${Math.round(oran * 100)}</b></span>
            <div class="mg-meter-bar"><i style="width:${oran * 100}%"></i></div>
          </div>
          ${kalan.map((c) => `
            <button class="mg-trash ${secili === c.id ? 'secili' : ''}" draggable="true" style="left:${c.x}%;top:${c.y}%" data-tr="${c.id}">
              <span>${c.ikon}</span><small>${c.ad}</small>
            </button>`).join('')}
        </div>
        <div class="mg-bins">
          <button class="mg-bin ${secili ? 'hedef' : ''}" data-bin="plastik">♻️ Plastik</button>
          <button class="mg-bin ${secili ? 'hedef' : ''}" data-bin="kagit">📄 Kâğıt</button>
          <button class="mg-bin ${secili ? 'hedef' : ''}" data-bin="cam">🫙 Cam</button>
          <button class="mg-bin ${secili ? 'hedef' : ''}" data-bin="diger">🗑️ Diğer</button>
        </div>
        <div class="mg-bar">
          <span>Atıkları tutup uygun kutuya sürükle (veya atığa sonra kutuya tıkla). <b>Önce atığı azalt · Uygunsa yeniden kullan · Ayır!</b></span>
        </div>`;

      const at = (binTip, cid, binEl) => {
        const c = tumCopler.find((x) => x.id === cid);
        if (!c || temizlenen.has(cid)) return;
        if (c.tip === binTip) {
          temizlenen.add(cid);
          if (typeof SES !== 'undefined') SES.temizle();
          if (typeof VFX !== 'undefined') { VFX.parcacik(binEl, '#8ef0b2', 14); VFX.yazi(binEl, '♻️ Temiz!', '#8ef0b2'); }
          if (temizlenen.size === tumCopler.length) {
            ctx.onComplete('Harika! Atıkları ayırarak habitatı temizledin. En iyi adım önce daha az atık üretmek ve uygun olanı yeniden kullanmaktır.');
          } else render();
        } else {
          ctx.onMistake(`${c.ad} bu kutuya ait değil.`, 'Atığın hangi malzemeden yapıldığına bak.');
        }
      };

      el.querySelectorAll('[data-tr]').forEach((b) => {
        b.addEventListener('click', () => { secili = b.dataset.tr; render(); });
        b.addEventListener('dragstart', (e) => { secili = b.dataset.tr; e.dataTransfer.setData('text/plain', b.dataset.tr); });
      });
      el.querySelectorAll('[data-bin]').forEach((b) => {
        b.addEventListener('click', () => at(b.dataset.bin, secili, b));
        b.addEventListener('dragover', (e) => { e.preventDefault(); b.classList.add('over'); });
        b.addEventListener('dragleave', () => b.classList.remove('over'));
        b.addEventListener('drop', (e) => {
          e.preventDefault(); b.classList.remove('over');
          at(b.dataset.bin, e.dataTransfer.getData('text/plain') || secili, b);
        });
      });
    };
    render();
  },
};
