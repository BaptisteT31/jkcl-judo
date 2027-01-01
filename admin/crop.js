// Recadrage local des photos : aperçu, zoom et déplacement, sans bibliothèque externe.
const LARGEUR_APERCU = 800;
const bornier = (v, min, max) => Math.min(max, Math.max(min, v));

function geometrieRecadrage(largeurImage, hauteurImage, largeurVue, hauteurVue, zoom = 1, deplacementX = 0, deplacementY = 0) {
  if (![largeurImage, hauteurImage, largeurVue, hauteurVue].every(v => v > 0)) throw new Error('Dimensions de recadrage invalides.');
  const zoomLimite = bornier(Number(zoom) || 1, 1, 4);
  const echelle = Math.max(largeurVue / largeurImage, hauteurVue / hauteurImage) * zoomLimite;
  const largeurAffichee = largeurImage * echelle;
  const hauteurAffichee = hauteurImage * echelle;
  const maxX = Math.max(0, (largeurAffichee - largeurVue) / 2);
  const maxY = Math.max(0, (hauteurAffichee - hauteurVue) / 2);
  const x = bornier(Number(deplacementX) || 0, -maxX, maxX);
  const y = bornier(Number(deplacementY) || 0, -maxY, maxY);
  return {
    echelle,
    largeurAffichee,
    hauteurAffichee,
    dx: (largeurVue - largeurAffichee) / 2 + x,
    dy: (hauteurVue - hauteurAffichee) / 2 + y,
    deplacementX: x,
    deplacementY: y
  };
}

function dimensionsVueRecadrage(ratio) {
  const r = Number(ratio) > 0 ? Number(ratio) : 1;
  return r >= 1
    ? { width: LARGEUR_APERCU, height: Math.max(1, Math.round(LARGEUR_APERCU / r)) }
    : { width: Math.max(1, Math.round(LARGEUR_APERCU * r)), height: LARGEUR_APERCU };
}

function dimensionsSortieRecadrage(largeur, hauteur, ratio, maximum = 2000) {
  const r = Number(ratio) > 0 ? Number(ratio) : largeur / hauteur;
  const k = Math.min(1, maximum / Math.max(largeur, hauteur));
  let largeurSortie = Math.max(1, Math.round(largeur * k));
  let hauteurSortie = Math.max(1, Math.round(largeurSortie / r));
  if (Math.max(largeurSortie, hauteurSortie) > maximum) {
    const reduction = maximum / Math.max(largeurSortie, hauteurSortie);
    largeurSortie = Math.max(1, Math.round(largeurSortie * reduction));
    hauteurSortie = Math.max(1, Math.round(largeurSortie / r));
  }
  if (largeurSortie > maximum) { largeurSortie = maximum; hauteurSortie = Math.max(1, Math.round(largeurSortie / r)); }
  if (hauteurSortie > maximum) { hauteurSortie = maximum; largeurSortie = Math.max(1, Math.round(hauteurSortie * r)); }
  return { width: largeurSortie, height: hauteurSortie };
}

// Rectangle flottant dans les pixels source ; le ratio de la vue est conservé pour l’export.
function rectangleRecadrage(largeurImage, hauteurImage, largeurVue, hauteurVue, zoom, deplacementX, deplacementY) {
  const g = geometrieRecadrage(largeurImage, hauteurImage, largeurVue, hauteurVue, zoom, deplacementX, deplacementY);
  let largeur = largeurVue / g.echelle, hauteur = hauteurVue / g.echelle;
  const correction = Math.min(1, largeurImage / largeur, hauteurImage / hauteur);
  largeur *= correction; hauteur *= correction;
  const x = bornier(-g.dx / g.echelle, 0, Math.max(0, largeurImage - largeur));
  const y = bornier(-g.dy / g.echelle, 0, Math.max(0, hauteurImage - hauteur));
  return { x, y, width: largeur, height: hauteur, ratio: largeurVue / hauteurVue };
}

async function decoderImageRecadrage(file) {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    try { return await createImageBitmap(file); }
    catch { throw new Error('Cette photo n’est pas lisible. Enregistrez-la en JPG ou PNG puis réessayez.'); }
  }
}

