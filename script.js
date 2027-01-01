// Script commun à toutes les pages.
// Les contenus sont dans data/*.json.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// N'accepte que les liens web et les fichiers du site
const url = u => { const s = String(u ?? '').trim(); return /^(https?:\/\/|images\/|documents\/)/i.test(s) ? esc(s) : ''; };
const loadJSON = name => fetch(`data/${name}.json`, { cache: 'no-cache' }).then(r => {
  if (!r.ok) throw new Error(`data/${name}.json : ${r.status}`);
  return r.json();
});
const $ = id => document.getElementById(id);
const fillTexts = data => document.querySelectorAll('[data-k]').forEach(el => { el.textContent = data[el.dataset.k] ?? ''; });
const telHref = t => 'tel:' + String(t || '').replace(/[^\d+]/g, '');
const page = document.body.dataset.page;

// ===== Menu et pied de page (communs) =====
const MENU = [
  ['index.html#planning', 'Planning', ''],
  ['club.html', 'Le club', 'club'],
  ['equipe.html', "L'équipe", 'equipe'],
  ['resultats.html', 'Résultats', 'resultats'],
  ['revisions.html', 'Révisions', 'revisions'],
  ['inscription.html', 'Inscription', 'inscription'],
  ['boutique.html', 'Boutique', 'boutique'],
  ['index.html#contact', 'Contact', ''],
];
const brand = `<a href="index.html" class="logo"><img src="images/logo.png" alt="JKCL" width="56" height="56"><span>Judo Kodokan<br>Club L'Islois</span></a>`;

