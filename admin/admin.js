// Espace club : modification du site sans code.
// Chaque rubrique ci-dessous décrit les cases à remplir ; le reste de l'écran est fabriqué à partir de cette description.

const T = (k, l, aide) => ({ k, l, aide, t: 'texte' });
const L = (k, l, aide) => ({ k, l, aide, t: 'long' });
const P = (k, l, ratio = 0) => ({ k, l, ratio, t: 'photo' });
const liste = (k, l, un, champs, titre, aide) => ({ k, l, un, champs, titre, aide, t: 'liste' });

const RUBRIQUES = [
  { id: 'planning', nom: 'Planning', aide: 'Horaires des cours de la semaine', fichier: 'planning', vue: '#planning', champs: [
    { t: 'semaine' },
    T('note', 'Remarque sous le planning'),
    liste('cours', 'Types de cours et couleurs', 'un type de cours', [T('nom', 'Nom'), T('public', 'Public'), { k: 'couleur', l: 'Couleur', t: 'couleur' }], 'nom'),
  ] },
  { id: 'competitions', nom: 'Compétitions', aide: 'Dates des tournois et passages de grades', fichier: 'competitions', vue: '#planning', champs: [
    liste('dates', 'Dates', 'une date', [T('nom', 'Nom'), { k: 'date', l: 'Date', t: 'date' }, { k: 'fin', l: 'Dernier jour (facultatif)', t: 'date', vide: true, aide: 'Seulement si l\'événement dure plusieurs jours.' },
      { k: 'categorie', l: 'Catégorie', t: 'choix', choix: () => data.categories.map(c => [c.nom, c.nom]) },
      { k: 'categorie2', l: 'Deuxième catégorie (facultatif)', t: 'choix', choix: () => [['', 'Aucune'], ...data.categories.map(c => [c.nom, c.nom])] },
      T('lieu', 'Lieu'), T('label', 'Label'), T('infos', 'Pesée ou informations')], x => [x.date && x.date.split('-').reverse().join('/'), x.nom].filter(Boolean).join(' · '), 'Le site les range tout seul par date et cache celles qui sont passées.'),
    T('note', 'Remarque sous le calendrier'),
    liste('categories', 'Catégories et couleurs', 'une catégorie', [T('nom', 'Nom'), { k: 'couleur', l: 'Couleur', t: 'couleur' }], 'nom'),
  ] },
  { id: 'actualites', nom: 'Actualités', aide: 'Annoncer une nouvelle, un résultat, un événement', fichier: 'actualites', vue: '#actus', champs: [
    liste('liste', 'Actualités', 'une actualité', [T('titre', 'Titre'), { k: 'date', l: 'Date', t: 'date' }, L('texte', 'Texte court'), P('image', 'Photo'), T('lien', 'Lien (facultatif)', 'Exemple : l\'adresse d\'une publication Facebook')], 'titre', 'Les 4 plus récentes s\'affichent sur l\'accueil.'),
  ] },
  { id: 'photos', nom: 'Photos et vidéos', aide: 'Grandes photos de l\'accueil, galerie, vidéos', fichier: 'accueil', vue: '#galerie', champs: [
    liste('photos_accueil', 'Grandes photos de l\'accueil', 'une photo', [P('image', 'Photo'), T('description', 'Description')], 'description', 'Elles changent toutes les 10 secondes. Trois photos suffisent.'),
    liste('galerie', 'Galerie', 'une photo', [P('image', 'Photo'), T('description', 'Description'), { k: 'format', l: 'Format', t: 'choix', choix: [['normal', 'Carré'], ['large', 'Large'], ['haut', 'Haut']] }], 'description'),
    liste('videos', 'Vidéos YouTube', 'une vidéo', [T('titre', 'Titre'), T('lien', 'Lien YouTube')], 'titre'),
  ] },
  { id: 'accueil', nom: 'Textes de l\'accueil', aide: 'Titre, cours d\'essai, présentation des cours', fichier: 'accueil', vue: '', champs: [
    T('titre', 'Grand titre'), T('sous_titre', 'Suite du titre'), T('essai_titre', 'Bandeau rouge : titre'), T('essai_texte', 'Bandeau rouge : texte'),
    liste('cours', 'Les cours', 'un cours', [T('nom', 'Nom'), T('public', 'Public'), P('image', 'Photo')], 'nom'),
  ] },
  { id: 'bureau', nom: 'Le bureau', aide: 'Présidence, secrétariat et trésorerie', fichier: 'bureau', vue: '#bureau', champs: [
    T('titre', 'Titre de la section'),
    liste('postes', 'Postes', 'un poste', [
      T('nom', 'Nom du poste'),
      liste('personnes', 'Personnes', 'une personne', [
        T('nom', 'Nom'), T('telephone', 'Téléphone (facultatif)'), L('detail', 'Précision (facultatif)'), P('photo', 'Photo (facultatif)', 1)
      ], 'nom', 'Les personnes sont affichées dans l’ordre, les unes sous les autres. Les cases sans nom sont masquées.'),
    ], 'nom', 'Modifiez les noms ou ajoutez une personne : elle apparaîtra en dessous dans le poste.'),
  ] },
  { id: 'inscription', nom: 'Inscription et tarifs', aide: 'Prix, étapes, documents à télécharger', fichier: 'inscription', vue: 'inscription.html', champs: [
    T('tarifs_titre', 'Titre des tarifs'),
    liste('tarifs', 'Tarifs', 'un tarif', [T('nom', 'Nom'), T('public', 'Public'), T('prix', 'Prix'), T('detail', 'Détail')], 'nom'),
    L('tarifs_note', 'Remarque sous les tarifs'),
    liste('documents', 'Documents', 'un document', [T('nom', 'Nom'), { k: 'fichier', l: 'Fichier PDF', t: 'pdf' }, P('image', 'Miniature (facultatif)')], 'nom'),
    liste('etapes', 'Étapes de l\'inscription', 'une étape', [T('titre', 'Titre'), L('texte', 'Texte')], 'titre'),
    P('photo_bandeau', 'Photo en haut de la page'),
  ] },
  { id: 'techniques', nom: 'Révisions', aide: 'Techniques à connaître par ceinture', fichier: 'techniques', vue: 'revisions.html', champs: [
    liste('ceintures', 'Ceintures', 'une ceinture', [T('nom', 'Ceinture'), { k: 'couleur', l: 'Couleur', t: 'couleur' }, L('objectif', 'Objectif'),
      liste('techniques', 'Techniques et vocabulaire', 'une technique', [T('nom', 'Nom'), { k: 'famille', l: 'Rubrique', t: 'choix', choix: [['debout', 'Debout'], ['sol', 'Au sol'], ['chute', 'Chute'], ['mot', 'Vocabulaire']] }, L('texte', 'Réponse')], 'nom'),
      T('kata', 'Kata'), { k: 'fiche', l: 'Fiche illustrée (PDF)', t: 'pdf' }], 'nom'),
    T('intro', 'Phrase d\'introduction'), L('note', 'Remarque en bas de page'), P('photo_bandeau', 'Photo en haut de la page'),
  ] },
  { id: 'resultats', nom: 'Résultats', aide: 'Podiums et championnats', fichier: 'resultats', vue: 'resultats.html', champs: [
    liste('resultats', 'Résultats', 'un résultat', [T('judoka', 'Judoka'), T('competition', 'Compétition'), T('annee', 'Année'), T('place', 'Place', 'Un chiffre : 1, 2, 3…'), T('categorie', 'Catégorie'), T('lieu', 'Lieu')], r => [r.annee, r.judoka, r.competition].filter(Boolean).join(', ')),
    P('photo_bandeau', 'Photo en haut de la page'),
  ] },
  { id: 'equipe', nom: 'Équipe', aide: 'Les professeurs du club', fichier: 'equipe', vue: 'equipe.html', champs: [
    liste('membres', 'Les professeurs', 'un professeur', [T('nom', 'Nom'), P('photo', 'Photo'), T('role', 'Rôle'), T('niveau', 'Niveau'), T('discipline', 'Discipline'), L('resume', 'Présentation')], 'nom'),
    P('photo_bandeau', 'Photo en haut de la page'),
  ] },
  { id: 'mentions', nom: 'Mentions légales', aide: 'Éditeur, photos et données personnelles', fichier: 'mentions', vue: 'mentions-legales.html', note: 'La création du site (Baptiste Teulier) est fixe : elle ne peut pas être modifiée ici.', champs: [
    L('editeur', 'Éditeur'), L('photos', 'Photos'), L('donnees_personnelles', 'Données personnelles'),
  ] },
  { id: 'club', nom: 'Le club', aide: 'Histoire et vie du club', fichier: 'club', vue: 'club.html', champs: [
    L('accroche', 'Phrase de présentation'),
    liste('histoire', 'Histoire', 'une date', [T('annee', 'Année'), L('texte', 'Texte'), P('image', 'Photo (facultatif)')], h => `${h.annee || ''} ${h.texte || ''}`),
    liste('vie', 'Vie du club', 'un moment', [T('titre', 'Titre'), L('texte', 'Texte'), P('image', 'Photo')], 'titre'),
    P('photo_bandeau', 'Photo en haut de la page'),
  ] },
  { id: 'boutique', nom: 'Boutique', aide: 'Lien vers la boutique en ligne', fichier: 'site', vue: 'boutique.html', champs: [
    T('boutique', 'Adresse de la boutique', 'Copiez l\'adresse complète, avec https://, puis cliquez sur Publier. Si la case est vide, le site affiche « La boutique ouvre bientôt ».'),
  ] },
  { id: 'contact', nom: 'Contact', aide: 'Téléphones, e-mail, adresse, réseaux sociaux', fichier: 'site', vue: '#contact', champs: [
    liste('contacts', 'Téléphones', 'un contact', [T('nom', 'Nom'), T('telephone', 'Téléphone')], 'nom'),
    T('email', 'E-mail du club', 'Dès qu\'il est rempli, un formulaire apparaît sur le site et les messages arrivent à cette adresse.'),
    T('adresse', 'Adresse affichée'), T('adresse_carte', 'Adresse cherchée sur Google Maps', 'À changer seulement si le point rouge est mal placé.'),
    T('facebook', 'Lien Facebook'), T('instagram', 'Lien Instagram'),
    P('photo_exterieur', 'Photo de l’entrée de la salle'), T('photo_exterieur_credit', 'Auteur de cette photo (facultatif)'),
  ] },
];