async function fichierRecadrage(source, nom) {
  if (typeof source !== 'string') {
    if (source instanceof File) return source;
    if (source instanceof Blob) return new File([source], nom || 'photo.png', { type: source.type });
    throw new Error('Source de photo invalide.');
  }
  let reponse;
  try { reponse = await fetch(source); }
  catch { throw new Error('Impossible de lire cette image. Si elle est hébergée ailleurs, téléchargez-la puis importez-la.'); }
  if (!reponse.ok) throw new Error('Impossible de lire cette image (' + reponse.status + ').');
  const blob = await reponse.blob();
  if (blob.type && !blob.type.startsWith('image/')) throw new Error('Le fichier sélectionné n’est pas une image.');
  const nomFichier = (nom || source.split('/').pop().split('?')[0] || 'photo.png').replace(/[\\/]/g, '-');
  return new File([blob], nomFichier, { type: blob.type });
}

function elementRecadrage(tag, classe, texte) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte != null) e.textContent = texte;
  return e;
}

// Retourne { file, crop } ou { file, crop: null }, et null si l’utilisateur annule.
async function recadrerImage(source, options = {}) {
  const file = await fichierRecadrage(source, options.nom);
  const bitmap = await decoderImageRecadrage(file);
  const largeurImage = bitmap.width, hauteurImage = bitmap.height;
  const ratioInitial = Number(options.ratio) || 0;
  let ratio = ratioInitial || largeurImage / hauteurImage;
  let { width: largeurVue, height: hauteurVue } = dimensionsVueRecadrage(ratio);
  let zoom = 1, deplacementX = 0, deplacementY = 0, termine = false;

  const dialogue = elementRecadrage('dialog', 'crop-dialog');
  const titre = elementRecadrage('h2', '', 'Recadrer la photo');
  titre.id = 'crop-title';
  dialogue.setAttribute('aria-labelledby', titre.id);
  const aide = elementRecadrage('p', 'crop-help', 'Choisissez le format, zoomez et faites glisser la photo. La zone visible sera conservée ; une copie sera créée sans modifier l’original.');
  const canvas = elementRecadrage('canvas', 'crop-canvas');
  canvas.width = largeurVue; canvas.height = hauteurVue;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Aperçu du recadrage. Faites glisser la photo ou utilisez les flèches du clavier.');

  const controles = elementRecadrage('div', 'crop-controls');
  const labelFormat = elementRecadrage('label', '', 'Format');
  const format = document.createElement('select');
  [['Libre', 0], ['Carré 1:1', 1], ['Portrait 4:5', .8], ['Photo 4:3', 4 / 3], ['Large 16:9', 16 / 9]].forEach(([label, value]) => {
    const option = document.createElement('option'); option.value = String(value); option.textContent = label; format.append(option);
  });
  if (ratioInitial && ![...format.options].some(o => Number(o.value) === ratioInitial)) {
    const option = document.createElement('option'); option.value = String(ratioInitial); option.textContent = 'Personnalisé'; format.append(option);
  }
  format.value = String(ratioInitial);
  labelFormat.append(format);
  const labelZoom = elementRecadrage('label', '', 'Zoom ');
  const zoomValeur = elementRecadrage('span', 'crop-zoom-value', '1.00×');
  const zoomInput = document.createElement('input');
  zoomInput.type = 'range'; zoomInput.min = '1'; zoomInput.max = '4'; zoomInput.step = '.01'; zoomInput.value = '1';
  zoomInput.setAttribute('aria-label', 'Zoom de la photo');
  labelZoom.append(zoomValeur, zoomInput);
  controles.append(labelFormat, labelZoom);

  const actions = elementRecadrage('div', 'crop-actions');
  const reset = elementRecadrage('button', 'btn alt crop-reset', 'Réinitialiser'); reset.type = 'button';
  const annuler = elementRecadrage('button', 'btn alt', 'Annuler'); annuler.type = 'button';
  const sansRecadrage = elementRecadrage('button', 'btn alt', 'Envoyer sans recadrer'); sansRecadrage.type = 'button';
  const confirmer = elementRecadrage('button', 'btn', options.allowOriginal ? 'Recadrer et envoyer' : 'Enregistrer une copie'); confirmer.type = 'button';
  actions.append(reset, annuler);
  if (options.allowOriginal) actions.append(sansRecadrage);
  actions.append(confirmer);
  dialogue.append(titre, aide, canvas, controles, actions);
  document.body.append(dialogue);
  dialogue.showModal();

  return new Promise((resolve, reject) => {
    const contexte = canvas.getContext('2d');
    const finir = resultat => {
      if (termine) return;
      termine = true;
      bitmap.close?.();
      dialogue.close();
      dialogue.remove();
      resolve(resultat);
    };
    const echouer = erreur => {
      if (termine) return;
      termine = true;
      bitmap.close?.();
      dialogue.close();
      dialogue.remove();
      reject(erreur);
    };
    const dessiner = () => {
      try {
        const g = geometrieRecadrage(largeurImage, hauteurImage, largeurVue, hauteurVue, zoom, deplacementX, deplacementY);
        deplacementX = g.deplacementX; deplacementY = g.deplacementY;
        contexte.fillStyle = '#161617'; contexte.fillRect(0, 0, largeurVue, hauteurVue);
        contexte.drawImage(bitmap, g.dx, g.dy, g.largeurAffichee, g.hauteurAffichee);
        zoomValeur.textContent = zoom.toFixed(2) + '×';
      } catch (e) { echouer(e); }
    };
    const changerRatio = () => {
      ratio = Number(format.value) || largeurImage / hauteurImage;
      const dimensions = dimensionsVueRecadrage(ratio);
      largeurVue = dimensions.width; hauteurVue = dimensions.height;
      canvas.width = largeurVue; canvas.height = hauteurVue;
      zoom = 1; deplacementX = 0; deplacementY = 0; zoomInput.value = '1';
      dessiner();
    };
    format.addEventListener('change', changerRatio);
    zoomInput.addEventListener('input', () => { zoom = Number(zoomInput.value); dessiner(); });
    reset.addEventListener('click', () => { zoom = 1; deplacementX = 0; deplacementY = 0; zoomInput.value = '1'; dessiner(); });
    annuler.addEventListener('click', () => finir(null));
    sansRecadrage.addEventListener('click', () => finir({ file, crop: null }));
    confirmer.addEventListener('click', () => {
      try { finir({ file, crop: rectangleRecadrage(largeurImage, hauteurImage, largeurVue, hauteurVue, zoom, deplacementX, deplacementY) }); }
      catch (e) { echouer(e); }
    });
    dialogue.addEventListener('cancel', e => { e.preventDefault(); finir(null); });

    let glisser = null;
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault(); canvas.focus(); canvas.setPointerCapture(e.pointerId);
      glisser = { id: e.pointerId, x: e.clientX, y: e.clientY, deplacementX, deplacementY };
    });
    canvas.addEventListener('pointermove', e => {
      if (!glisser || glisser.id !== e.pointerId) return;
      const rect = canvas.getBoundingClientRect();
      deplacementX = glisser.deplacementX + (e.clientX - glisser.x) * largeurVue / rect.width;
      deplacementY = glisser.deplacementY + (e.clientY - glisser.y) * hauteurVue / rect.height;
      dessiner();
    });
    const finGlisser = () => { glisser = null; };
    canvas.addEventListener('pointerup', finGlisser);
    canvas.addEventListener('pointercancel', finGlisser);
    canvas.addEventListener('keydown', e => {
      const touches = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      if (!touches.includes(e.key)) return;
      e.preventDefault();
      const pas = e.shiftKey ? 50 : 10;
      if (e.key === 'ArrowLeft') deplacementX -= pas;
      if (e.key === 'ArrowRight') deplacementX += pas;
      if (e.key === 'ArrowUp') deplacementY -= pas;
      if (e.key === 'ArrowDown') deplacementY += pas;
      dessiner();
    });
    dessiner();
  });
}
