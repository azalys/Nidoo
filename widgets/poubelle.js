/*
 * Widget "Poubelles" (1×1) : quelle poubelle sortir (jaune ou noire).
 *
 * Réglages (⚙️) : pour chaque poubelle, les jours de ramassage, et si c'est toutes
 * les semaines ou une semaine sur deux.
 *
 * Affichage :
 *   - la veille d'un ramassage : "Ce soir" + la (ou les) poubelle(s) à sortir ;
 *   - le jour du ramassage, jusqu'à 23 h 30 : "Aujourd'hui" + la poubelle ;
 *   - sinon : la prochaine poubelle et le soir où la sortir.
 *
 * Une semaine sur deux : on compte les semaines à la suite depuis une semaine de
 * référence, sans jamais repartir à zéro. (Avant, on regardait si le numéro de semaine
 * du calendrier était pair ou impair : ça cassait les années à 53 semaines, comme 2026,
 * où la semaine 53 et la semaine 1 qui suit sont toutes les deux impaires.)
 * Les valeurs enregistrées restent 'paires' / 'impaires' : jusqu'à fin 2026 elles
 * tombent sur les mêmes semaines qu'avant, donc les réglages existants restent bons.
 */
(function () {
  const POUBELLES = [
    { cle: 'jaune', nom: 'Jaune', couleur: '#ffd23f', bord: '#e0ac00' },
    { cle: 'noire', nom: 'Noire', couleur: '#2b2b33', bord: '#000000' },
  ];
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  // Le jour du ramassage, la poubelle reste affichée jusqu'à cette heure-là.
  const FIN_DU_JOUR = { heure: 23, minute: 30 };

  // Lundi de référence : semaine 1 de 2026 (impaire au calendrier).
  const LUNDI_REFERENCE = Date.UTC(2025, 11, 29);
  const UNE_SEMAINE = 7 * 86400000;

  // Nombre de semaines écoulées depuis le lundi de référence (en jours "calendrier",
  // pour ne pas être gêné par le changement d'heure).
  function indexSemaine(date) {
    const jour = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const lundi = jour - ((date.getDay() + 6) % 7) * 86400000;
    return Math.round((lundi - LUNDI_REFERENCE) / UNE_SEMAINE);
  }

  // 'paires' / 'impaires' : une semaine sur deux, en alternance continue.
  // Index pair = semaine "impaire" (comme la semaine 1 de 2026), index impair = "paire".
  function semaineDe(date) {
    return indexSemaine(date) % 2 === 0 ? 'impaires' : 'paires';
  }

  // Les choix de fréquence, recalculés à chaque ouverture des réglages pour dire
  // laquelle des deux alternances tombe cette semaine.
  function frequences() {
    const cetteSemaine = semaineDe(new Date());
    return [
      { valeur: 'toutes', libelle: 'Toutes les semaines' },
      { valeur: cetteSemaine, libelle: 'Une semaine sur deux, dont cette semaine' },
      { valeur: cetteSemaine === 'paires' ? 'impaires' : 'paires', libelle: 'Une semaine sur deux, dont la semaine prochaine' },
    ];
  }

  // Cette poubelle est-elle ramassée ce jour-là ?
  function ramassee(donnees, poubelle, date) {
    const jours = donnees[poubelle.cle + '_jours'] || [];
    const jourIso = date.getDay() || 7; // 1 = lundi … 7 = dimanche
    if (!jours.includes(jourIso)) return false;
    const frequence = donnees[poubelle.cle + '_frequence'] || 'toutes';
    return frequence === 'toutes' || frequence === semaineDe(date);
  }

  function dansNJours(n) {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  // Après 23 h 30, le ramassage du jour est passé.
  function journeeFinie() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes() >= FIN_DU_JOUR.heure * 60 + FIN_DU_JOUR.minute;
  }

  function bac(poubelle) {
    return `<div class="poubelle-bac" style="--bac:${poubelle.couleur};--bac-bord:${poubelle.bord}"><span>🗑️</span></div>`;
  }

  const reglages = [];
  POUBELLES.forEach((p) => {
    reglages.push({ cle: p.cle + '_jours', libelle: `Poubelle ${p.nom.toLowerCase()} : jours de ramassage`, type: 'jours' });
    reglages.push({
      cle: p.cle + '_frequence',
      libelle: `Poubelle ${p.nom.toLowerCase()} : fréquence`,
      type: 'choix',
      // Lu à chaque ouverture des réglages : "cette semaine" reste juste même si
      // Nidoo reste ouvert plusieurs jours.
      get options() {
        return frequences();
      },
    });
  });

  Nidoo.declarerWidget({
    type: 'poubelle',
    nom: 'Poubelles',
    icone: '🗑️',
    tailles: ['petit'],
    tailleParDefaut: 'petit',
    donneesParDefaut: { jaune_jours: [], jaune_frequence: 'toutes', noire_jours: [], noire_frequence: 'toutes' },
    reglages,

    afficher(zone, widget) {
      let etatAffiche = null;

      // Ce qui change l'affichage : le jour, et le passage de 23 h 30.
      function etat() {
        return new Date().toDateString() + (journeeFinie() ? ' fin' : '');
      }

      function dessiner() {
        etatAffiche = etat();
        const d = widget.donnees;

        // Rien de réglé ?
        if (!POUBELLES.some((p) => (d[p.cle + '_jours'] || []).length)) {
          zone.innerHTML = '<div class="poubelle"><div class="poubelle-titre">🗑️ Poubelles</div><div class="poubelle-quand">Réglez les jours avec ⚙️</div></div>';
          return;
        }

        // Ramassage demain : on la sort ce soir (prioritaire : il y a quelque chose à faire).
        const demain = POUBELLES.filter((p) => ramassee(d, p, dansNJours(1)));
        if (demain.length) {
          zone.innerHTML = `
            <div class="poubelle ce-soir">
              <div class="poubelle-titre">Ce soir 🌙</div>
              <div class="poubelle-bacs">${demain.map(bac).join('')}</div>
              <div class="poubelle-quand">Sortir ${demain.map((p) => 'la ' + p.nom.toLowerCase()).join(' et ')}</div>
            </div>`;
          return;
        }

        // Ramassage aujourd'hui : elle reste affichée jusqu'à 23 h 30.
        const aujourdhui = journeeFinie() ? [] : POUBELLES.filter((p) => ramassee(d, p, dansNJours(0)));
        if (aujourdhui.length) {
          zone.innerHTML = `
            <div class="poubelle">
              <div class="poubelle-titre">Aujourd'hui</div>
              <div class="poubelle-bacs">${aujourdhui.map(bac).join('')}</div>
              <div class="poubelle-quand">${aujourdhui.map((p) => p.nom).join(' + ')} · ramassage</div>
            </div>`;
          return;
        }

        // Sinon : la prochaine (dans les 3 semaines qui viennent).
        for (let n = 2; n <= 21; n++) {
          const jour = dansNJours(n);
          const lesquelles = POUBELLES.filter((p) => ramassee(d, p, jour));
          if (lesquelles.length) {
            // On la sort la veille au soir.
            const veille = dansNJours(n - 1);
            const quand = n - 1 === 1 ? 'demain soir' : JOURS[veille.getDay()] + ' soir';
            zone.innerHTML = `
              <div class="poubelle">
                <div class="poubelle-titre">Prochaine</div>
                <div class="poubelle-bacs">${lesquelles.map(bac).join('')}</div>
                <div class="poubelle-quand">${lesquelles.map((p) => p.nom).join(' + ')} · ${quand}</div>
              </div>`;
            return;
          }
        }
        zone.innerHTML = '<div class="poubelle"><div class="poubelle-titre">🗑️ Poubelles</div><div class="poubelle-quand">Rien dans les 3 semaines</div></div>';
      }

      dessiner();
      // Chaque minute : si on a changé de jour ou passé 23 h 30, on redessine.
      const minuteur = setInterval(() => etat() !== etatAffiche && dessiner(), 60 * 1000);
      return () => clearInterval(minuteur);
    },
  });
})();