function layout() {
  const nav = $('nav');
  nav.innerHTML = brand + `
    <nav class="nav-links" id="navLinks">
      ${MENU.map(([h, t, p]) => `<a href="${h}"${p && p === page ? ' class="current" aria-current="page"' : ''}>${t}</a>`).join('')}
      <a href="index.html#contact" class="btn btn-sm">Essai gratuit</a>
    </nav>
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>`;
  const burger = $('burger');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('navLinks').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

const trait = d => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONES = {
  tel: trait('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
  mail: trait('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  telecharger: trait('<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>'),
  Facebook: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.03 4.39 11.03 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r=".6"/></svg>',
};
function footer(site) {
  const reseaux = [['Facebook', site.facebook], ['Instagram', site.instagram]].filter(([, u]) => url(u));
  $('footer').innerHTML = `${brand}
    <nav>${reseaux.map(([n, u]) => `<a href="${url(u)}" target="_blank" rel="noopener" class="social">${ICONES[n]}${n}</a>`).join('')}
      <a href="https://moncompte.ffjudo.com/" target="_blank" rel="noopener">Mon espace France Judo</a>
      <a href="mentions-legales.html">Mentions légales</a></nav>
    <a class="acces" href="admin/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Espace club</a>`;
}

// ===== Fenêtre photo / vidéo =====
function openOverlay(html) {
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<button aria-label="Fermer">✕</button>${html}`;
  const close = () => { o.remove(); document.body.style.overflow = ''; removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  o.addEventListener('click', e => { if (!e.target.closest('iframe')) close(); });
  addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
  document.body.append(o);
  o.querySelector('button').focus();
}
// Accepte youtube.com/watch?v=…, youtu.be/…, /shorts/…, /embed/… ou l'identifiant seul
function youtubeId(u) {
  const m = String(u || '').trim().match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})|^([\w-]{11})$/);
  return m ? (m[1] || m[2]) : null;
}

// ===== Planning =====
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const heure = h => String(h || '').replace(/^0/, '').replace(':', 'h');
const plage = c => c.fin ? `${heure(c.debut)} - ${heure(c.fin)}` : `${heure(c.debut)}`;
// Texte noir ou blanc selon la clarté de la couleur de fond
function textColorFor(hex) {
  const n = parseInt(String(hex || '#888888').replace('#', '').slice(0, 6), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? '#1b1500' : '#fff';
}

// Style d'une carte de planning : fond de la couleur choisie, texte lisible dessus
const slotStyle = couleur => { const hex = /^#[0-9a-f]{6}$/i.test(couleur) ? couleur : '#555555'; return `--c:${hex};--on:${textColorFor(hex)}`; };

function renderPlanning(p) {
  const types = Object.fromEntries((p.cours || []).map(c => [c.nom, c]));
  const creneaux = (p.creneaux || []).filter(c => types[c.cours] && c.debut).sort((a, b) => a.debut.localeCompare(b.debut));
  const jours = JOURS.filter(j => creneaux.some(c => c.jour === j));   // seulement les jours avec cours
  const heures = [...new Set(creneaux.map(c => c.debut))];
  const carte = c => {
    const t = types[c.cours];
    return `<div class="slot" style="${slotStyle(t.couleur)}"><b>${plage(c)}</b><strong>${esc(t.nom)}</strong><small>${esc(c.detail || t.public)}</small></div>`;
  };

  // La saison affichée change toute seule au 1er septembre
  const an = saisonDebut(new Date());
  $('saison').textContent = `Saison ${an} / ${an + 1}`;
  $('planningNote').textContent = p.note || '';
  $('timetable').style.setProperty('--days', jours.length);
  $('timetable').innerHTML = '<div class="tt-head"></div>' + jours.map(j => `<div class="tt-head">${cap(j)}</div>`).join('')
    + heures.map(h => `<div class="tt-time">${heure(h)}</div>` + jours.map(j =>
      `<div class="tt-cell">${creneaux.filter(c => c.jour === j && c.debut === h).map(carte).join('')}</div>`).join('')).join('');
  $('agenda').innerHTML = jours.map(j => `<h3>${cap(j)}</h3>${creneaux.filter(c => c.jour === j).map(carte).join('')}`).join('');
}

// ===== Compétitions : mêmes cartes, une couleur par catégorie, rangées par mois =====
function renderCompetitions(d) {
  const couleurs = Object.fromEntries((d.categories || []).map(c => [c.nom, c.couleur]));
  const aujourdhui = new Date().toLocaleDateString('sv');   // AAAA-MM-JJ
  const dates = (d.dates || []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.date) && x.nom).sort((a, b) => a.date.localeCompare(b.date));
  const fmt = (s, o) => new Date(s + 'T12:00').toLocaleDateString('fr-FR', o);
  const quand = x => {
    const court = { day: 'numeric', month: 'short' };
    if (!x.fin || x.fin <= x.date) return fmt(x.date, { weekday: 'short', ...court });
    return x.fin.slice(0, 7) === x.date.slice(0, 7) ? `${+x.date.slice(8)} - ${fmt(x.fin, court)}` : `${fmt(x.date, court)} - ${fmt(x.fin, court)}`;
  };
  const cats = x => [x.categorie, x.categorie2].filter(Boolean);
  const choix = $('catChoix');
  choix.innerHTML = '<option value="">Toutes les catégories</option>' + (d.categories || []).filter(c => dates.some(x => cats(x).includes(c.nom)))
    .map(c => `<option>${esc(c.nom)}</option>`).join('');
  let passees = false;
  const dessiner = () => {
    // « Toutes catégories » concerne tout le monde : ces dates restent affichées avec un filtre
    const filtre = dates.filter(x => !choix.value || cats(x).includes(choix.value) || x.categorie === 'Toutes catégories');
    const vues = filtre.filter(x => (x.fin || x.date) >= aujourdhui === !passees);
    const mois = [...new Set(vues.map(x => x.date.slice(0, 7)))];
    $('mois').innerHTML = mois.map(m => `<div class="mois"><h3>${cap(fmt(m + '-01', { month: 'long', year: 'numeric' }))}</h3><div class="compets">${
      vues.filter(x => x.date.startsWith(m)).map(x => `<div class="slot" style="${slotStyle(couleurs[x.categorie])}">
        <b>${quand(x)}</b><strong>${esc(x.nom)}</strong><small>${esc([cats(x).join(' / '), x.lieu, x.label].filter(Boolean).join(' · '))}</small>${x.infos ? `<small>${esc(x.infos)}</small>` : ''}</div>`).join('')}</div></div>`).join('')
      || `<p class="fine">${passees ? 'Aucune date passée.' : 'Aucune date à venir.'}</p>`;
    $('passees').textContent = passees ? 'Dates à venir' : 'Dates passées';
  };
  choix.addEventListener('change', dessiner);
  $('passees').addEventListener('click', () => { passees = !passees; dessiner(); });
  $('competNote').textContent = d.note || '';
  dessiner();
}
const saisonDebut = d => d.getFullYear() - (d.getMonth() < 8 ? 1 : 0);
function choixPlanning() {
  const boutons = [...$('planChoix').children];
  const montrer = nom => boutons.forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.p === nom);
    $(b.dataset.p).hidden = b.dataset.p !== nom;
  });
  boutons.forEach(b => b.addEventListener('click', () => montrer(b.dataset.p)));
}

function renderBureau(d) {
  const postes = (d.postes || []).map(p => ({
    nom: String(p.nom || '').trim() || 'Bureau',
    personnes: (p.personnes || []).filter(x => String(x.nom || '').trim())
  })).filter(p => p.personnes.length);
  $('bureauTitre').textContent = d.titre || 'Le bureau';
  $('bureau').hidden = !postes.length;
  $('bureauPostes').innerHTML = postes.map(p => `
    <article class="bureau-poste">
      <h3>${esc(p.nom)}</h3>
      <div class="bureau-personnes">${p.personnes.map(x => `
        <div class="bureau-personne${url(x.photo) ? ' avec-photo' : ''}">
          ${url(x.photo) ? `<img class="bureau-photo" src="${url(x.photo)}" alt="${esc(x.nom)}" loading="lazy">` : ''}
          <div class="bureau-personne-infos">
            <div class="bureau-identite">
              <strong>${esc(x.nom)}</strong>
              ${x.telephone ? `<a class="bureau-tel" href="${telHref(x.telephone)}">(${esc(x.telephone)})</a>` : ''}
            </div>
            ${x.detail ? `<p>${esc(x.detail)}</p>` : ''}
          </div>
        </div>`).join('')}</div>
    </article>`).join('');
}

// ===== Pages =====
async function pageAccueil(site) {
  const [a, planning, compets, actus, bureau] = await Promise.all([
    ...['accueil', 'planning', 'competitions', 'actualites'].map(loadJSON),
    loadJSON('bureau').catch(() => ({}))
  ]);
  fillTexts(a);
  renderPlanning(planning);
  renderCompetitions(compets);
  choixPlanning();
  renderBureau(bureau);

  // Diaporama : change de photo toutes les 10 s
  $('heroImgs').innerHTML = (a.photos_accueil || []).map((p, i) =>
    `<img src="${url(p.image)}" alt="${esc(p.description)}" class="hero-img${i ? '' : ' active'}">`).join('');
  const imgs = $('heroImgs').children;
  if (imgs.length > 1) {
    let i = 0;
    setInterval(() => {
      imgs[i].classList.remove('active');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('active');
    }, 10000);
  }

  // Actualités : les 4 plus récentes
  const liste = [...(actus.liste || [])].sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 4);
  $('actus').hidden = !liste.length;
  const jour = d => { const t = new Date(d + 'T12:00'); return isNaN(t) ? '' : t.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); };
  $('news').innerHTML = liste.map(n => {
    const lien = url(n.lien);
    const corps = `${url(n.image) ? `<img src="${url(n.image)}" alt="" loading="lazy">` : ''}
      <div><time>${jour(n.date)}</time><h3>${esc(n.titre)}</h3><p>${esc(n.texte)}</p></div>`;
    return lien ? `<a class="new" href="${lien}" target="_blank" rel="noopener">${corps}</a>` : `<article class="new">${corps}</article>`;
  }).join('');
  // Liens de suivi distincts : Facebook et Instagram, avec repli si l’un des deux n’est pas renseigné.
  let reseauVisible = false;
  [['fbLink', 'facebook', 'Facebook'], ['instagramLink', 'instagram', 'Instagram']].forEach(([id, cle, nom]) => {
    const lien = $(id), adresse = url(site[cle]);
    lien.hidden = !adresse;
    lien.innerHTML = adresse ? ICONES[nom] : '';
    if (adresse) { lien.href = site[cle]; reseauVisible = true; }
  });
  $('follow').hidden = !reseauVisible;

  $('courses').innerHTML = (a.cours || []).map(c => `
    <a class="course" href="#planning"><img src="${url(c.image)}" alt="" loading="lazy">
      <div><h3>${esc(c.nom)}</h3><span>${esc(c.public)}</span></div></a>`).join('');

  const fmt = { large: 'g-wide', haut: 'g-tall' };
  $('galerie').hidden = !(a.galerie || []).length;
  $('gallery').innerHTML = (a.galerie || []).map(p =>
    `<button class="${fmt[p.format] || ''}"><img src="${url(p.image)}" alt="${esc(p.description)}" loading="lazy"></button>`).join('');
  $('gallery').addEventListener('click', e => {
    const img = e.target.closest('button')?.querySelector('img');
    if (img) openOverlay(`<img src="${esc(img.getAttribute('src'))}" alt="${esc(img.alt)}">`);
  });

  // Vidéos YouTube : chargées seulement au clic
  const videos = (a.videos || []).map(v => ({ ...v, id: youtubeId(v.lien) })).filter(v => v.id);
  $('videos').hidden = !videos.length;
  $('videoList').innerHTML = videos.map(v => `
    <button class="video" data-yt="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy">
      <i class="play" aria-hidden="true"></i><span>${esc(v.titre)}</span></button>`).join('');
  $('videoList').addEventListener('click', e => {
    const b = e.target.closest('[data-yt]');
    if (b) openOverlay(`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="Vidéo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`);
  });

  // Ceinture rouge : se déroule sous les titres et sur le bandeau quand on arrive dessus
  const noue = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vu'); noue.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('main h2').forEach(h => {
    const bandeau = h.closest('.band');
    if (!bandeau) h.classList.add('ceinture');
    noue.observe(bandeau || h);
  });

  // Contact
  const q = encodeURIComponent(site.adresse_carte || site.adresse || '');
  $('map').src = `https://maps.google.com/maps?q=${q}&t=m&z=16&output=embed`;
  $('mapLink').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  $('adresse').textContent = site.adresse || '';
  if (url(site.photo_exterieur)) {
    $('dehors').hidden = false;
    $('dehors').innerHTML = `<img src="${url(site.photo_exterieur)}" alt="L’entrée de la salle du JKCL">${site.photo_exterieur_credit ? `<small>© ${esc(site.photo_exterieur_credit)}</small>` : ''}`;
    $('dehors').addEventListener('click', () => openOverlay(`<img src="${url(site.photo_exterieur)}" alt="L’entrée de la salle du JKCL">`));
  }
  $('phones').innerHTML = (site.contacts || []).filter(c => c.telephone).map(c =>
    `<a href="${telHref(c.telephone)}">${ICONES.tel}<div><span>${esc(c.nom)}</span><b>${esc(c.telephone)}</b></div></a>`).join('')
    + (site.email ? `<a href="mailto:${esc(site.email)}">${ICONES.mail}<div><span>E-mail</span><b class="mail">${esc(site.email)}</b></div></a>` : '');

  // Le formulaire n'apparaît que si une adresse e-mail est renseignée dans l'admin
  const form = $('form');
  form.hidden = !site.email;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const v = new FormData(form);
    location.href = `mailto:${site.email}?subject=${encodeURIComponent('Message du site : ' + v.get('nom'))}&body=${encodeURIComponent(v.get('message') + '\n\n' + v.get('nom') + '\n' + v.get('email'))}`;
    return;
    const btn = form.querySelector('button'), msg = $('formMsg');
    btn.disabled = true; msg.textContent = 'Envoi…'; msg.className = 'form-msg';
    try {
      const r = await fetch('contact.php', { method: 'POST', body: new FormData(form) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erreur);
      form.reset(); msg.textContent = 'Message envoyé, merci !'; msg.classList.add('ok');
    } catch (err) {
      msg.textContent = err instanceof SyntaxError || !err.message ? "Le message n'est pas parti. Appelez-nous au " + (site.contacts?.[0]?.telephone || 'club') + '.' : err.message;
      msg.classList.add('ko');
    }
    btn.disabled = false;
  });
}