const options = c => typeof c.choix === 'function' ? c.choix() : c.choix;
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const app = document.getElementById('app');
let jeton = null, data = null, rub = null, modifie = false;
let versionContenu = 0, generationNavigation = 0, uploadsEnCours = 0;

// ----- Outils -----
function h(tag, attrs = {}, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...enfants.flat().filter(x => x != null && x !== false));
  return e;
}
async function api(action, corps) {   // démonstration : aucun serveur
  if (action === 'etat') return { connecte: true };
  if (action === 'envoyer') return { chemin: URL.createObjectURL(corps.get('fichier')) };
  return {};
}
function message(texte, ko) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast' + (ko ? ' ko' : ''), role: 'status' }, texte);
  (document.querySelector('dialog[open]') || document.body).append(t);
  setTimeout(() => t.remove(), ko ? 7000 : 3500);
}
const site = p => /^(https?|blob):/.test(p) ? p : '../' + p;
const clair = c => { const n = parseInt(String(c || '#888888').slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6; };
function changer() {
  modifie = true; versionContenu++;
  const b = document.getElementById('save'), etat = document.getElementById('etat');
  if (b) b.disabled = uploadsEnCours > 0;
  if (etat) etat.textContent = 'Changements non publiés';
}
function modifierUploads(delta) {
  uploadsEnCours = Math.max(0, uploadsEnCours + delta);
  const b = document.getElementById('save');
  if (b) b.disabled = uploadsEnCours > 0 || !modifie;
}
addEventListener('beforeunload', e => { if (modifie) e.preventDefault(); });

// Réduit la photo avant l'envoi : 2000 px maximum, avec le rectangle de recadrage éventuel.
async function reduire(f, crop) {
  const bmp = await decoderImageRecadrage(f);
  const r = crop || { x: 0, y: 0, width: bmp.width, height: bmp.height };
  const dimensions = dimensionsSortieRecadrage(r.width, r.height, r.ratio);
  const c = h('canvas', { width: dimensions.width, height: dimensions.height });
  let b;
  try {
    c.getContext('2d').drawImage(bmp, r.x, r.y, r.width, r.height, 0, 0, c.width, c.height);
    b = await new Promise(ok => c.toBlob(ok, 'image/webp', .82));
  } finally { bmp.close?.(); }
  if (!b) throw new Error('Le navigateur n’a pas pu préparer cette photo. Réessayez avec un JPG ou un PNG.');
  return new File([b], f.name.replace(/\.\w+$/, '') + (b.type === 'image/webp' ? '.webp' : '.png'), { type: b.type });
}
async function envoyer(f, crop, estPdf = false) {
  const fd = new FormData();
  fd.append('fichier', estPdf || f.type === 'application/pdf' ? f : await reduire(f, crop));
  return (await api('envoyer', fd)).chemin;
}

// ----- Cases à remplir -----
function champ(c, obj) {
  let operationChamp = 0;
  const maj = v => { obj[c.k] = v; changer(); };
  const label = (...x) => h('label', { class: 'field' }, c.l, c.aide && h('small', {}, c.aide), ...x);
  if (c.t === 'semaine') return semaine();
  if (c.t === 'liste') return blocListe(c, obj);
  if (c.t === 'long') { const e = h('textarea', { oninput: () => maj(e.value) }); e.value = obj[c.k] ?? ''; return label(e); }
  if (c.t === 'choix') { const e = h('select', { onchange: () => maj(e.value) }, options(c).map(([v, l]) => h('option', { value: v }, l))); e.value = obj[c.k] || options(c)[0][0]; return label(e); }
  if (c.t === 'photo' || c.t === 'pdf') {
    const zone = h('div', { class: 'photo' });
    const dessiner = () => {
      const v = obj[c.k];
      const pendantEnvoi = async action => {
        const operation = ++operationChamp, generation = generationNavigation;
        modifierUploads(1);
        zone.querySelectorAll('button,input').forEach(e => { e.disabled = true; });
        try {
          const chemin = await action();
          if (operation === operationChamp && generation === generationNavigation && zone.isConnected && chemin) maj(chemin);
        } catch (e) { erreur(e); }
        finally { modifierUploads(-1); dessiner(); }
      };
      const inp = h('input', { type: 'file', accept: c.t === 'photo' ? 'image/*' : 'application/pdf', hidden: true, onchange: async () => {
        const f = inp.files[0];
        if (!f) return;
        await pendantEnvoi(async () => {
          btn.textContent = c.t === 'photo' ? 'Recadrage…' : 'Envoi…';
          if (c.t === 'photo') {
            const r = await recadrerImage(f, { ratio: c.ratio || 0, allowOriginal: true });
            if (!r) return null;
            btn.textContent = 'Envoi…';
            return envoyer(r.file, r.crop);
          }
          btn.textContent = 'Envoi…';
          return envoyer(f, null, true);
        });
      } });
      const btn = h('button', { type: 'button', class: 'btn alt', onclick: () => inp.click() }, v ? (c.t === 'photo' ? 'Changer la photo' : 'Changer le fichier') : (c.t === 'photo' ? 'Choisir une photo' : 'Choisir un PDF'));
      const btnCrop = v && c.t === 'photo' ? h('button', { type: 'button', class: 'btn alt', title: 'Créer une nouvelle image sans modifier l’original', onclick: () => pendantEnvoi(async () => {
        btnCrop.textContent = 'Recadrage…';
        const r = await recadrerImage(site(v), { nom: v.split('/').pop().split('?')[0], ratio: c.ratio || 0, allowOriginal: false });
        if (!r) return null;
        btnCrop.textContent = 'Envoi…';
        return envoyer(r.file, r.crop);
      }) }, 'Recadrer une copie') : null;
      zone.replaceChildren(...[
        v && (c.t === 'photo' ? h('img', { src: site(v), alt: '' }) : h('a', { href: site(v), target: '_blank', rel: 'noopener' }, 'Voir le fichier actuel')),
        btn, inp, btnCrop, v && h('button', { type: 'button', class: 'btn alt', onclick: () => { operationChamp++; maj(''); dessiner(); } }, 'Retirer')].filter(Boolean));
    };
    dessiner();
    return h('div', { class: 'field' }, c.l, zone);
  }
  const e = h('input', { type: { date: 'date', couleur: 'color' }[c.t] || 'text', value: obj[c.k] ?? (c.t === 'couleur' ? '#d0021b' : ''), oninput: () => {
    // Renommer un type de cours garde ses créneaux
    if (rub.id === 'planning' && c.k === 'nom') (data.creneaux || []).forEach(x => { if (x.cours === obj.nom) x.cours = e.value; });
    if (rub.id === 'competitions' && c.k === 'nom' && data.categories.includes(obj)) data.dates.forEach(x => ['categorie', 'categorie2'].forEach(k => { if (x[k] && x[k] === obj.nom) x[k] = e.value; }));
    maj(e.value);
  } });
  return label(e);
}

function blocListe(c, obj) {
  obj[c.k] = obj[c.k] || [];
  const zone = h('div');
  let ouvert = null;
  const dessiner = () => {
    const l = obj[c.k];
    const bouger = (i, d) => { [l[i], l[i + d]] = [l[i + d], l[i]]; changer(); dessiner(); };
    zone.replaceChildren(...l.map((it, i) => {
      const photo = c.champs.find(x => x.t === 'photo'), coul = c.champs.find(x => x.t === 'couleur');
      const nommer = () => (typeof c.titre === 'function' ? c.titre(it) : it[c.titre]) || '(sans titre)';
      const titre = h('span', {}, nommer());
      return h('div', { class: 'item', oninput: () => { titre.textContent = nommer(); } },
        h('div', { class: 'item-head' },
          h('button', { type: 'button', class: 'open', 'aria-expanded': String(ouvert === it), onclick: () => { ouvert = ouvert === it ? null : it; dessiner(); } },
            photo && it[photo.k] && h('img', { src: site(it[photo.k]), alt: '' }),
            coul && h('i', { style: 'background:' + (it[coul.k] || '#888') }),
            titre),
          h('button', { type: 'button', class: 'mini', title: 'Monter', 'aria-label': 'Monter', disabled: i === 0, onclick: () => bouger(i, -1) }, '↑'),
          h('button', { type: 'button', class: 'mini', title: 'Descendre', 'aria-label': 'Descendre', disabled: i === l.length - 1, onclick: () => bouger(i, 1) }, '↓')),
        ouvert === it && h('div', { class: 'item-body' }, c.champs.map(x => champ(x, it)),
          h('button', { type: 'button', class: 'btn danger', onclick: () => {
            if (rub.id === 'planning' && data.creneaux.some(x => x.cours === it.nom)) return message('Ce cours est encore dans la semaine. Retirez d\'abord ses créneaux.', true);
            if (rub.id === 'competitions' && c.k === 'categories' && data.dates.some(x => [x.categorie, x.categorie2].includes(it.nom))) return message('Cette catégorie est encore utilisée par des dates.', true);
            if (confirm(`Supprimer « ${nommer()} » ?`)) { l.splice(i, 1); changer(); dessiner(); }
          } }, 'Supprimer')));
    }));
  };
  dessiner();
  const ajouter = h('button', { type: 'button', class: 'btn alt add', onclick: () => {
    const it = Object.fromEntries(c.champs.map(x => [x.k, x.t === 'liste' ? [] : x.t === 'date' && !x.vide ? new Date().toLocaleDateString('sv') : x.t === 'couleur' ? '#d0021b' : x.t === 'choix' ? options(x)[0][0] : x.k === 'annee' ? String(new Date().getFullYear()) : '']));
    // Les nouveautés se placent en tête, le reste à la fin
    if (['actualites', 'resultats', 'competitions'].includes(rub.id) && c.k !== 'categories') obj[c.k].unshift(it); else obj[c.k].push(it);
    ouvert = it; changer(); dessiner();
    const el = zone.querySelector('.item-body');
    el.scrollIntoView({ block: 'center' }); el.querySelector('input,textarea')?.focus();
  } }, 'Ajouter ' + c.un);
  return h('section', { class: 'group' }, h('h2', {}, c.l), c.aide && h('p', { class: 'help' }, c.aide), ajouter, zone);
}

// ----- Planning : la semaine -----
function semaine() {
  const zone = h('div', { class: 'week' });
  const dessiner = () => zone.replaceChildren(...JOURS.map(j => h('div', { class: 'day' }, h('h3', {}, j[0].toUpperCase() + j.slice(1)),
    data.creneaux.filter(c => c.jour === j).sort((a, b) => a.debut.localeCompare(b.debut)).map(c => {
      const t = data.cours.find(x => x.nom === c.cours) || {};
      return h('button', { type: 'button', class: 'cours', style: `--c:${t.couleur || '#777'};--on:${clair(t.couleur) ? '#1b1500' : '#fff'}`, onclick: () => fenetre(c, false) },
        h('b', {}, c.debut + (c.fin ? ' - ' + c.fin : '')), c.cours);
    }),
    h('button', { type: 'button', class: 'plus', 'aria-label': 'Ajouter un cours le ' + j, onclick: () => fenetre({ jour: j, debut: '18:00', fin: '19:00', cours: data.cours[0]?.nom, detail: '' }, true) }, '+ Ajouter'))));

  function fenetre(c, nouveau) {
    const s = (nom, opts, v) => { const e = h('select', { name: nom }, opts.map(o => h('option', { value: o }, o[0].toUpperCase() + o.slice(1)))); e.value = v; return e; };
    const f = h('form', { method: 'dialog', onsubmit: e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(f));
      if (v.fin && v.fin <= v.debut) return message('L\'heure de fin doit être après le début.', true);
      Object.assign(c, v);
      if (nouveau) data.creneaux.push(c);
      changer(); dlg.close(); dessiner();
    } },
      h('h2', {}, nouveau ? 'Ajouter un cours' : 'Modifier le cours'),
      h('label', { class: 'field' }, 'Cours', s('cours', data.cours.map(x => x.nom).filter(Boolean), c.cours)),
      h('label', { class: 'field' }, 'Jour', s('jour', JOURS, c.jour)),
      h('div', { class: 'pair' },
        h('label', { class: 'field' }, 'Début', h('input', { type: 'time', name: 'debut', value: c.debut, required: true })),
        h('label', { class: 'field' }, 'Fin', h('input', { type: 'time', name: 'fin', value: c.fin }))),
      h('label', { class: 'field' }, 'Précision (facultatif)', h('input', { type: 'text', name: 'detail', value: c.detail || '', maxlength: 60 })),
      h('div', { class: 'row' }, h('button', { class: 'btn' }, 'Valider'),
        !nouveau && h('button', { type: 'button', class: 'btn danger', onclick: () => { data.creneaux.splice(data.creneaux.indexOf(c), 1); changer(); dlg.close(); dessiner(); } }, 'Supprimer'),
        h('button', { type: 'button', class: 'btn alt', onclick: () => dlg.close() }, 'Fermer')));
    const dlg = h('dialog', { onclose: () => dlg.remove() }, f);
    document.body.append(dlg); dlg.showModal();
  }
  dessiner();
  return h('section', { class: 'group' }, h('h2', {}, 'La semaine'), h('p', { class: 'help' }, 'Cliquez sur un cours pour le modifier, ou sur « Ajouter » sous le bon jour.'), zone);
}

