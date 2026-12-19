/* ============================================================
   HAYVANLAR GALAKSİSİ — SES (WEB AUDIO) & GÖRSEL EFEKT MOTORU
   ------------------------------------------------------------
   Dış ses dosyasına ihtiyaç duymadan Web Audio API ile temiz,
   oyun stüdyosu kalitesinde ses efektleri ve parçacık/parlama
   görsel efektleri üretir.
   ============================================================ */

const SES = (() => {
  let ctx = null;
  let acik = true;
  try {
    const kayit = localStorage.getItem('hg-ses-acik');
    if (kayit === '0') acik = false;
  } catch (e) {}

  function hazirla() {
    if (!acik) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function nota(frek, sure, tip = 'sine', gecikme = 0, hacim = 0.12, bitisFrek = null) {
    const c = hazirla();
    if (!c) return;
    const t0 = c.currentTime + gecikme;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = tip;
    osc.frequency.setValueAtTime(frek, t0);
    if (bitisFrek) osc.frequency.exponentialRampToValueAtTime(bitisFrek, t0 + sure);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(hacim, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + sure + 0.02);
  }

  return {
    get acik() { return acik; },
    degistir() {
      acik = !acik;
      try { localStorage.setItem('hg-ses-acik', acik ? '1' : '0'); } catch (e) {}
      if (acik) this.tik();
      return acik;
    },
    tik() { nota(640, 0.055, 'triangle', 0, 0.07, 820); },
    kilit() {
      nota(880, 0.08, 'sine', 0, 0.09);
      nota(1320, 0.12, 'sine', 0.06, 0.08);
    },
    besle() {
      nota(420, 0.08, 'triangle', 0, 0.12, 680);
      nota(760, 0.11, 'sine', 0.07, 0.1, 980);
    },
    temizle() {
      [523, 659, 784, 1046].forEach((f, i) => nota(f, 0.16, 'sine', i * 0.055, 0.09));
    },
    dogru() {
      nota(523.25, 0.14, 'triangle', 0, 0.11);
      nota(659.25, 0.14, 'triangle', 0.08, 0.11);
      nota(783.99, 0.22, 'sine', 0.16, 0.12);
    },
    yanlis() {
      nota(220, 0.14, 'sawtooth', 0, 0.07, 175);
      nota(165, 0.2, 'triangle', 0.11, 0.09, 130);
    },
    alarm() {
      nota(620, 0.18, 'sawtooth', 0, 0.08, 440);
      nota(620, 0.18, 'sawtooth', 0.24, 0.08, 440);
    },
    karadelik() {
      nota(260, 0.65, 'sawtooth', 0, 0.09, 55);
      nota(190, 0.75, 'sine', 0.1, 0.1, 42);
    },
    zafer() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        nota(f, i === 3 ? 0.42 : 0.14, 'triangle', i * 0.1, 0.12));
    },
    roket() {
      nota(180, 0.5, 'triangle', 0, 0.1, 520);
      nota(523, 0.35, 'sine', 0.28, 0.11, 1046);
    },
  };
})();

const VFX = {
  sahneKoord(el) {
    const sahne = document.getElementById('sahne');
    if (!sahne) return { x: 50, y: 50 };
    if (!el) return { x: 50, y: 45 };
    const sr = sahne.getBoundingClientRect();
    const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (!r || !sr.width) return { x: 50, y: 50 };
    return {
      x: ((r.left + r.width / 2 - sr.left) / sr.width) * 100,
      y: ((r.top + r.height / 2 - sr.top) / sr.height) * 100,
    };
  },

  parcacik(elOrPos, renk = '#84efe5', adet = 14) {
    const sahne = document.getElementById('sahne');
    if (!sahne) return;
    const pos = elOrPos && typeof elOrPos.x === 'number' ? elOrPos : this.sahneKoord(elOrPos);
    const kap = document.createElement('div');
    kap.className = 'vfx-kap';
    kap.style.left = `${pos.x}%`;
    kap.style.top = `${pos.y}%`;
    for (let i = 0; i < adet; i++) {
      const p = document.createElement('span');
      p.className = 'vfx-p';
      const aci = (Math.PI * 2 * i) / adet + (Math.random() - 0.5) * 0.4;
      const uzak = 3.2 + Math.random() * 5.5;
      p.style.setProperty('--dx', `${Math.cos(aci) * uzak}em`);
      p.style.setProperty('--dy', `${Math.sin(aci) * uzak}em`);
      p.style.setProperty('--p-renk', renk);
      kap.appendChild(p);
    }
    sahne.appendChild(kap);
    setTimeout(() => kap.remove(), 750);
  },

  yazi(elOrPos, metin, renk = '#8ef0b2') {
    const sahne = document.getElementById('sahne');
    if (!sahne) return;
    const pos = elOrPos && typeof elOrPos.x === 'number' ? elOrPos : this.sahneKoord(elOrPos);
    const t = document.createElement('div');
    t.className = 'vfx-yazi';
    t.textContent = metin;
    t.style.left = `${pos.x}%`;
    t.style.top = `${pos.y}%`;
    t.style.color = renk;
    sahne.appendChild(t);
    setTimeout(() => t.remove(), 950);
  },

  salla() {
    const sahne = document.getElementById('sahne');
    if (!sahne) return;
    sahne.classList.remove('vfx-salla');
    void sahne.offsetWidth;
    sahne.classList.add('vfx-salla');
    setTimeout(() => sahne.classList.remove('vfx-salla'), 420);
  },

  yildizlarHtml(adet = 42) {
    let html = '<div class="vfx-yildizlar" aria-hidden="true">';
    for (let i = 0; i < adet; i++) {
      const x = ((i * 37.3) % 98) + 1;
      const y = ((i * 53.7) % 94) + 2;
      const d = (i % 5) * 0.7;
      const b = 0.16 + (i % 3) * 0.09;
      html += `<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${b}em;height:${b}em;animation-delay:${d.toFixed(1)}s"></i>`;
    }
    return html + '</div>';
  },
};