async function pageClub() {
  const d = await loadJSON('club');
  fillTexts(d); $('bandeau').src = d.photo_bandeau;
  $('story').innerHTML = (d.histoire || []).map((h, i) => `<li style="--i:${i + 1}"><article>
    ${url(h.image) ? `<img src="${url(h.image)}" alt="" loading="lazy">` : ''}<div><b>${esc(h.annee)}</b><p>${esc(h.texte)}</p></div></article></li>`).join('');
  // Les dates apparaissent et la ligne rouge avance à mesure que l'on descend
  const frise = $('story');
  const vus = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vu'); vus.unobserve(e.target); }
  }), { rootMargin: '0px 0px -18% 0px' });
  frise.querySelectorAll('li').forEach(li => vus.observe(li));
  const avancer = () => {
    const r = frise.getBoundingClientRect();
    frise.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .82 - r.top) / r.height)).toFixed(3));
  };
  addEventListener('scroll', avancer, { passive: true });
  addEventListener('resize', avancer);
  avancer();
  $('life').innerHTML = (d.vie || []).map(v => `<article>${url(v.image) ? `<img src="${url(v.image)}" alt="" loading="lazy">` : ''}<h3>${esc(v.titre)}</h3><p>${esc(v.texte)}</p></article>`).join('');
}