// ----- Écrans -----
function erreur(e) { if (e.code === 401) { modifie = false; ecranConnexion(true); } message(e.message, true); }
const quitter = () => !modifie || confirm('Quitter sans publier vos changements ?');
const haut = () => h('header', { class: 'top' }, h('div', {}, h('img', { src: '../images/logo.png', alt: '' }), h('b', {}, 'Espace club'),
  h('a', { href: '../index.html', target: '_blank' }, 'Voir le site')),
  h('p', { class: 'demo' }, 'Démonstration : essayez librement, rien n\'est enregistré et le site ne change pas.'));

function accueil() {
  versionContenu++; generationNavigation++;
  modifie = false; rub = null;
  app.replaceChildren(haut(), h('main', { class: 'wrap' }, h('h1', {}, 'Que voulez-vous modifier ?'),
    h('div', { class: 'tiles' }, RUBRIQUES.map(r => h('button', { type: 'button', class: 'tile', onclick: () => ouvrir(r) }, h('b', {}, r.nom), h('span', {}, r.aide))))));
  scrollTo(0, 0);
}
async function ouvrir(r) {
  const generation = ++generationNavigation;
  try {
    const rep = await fetch(`../data/${r.fichier}.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!rep.ok) throw new Error('Contenu introuvable.');
    const contenu = await rep.json();
    if (generation !== generationNavigation) return;
    versionContenu++; data = contenu;
  } catch {
    if (generation === generationNavigation) message('Impossible de charger cette rubrique. Vérifiez votre connexion.', true);
    return;
  }
  rub = r; modifie = false;
  const save = h('button', { type: 'button', class: 'btn', id: 'save', disabled: true, onclick: async () => {
    const rubrique = rub, contenu = data, generation = generationNavigation, version = versionContenu;
    save.disabled = true; save.textContent = 'Publication…';
    try {
      await api('enregistrer', { nom: r.fichier, contenu });
      if (rub !== rubrique || data !== contenu || generation !== generationNavigation) return;
      const etat = document.getElementById('etat');
      if (version === versionContenu) {
        modifie = false;
        if (etat) etat.textContent = 'Démonstration';
        message('Démonstration : sur le vrai site, ce serait en ligne. Ici, rien n\'est enregistré.');
      } else {
        modifie = true;
        if (etat) etat.textContent = 'Changements non publiés';
        message('Publication terminée, mais de nouveaux changements sont à publier.', true);
      }
    } catch (e) { erreur(e); }
    finally {
      save.disabled = uploadsEnCours > 0 || !modifie;
      save.textContent = 'Publier';
    }
  } }, 'Publier');
  app.replaceChildren(haut(), h('main', { class: 'wrap' },
    h('button', { type: 'button', class: 'back', onclick: () => { if (quitter()) accueil(); } }, '← Toutes les rubriques'),
    h('h1', {}, r.nom), r.note && h('p', { class: 'help' }, r.note), r.champs.map(c => champ(c, data))),
    h('div', { class: 'bar' }, h('div', {}, h('p', { id: 'etat' }, 'Démonstration'),
      h('button', { type: 'button', class: 'btn alt', onclick: async () => {
        if (!confirm('Revenir à la version d\'avant la dernière publication ?')) return;
        try { await api('annuler', { nom: r.fichier }); await ouvrir(r); message('Démonstration : contenu d\'origine affiché.'); } catch (e) { erreur(e); }
      } }, 'Version précédente'),
      h('a', { class: 'btn alt', style: 'text-decoration:none', target: '_blank', href: '../' + (r.vue.startsWith('#') || !r.vue ? 'index.html' + r.vue : r.vue) }, 'Voir la page'), save)));
  scrollTo(0, 0);
}
function motDePasse() {
  const f = h('form', { onsubmit: async e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f));
    try { await api('motdepasse', v); dlg.close(); message('Mot de passe changé.'); } catch (x) { message(x.message, true); }
  } }, h('h2', {}, 'Changer le mot de passe'),
    h('label', { class: 'field' }, 'Mot de passe actuel', h('input', { type: 'password', name: 'ancien', autocomplete: 'current-password', required: true })),
    h('label', { class: 'field' }, 'Nouveau mot de passe', h('small', {}, '10 caractères minimum'), h('input', { type: 'password', name: 'mdp', autocomplete: 'new-password', minlength: 10, required: true })),
    h('div', { class: 'row' }, h('button', { class: 'btn' }, 'Changer'), h('button', { type: 'button', class: 'btn alt', onclick: () => dlg.close() }, 'Fermer')));
  const dlg = h('dialog', { onclose: () => dlg.remove() }, f);
  document.body.append(dlg); dlg.showModal();
}
function ecranConnexion(installe) {
  const err = h('p', { class: 'err', role: 'alert' });
  const f = h('form', { class: 'login', onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    try { jeton = (await api(installe ? 'connexion' : 'installer', Object.fromEntries(new FormData(f)))).jeton; accueil(); }
    catch (x) { err.textContent = x.message; }
  } }, h('img', { src: '../images/logo.png', alt: 'JKCL' }), h('h1', {}, installe ? 'Espace club' : 'Première utilisation'),
    !installe && h('label', { class: 'field' }, 'Code d\'installation', h('small', {}, 'Il se trouve sur l\'hébergement, dans le fichier prive/code-installation.txt'), h('input', { type: 'text', name: 'code', inputmode: 'numeric', required: true })),
    h('label', { class: 'field' }, installe ? 'Identifiant' : 'Choisissez un identifiant', !installe && h('small', {}, 'Exemple : club'),
      h('input', { type: 'text', name: 'id', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 60, required: true })),
    h('label', { class: 'field' }, installe ? 'Mot de passe' : 'Choisissez un mot de passe', !installe && h('small', {}, '10 caractères minimum'),
      h('input', { type: 'password', name: 'mdp', autocomplete: installe ? 'current-password' : 'new-password', minlength: installe ? null : 10, required: true })),
    err, h('button', { class: 'btn' }, installe ? 'Se connecter' : 'Créer l\'accès'));
  app.replaceChildren(f);
}

api('etat').then(d => { jeton = d.jeton; d.connecte ? accueil() : ecranConnexion(d.installe); })
  .catch(e => app.replaceChildren(h('div', { class: 'login' }, h('h1', {}, 'Espace club'), h('p', { class: 'err' }, e.message))));
