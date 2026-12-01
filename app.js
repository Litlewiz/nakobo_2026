(() => {
  // =====================================================================
  //  CONFIGURATION DES ÉVÈNEMENTS
  //  Pour ajouter un évènement : copier un bloc, changer l'identifiant,
  //  le modèle, la position du cercle (photo), le bandeau et les textes.
  //  On peut aussi forcer un évènement avec  ?event=nakobo  dans le lien.
  // =====================================================================
  const DEFAULT_EVENT = 'nakobo';

  // Compteur de visites GoatCounter (sans cookie, respectueux de la vie privée).
  // Créer un compte gratuit sur https://www.goatcounter.com puis écrire ici le
  // « code » choisi (ex. 'nakobo' donne https://nakobo.goatcounter.com).
  // Laisser vide pour ne rien charger.
  const GOATCOUNTER_CODE = '';

  // Réduction automatique des très grandes photos (en pixels)
  const PHOTO_MIN_SIDE_MAX = 1600;  // plus petit côté
  const PHOTO_MAX_SIDE_MAX = 4000;  // plus grand côté

  const EVENTS = {
    nakobo: {
      template: 'assets/modele_nakobo.jpg',
      hero: 'assets/nakobo-logo.png',
      W: 1024, H: 1536,                          // dimensions de l'affiche
      photo: { x: 285, y: 547, r: 192 },         // cercle de la photo
      nameplate: { x: 285, y: 685, w: 232, h: 36 },
      plate: { fill: 'rgba(122,15,18,.93)', stroke: '#f0b84d', text: '#ffe6b3' },
      filePrefix: 'nakobo',
      theme: { navy: '#7a0f12', blue: '#c7262c', green: '#a31b1f', yellow: '#f0b84d' },
      text: {
        pageTitle: 'Nakobo de Koupéla — Affiche personnalisée',
        heroAlt: 'Nakobo, du 19 au 20 décembre 2026, Cour Royale de Koupéla',
        eyebrow: 'La Cour Royale de Koupéla présente',
        headline: 'Je célèbre le Nakobo !',
        intro: 'Ajoutez votre portrait sur l’affiche, ajustez le cadrage et partagez votre participation. Thème : « Ensemble, célébrons notre patrimoine ! »',
        nameSub: 'Votre nom apparaîtra sur le portrait.',
        footerRight: 'Ensemble, célébrons notre patrimoine ! 🥁'
      }
    },

    // Nécessite assets/modele_vikings.png (non fourni dans ce paquet)
    vikings: {
      template: 'assets/modele_vikings.png',
      hero: null,
      W: 1063, H: 1480,
      photo: { x: 714, y: 700, r: 252 },
      nameplate: { x: 714, y: 880, w: 280, h: 40 },
      plate: { fill: 'rgba(5,35,91,.88)', stroke: 'rgba(255,255,255,.95)', text: '#ffffff' },
      filePrefix: 'marche-vikings',
      theme: { navy: '#082c75', blue: '#1552b0', green: '#16833f', yellow: '#f5d21b' },
      text: {
        pageTitle: 'Vikings de la Marche — Affiche personnalisée',
        heroAlt: '',
        eyebrow: 'VOTRE VISUEL PERSONNALISÉ',
        headline: "La marche, c'est aussi <em>vous !</em>",
        intro: "Ajoutez votre portrait dans l'affiche des Vikings de la Marche, ajustez le cadrage et partagez votre participation.",
        nameSub: "Le message « J'Y SERAI ! » est conservé.",
        footerRight: 'Pour un développement durable 🌍🌱'
      }
    }
  };
  // =====================================================================

  const params = new URLSearchParams(location.search);
  const eventId = EVENTS[params.get('event')] ? params.get('event') : DEFAULT_EVENT;
  const CFG = EVENTS[eventId];
  const W = CFG.W, H = CFG.H;
  const PHOTO = CFG.photo;
  const NAMEPLATE = CFG.nameplate;
  const BLEED = 8; // la photo passe légèrement sous le cadre, qui est ensuite redessiné

  const $ = id => document.getElementById(id);

  // ---------- Statistiques de visite (facultatif) ----------
  function initAnalytics() {
    if (!GOATCOUNTER_CODE) return;
    const s = document.createElement('script');
    s.async = true;
    s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
    s.src = 'https://gc.zgo.at/count.js';
    document.head.appendChild(s);
    const note = document.querySelector('.privacy-note');
    if (note) note.textContent += ' Seuls le nombre de visites et de téléchargements sont comptés, sans cookie et sans lien avec vos photos.';
  }
  function track(name) {
    try {
      if (GOATCOUNTER_CODE && window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: name, title: name, event: true });
      }
    } catch (e) { /* sans effet sur l'application */ }
  }
  initAnalytics();

  // ---------- Réduction des grandes photos ----------
  function shrinkIfNeeded(img) {
    try {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const s = Math.min(1, PHOTO_MIN_SIDE_MAX / Math.min(w, h), PHOTO_MAX_SIDE_MAX / Math.max(w, h));
      if (s >= 1) return { source: img, shrunk: false };
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * s));
      c.height = Math.max(1, Math.round(h * s));
      const cx = c.getContext('2d');
      cx.imageSmoothingEnabled = true;
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, c.width, c.height);
      return { source: c, shrunk: true };
    } catch (err) {
      console.warn('Réduction de la photo impossible, image conservée telle quelle :', err);
      return { source: img, shrunk: false };
    }
  }
  const canvas = $('posterCanvas');
  const ctx = canvas.getContext('2d');
  const photoInput = $('photoInput');
  const nameInput = $('fullName');
  const zoomInput = $('zoom');
  const zoomValue = $('zoomValue');
  const downloadBtn = $('downloadBtn');
  const emptyState = $('emptyState');
  const fileName = $('fileName');
  const status = $('status');

  // ---------- Application de la configuration à la page ----------
  canvas.width = W;
  canvas.height = H;
  document.title = CFG.text.pageTitle;
  $('eyebrow').textContent = CFG.text.eyebrow;
  $('headline').innerHTML = CFG.text.headline;
  $('introText').textContent = CFG.text.intro;
  $('nameSub').textContent = CFG.text.nameSub;
  $('footerRight').textContent = CFG.text.footerRight;
  $('year').textContent = new Date().getFullYear();

  document.body.dataset.event = eventId;
  const heroLogo = $('heroLogo');
  if (CFG.hero) {
    heroLogo.src = CFG.hero;
    heroLogo.alt = CFG.text.heroAlt || '';
  }

  const root = document.documentElement.style;
  root.setProperty('--navy', CFG.theme.navy);
  root.setProperty('--blue', CFG.theme.blue);
  root.setProperty('--green', CFG.theme.green);
  root.setProperty('--yellow', CFG.theme.yellow);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.setAttribute('content', CFG.theme.navy);

  // Message « portrait » centré sur le cercle
  emptyState.style.left = (PHOTO.x / W * 100) + '%';
  emptyState.style.top = (PHOTO.y / H * 100) + '%';
  emptyState.style.width = (PHOTO.r * 2 / W * 100) + '%';

  // ---------- État ----------
  let photo = null;
  let zoom = 1, panX = 0, panY = 0;
  let dragging = false, lastX = 0, lastY = 0;
  let templateReady = false;
  let rafId = null;

  const template = new Image();
  template.onload = () => { templateReady = true; draw(); };
  template.onerror = () => {
    templateReady = false;
    status.textContent =
      `Le modèle d'affiche n'a pas pu être chargé. Vérifiez que ${CFG.template} existe.`;
    draw();
  };
  template.src = CFG.template;

  // ---------- Dessin ----------
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 1) Modèle complet
    if (templateReady) {
      ctx.drawImage(template, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#e9eef5';
      ctx.fillRect(0, 0, W, H);
    }

    // 2) Portrait dans le cercle (légèrement agrandi pour passer sous le cadre)
    ctx.save();
    ctx.beginPath();
    ctx.arc(PHOTO.x, PHOTO.y, PHOTO.r + BLEED, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(PHOTO.x - PHOTO.r - BLEED, PHOTO.y - PHOTO.r - BLEED,
                 (PHOTO.r + BLEED) * 2, (PHOTO.r + BLEED) * 2);
    if (photo) {
      const base = Math.max((PHOTO.r * 2) / photo.width, (PHOTO.r * 2) / photo.height);
      const s = base * zoom;
      const dw = photo.width * s, dh = photo.height * s;
      ctx.drawImage(photo, PHOTO.x - dw / 2 + panX, PHOTO.y - dh / 2 + panY, dw, dh);
    }
    ctx.restore();

    // 3) Le cadre est redessiné par-dessus, uniquement à l'extérieur du cercle
    if (templateReady) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.arc(PHOTO.x, PHOTO.y, PHOTO.r, 0, Math.PI * 2);
      ctx.clip('evenodd');
      ctx.drawImage(template, 0, 0, W, H);
      ctx.restore();
    }

    // 4) Bandeau du nom
    const name = nameInput.value.trim();
    if (name) {
      const p = NAMEPLATE;
      const label = name.toLocaleUpperCase('fr-FR');

      ctx.save();
      ctx.fillStyle = CFG.plate.fill;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 14);
      else ctx.rect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
      ctx.fill();
      ctx.strokeStyle = CFG.plate.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      let fs = 22;
      const maxWidth = p.w - 26;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${fs}px Arial`;
      while (ctx.measureText(label).width > maxWidth && fs > 10) {
        fs--;
        ctx.font = `800 ${fs}px Arial`;
      }
      ctx.fillStyle = CFG.plate.text;
      ctx.fillText(label, p.x, p.y + 1, maxWidth);
      ctx.restore();
    }

    canvas.setAttribute('aria-label', photo
      ? "Aperçu de l'affiche avec votre photo"
      : "Aperçu de l'affiche personnalisée");
  }

  // ---------- Import de la photo ----------
  function loadPhoto(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      status.textContent = 'Format non pris en charge. Choisissez JPG, PNG ou WEBP.';
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      status.textContent = 'La photo dépasse 15 Mo. Choisissez un fichier plus léger.';
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const r = shrinkIfNeeded(img);
      photo = r.source;
      zoom = 1; panX = 0; panY = 0;
      zoomInput.value = 100;
      zoomValue.value = '100 %';
      fileName.textContent = file.name;
      emptyState.classList.add('hidden');
      downloadBtn.disabled = false;
      status.textContent = r.shrunk
        ? 'Photo importée et optimisée. Déplacez-la dans le cercle pour ajuster le cadrage.'
        : 'Photo importée. Déplacez-la dans le cercle pour ajuster le cadrage.';
      track('photo-importee');
      draw();
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      status.textContent = 'Impossible de lire cette image.';
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  photoInput.addEventListener('change', e => loadPhoto(e.target.files[0]));
  nameInput.addEventListener('input', draw);

  zoomInput.addEventListener('input', () => {
    zoom = Number(zoomInput.value) / 100;
    zoomValue.value = `${zoomInput.value} %`;
    draw();
  });

  $('centerBtn').addEventListener('click', () => {
    panX = 0; panY = 0; draw();
    status.textContent = 'Portrait recentré.';
  });

  $('resetBtn').addEventListener('click', () => {
    panX = 0; panY = 0; zoom = 1;
    zoomInput.value = 100; zoomValue.value = '100 %';
    nameInput.value = '';
    draw();
    status.textContent = 'Cadrage et nom réinitialisés.';
  });

  // ---------- Déplacement (souris + tactile) ----------
  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }

  canvas.addEventListener('pointerdown', e => {
    if (!photo) return;
    dragging = true;
    const p = canvasPoint(e);
    lastX = p.x; lastY = p.y;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const p = canvasPoint(e);
    panX += p.x - lastX;
    panY += p.y - lastY;
    lastX = p.x; lastY = p.y;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(draw);
  });

  const stopDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  canvas.addEventListener('wheel', e => {
    if (!photo) return;
    e.preventDefault();
    const next = Math.min(300, Math.max(100, Number(zoomInput.value) - Math.sign(e.deltaY) * 5));
    zoomInput.value = next;
    zoom = next / 100;
    zoomValue.value = `${next} %`;
    draw();
  }, { passive: false });

  // ---------- Téléchargement ----------
  const ua = navigator.userAgent;
  const isMobile = /Android|iP(hone|ad|od)/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInAppBrowser = /FBAN|FBAV|Instagram|WhatsApp|Line\/|Messenger|Snapchat|TikTok/i.test(ua);

  function buildFileName(format) {
    const safe = (nameInput.value.trim() || CFG.filePrefix)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
    return `${safe || CFG.filePrefix}-affiche.${format === 'jpeg' ? 'jpg' : 'png'}`;
  }

  function classicDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = `Votre affiche a été téléchargée (${filename}).`;
  }

  function showResult(blob, filename) {
    const url = URL.createObjectURL(blob);

    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:9999;background:rgba(20,10,5,.93);' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'padding:16px;gap:12px;overflow:auto;font-family:"DM Sans",Arial,sans-serif;';

    const msg = document.createElement('p');
    msg.style.cssText = 'color:#fff;font-size:14px;line-height:1.5;text-align:center;margin:0;max-width:420px;';
    msg.textContent = isInAppBrowser
      ? "Appuyez longuement sur l'image puis « Enregistrer l'image ». Si rien ne s'affiche, ouvrez ce lien dans Chrome ou Safari."
      : "Appuyez longuement sur l'image, puis choisissez « Enregistrer l'image » (ou « Ajouter à Photos »).";

    const img = document.createElement('img');
    img.src = url;
    img.alt = 'Votre affiche personnalisée';
    img.style.cssText = 'max-width:100%;max-height:68vh;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.4);';

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.textContent = '↓ Télécharger le fichier';
    link.style.cssText =
      `background:${CFG.theme.yellow};color:${CFG.theme.navy};font-weight:700;font-size:14px;` +
      'text-decoration:none;padding:12px 20px;border-radius:10px;';

    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Fermer';
    close.style.cssText =
      'background:transparent;color:#fff;border:1px solid #fff;font-size:13px;' +
      'padding:9px 18px;border-radius:10px;cursor:pointer;';
    close.addEventListener('click', () => {
      overlay.remove();
      URL.revokeObjectURL(url);
    });

    overlay.append(msg, img, link, close);
    document.body.appendChild(overlay);
    status.textContent = 'Affiche prête : enregistrez-la depuis la fenêtre affichée.';
  }

  async function deliver(blob, filename, mime) {
    const evt = 'affiche-' + (mime === 'image/jpeg' ? 'jpg' : 'png');
    if (!isMobile) {
      classicDownload(blob, filename);
      track(evt);
      return;
    }
    try {
      const file = new File([blob], filename, { type: mime });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Mon affiche' });
        status.textContent = 'Affiche partagée ou enregistrée.';
        track(evt);
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      console.warn('Partage indisponible, passage à la fenêtre image :', err);
    }
    showResult(blob, filename);
    track(evt);
  }

  downloadBtn.addEventListener('click', () => {
    if (!photo) {
      status.textContent = "Importez d'abord une photo avant de télécharger.";
      return;
    }
    if (!templateReady) {
      status.textContent = `Le modèle d'affiche n'est pas chargé (${CFG.template} introuvable ?).`;
      return;
    }

    const format = document.querySelector('input[name="format"]:checked').value;
    const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';

    draw();
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const octx = out.getContext('2d');
    if (format === 'jpeg') {
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, W, H);
    }
    octx.drawImage(canvas, 0, 0, W, H);

    const filename = buildFileName(format);
    status.textContent = 'Préparation de votre affiche…';

    try {
      out.toBlob(blob => {
        if (!blob) {
          status.textContent = 'La création du fichier a échoué. Essayez le format PNG.';
          return;
        }
        deliver(blob, filename, mime);
      }, mime, format === 'jpeg' ? 0.95 : undefined);
    } catch (err) {
      console.error(err);
      status.textContent = 'Export bloqué par le navigateur. Vérifiez que le site est ouvert en https:// (GitHub Pages).';
    }
  });

  draw();
})();