async function pageEquipe() {
  const d = await loadJSON('equipe');
  $('bandeau').src = d.photo_bandeau;
  const fiche = m => `
    <article class="member">
      <div class="member-photo"><img src="${url(m.photo) || 'images/logo.png'}" alt="${esc(m.nom)}" loading="lazy"${url(m.photo) ? '' : ' class="none"'}></div>
      <div><h3>${esc(m.nom)}</h3><p class="grade">${esc([m.role, m.niveau].filter(Boolean).join(', '))}</p>
        <p class="disc">${esc(m.discipline)}</p><p class="member-resume">${esc(m.resume)}</p></div>
    </article>`;
  const groupe = (titre, membres) => (membres || []).length ? `
    <section class="team-group">
      <h2>${titre}</h2>
      <div class="team">${membres.map(fiche).join('')}</div>
    </section>` : '';
  $('team').innerHTML = groupe('Les professeurs', d.membres);
}

async function pageMentions() {
  fillTexts(await loadJSON('mentions'));
}

async function pageResultats() {
  const d = await loadJSON('resultats');
  $('bandeau').src = d.photo_bandeau;
  const all = d.resultats || [];
  const annees = [...new Set(all.map(r => String(r.annee)))].sort().reverse();
  const medal = { 1: 'or', 2: 'argent', 3: 'bronze' };
  const show = an => {
    $('years').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === an));
    $('results').innerHTML = all.filter(r => String(r.annee) === an).map(r => `
      <li><i class="medal ${medal[r.place] || ''}">${r.place == 1 ? '1<sup>er</sup>' : `${esc(r.place)}<sup>e</sup>`}</i>
        <div><b>${esc(r.judoka)}</b><span>${esc(r.competition)}</span></div>
        <em>${esc([r.lieu, r.categorie].filter(Boolean).join(', '))}</em></li>`).join('');
  };
  $('years').innerHTML = annees.map(a => `<button data-a="${esc(a)}">${esc(a)}</button>`).join('');
  $('years').addEventListener('click', e => { if (e.target.dataset.a) show(e.target.dataset.a); });
  if (annees.length) show(annees[0]);
}

async function pageInscription() {
  const d = await loadJSON('inscription');
  fillTexts(d); $('bandeau').src = d.photo_bandeau;
  $('steps').innerHTML = (d.etapes || []).map(s => `<li><h3>${esc(s.titre)}</h3><p>${esc(s.texte)}</p></li>`).join('');
  $('prices').innerHTML = (d.tarifs || []).map(t => `<div class="price"><h3>${esc(t.nom)}</h3><p>${esc(t.public)}</p><b>${esc(t.prix)}</b><p>${esc(t.detail)}</p></div>`).join('');
  const docs = (d.documents || []).filter(x => url(x.fichier));
  $('docsBloc').hidden = !docs.length;
  $('docs').innerHTML = docs.map(x => `<li><a href="${url(x.fichier)}" target="_blank" rel="noopener">
    <span class="doc-page">${url(x.image) ? `<img src="${url(x.image)}" alt="" loading="lazy">` : '<b>PDF</b>'}</span>
    <strong>${esc(x.nom)}</strong><span class="btn btn-sm">Ouvrir</span></a>
    <a class="dl" href="${url(x.fichier)}" download="${esc(x.nom.replace(/[\\/:*?"<>|]+/g, '-'))}.pdf" target="_blank" rel="noopener" title="Télécharger" aria-label="Télécharger : ${esc(x.nom)}">${ICONES.telecharger}</a></li>`).join('');
}

// Révisions : une ceinture à la fois, des cartes à retourner
async function pageRevisions() {
  const d = await loadJSON('techniques');
  fillTexts(d); $('bandeau').src = d.photo_bandeau;
  const ceintures = d.ceintures || [];
  const familles = [['chute', 'Les chutes'], ['debout', 'Debout'], ['sol', 'Au sol'], ['mot', 'Vocabulaire']];
  const video = t => t.famille === 'mot' ? '' : `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent('judo ' + t.nom)}" target="_blank" rel="noopener">Voir en vidéo</a>`;
  const montrer = i => {
    const c = ceintures[i];
    $('ceintures').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const l = c.techniques || [];
    $('fiche').style = slotStyle(c.couleur);
    $('fiche').innerHTML = `<div class="belt-head"><h2>Ceinture ${esc(String(c.nom).toLowerCase())}</h2><p>${esc(c.objectif)}</p>
      <div class="actions"><button class="btn btn-sm" id="tout" aria-pressed="false">Tout afficher</button>
      ${url(c.fiche) ? `<a class="btn btn-sm btn-ghost" href="${url(c.fiche)}" target="_blank" rel="noopener">Fiche illustrée</a>` : ''}</div></div>`
      + familles.map(([f, titre]) => { const ts = l.filter(t => t.famille === f); return ts.length ? `<h3>${titre}</h3><div class="cards">${ts.map(t =>
        `<div class="tech"><button aria-expanded="false">${esc(t.nom)}</button><div hidden><p>${esc(t.texte)}</p>${video(t)}</div></div>`).join('')}</div>` : ''; }).join('')
      + (c.kata ? `<h3>Kata</h3><p>${esc(c.kata)}</p>` : '');
  };
  const ouvrir = (b, oui) => { b.setAttribute('aria-expanded', oui); b.nextElementSibling.hidden = !oui; };
  $('ceintures').innerHTML = ceintures.map((c, i) => `<button data-i="${i}" style="${slotStyle(c.couleur)}">${esc(c.nom)}</button>`).join('');
  $('ceintures').addEventListener('click', e => { const b = e.target.closest('button'); if (b) montrer(+b.dataset.i); });
  $('fiche').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id !== 'tout') return ouvrir(b, b.getAttribute('aria-expanded') !== 'true');
    const oui = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', oui); b.textContent = oui ? 'Tout cacher' : 'Tout afficher';
    $('fiche').querySelectorAll('.tech > button').forEach(x => ouvrir(x, oui));
  });
  if (ceintures.length) montrer(0);
}

// Boutique : envoie directement sur la boutique en ligne du club
async function pageBoutique(site) {
  const u = url(site.boutique);
  if (!u) { $('boutiqueTxt').textContent = 'La boutique ouvre bientôt.'; return; }
  $('boutiqueLien').href = site.boutique; $('boutiqueLien').hidden = false;
  location.replace(site.boutique);
}

// ===== Démarrage =====
layout();
const pages = { accueil: pageAccueil, club: pageClub, equipe: pageEquipe, mentions: pageMentions, resultats: pageResultats, inscription: pageInscription, revisions: pageRevisions, boutique: pageBoutique };
loadJSON('site')
  .then(site => { footer(site); return pages[page]?.(site); })
  .catch(err => console.error('Chargement du contenu impossible :', err))
  .finally(() => { if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' }); });
