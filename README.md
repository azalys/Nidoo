# Nidoo
Aide familiale

Une grille de widgets, comme l'écran d'accueil d'un iPad.
Code simple en HTML, CSS, JavaScript (et un peu de PHP), sans rien à installer.

## Lancer Nidoo

Dans le dossier du projet, lancer

```
php -S localhost:8000
```

puis ouvrir http://localhost:8000

(Un double-clic sur `index.html` marche aussi, mais sans PHP les agendas ne peuvent pas se charger.)

## Mettre en ligne

Depuis un ordinateur qui a accès SSH au serveur :

```
./deploy.sh --test    # montre ce qui serait envoyé, sans rien changer
./deploy.sh           # récupère la dernière version (git pull) puis l'envoie
./deploy.sh --sans-pull   # envoie les fichiers tels qu'ils sont, sans git pull
```

Réglages personnels : copier `deploy.local.exemple` en `deploy.local` et le remplir
(adresse du serveur, et mot de passe si on n'utilise pas de clé SSH).
`deploy.local` n'est jamais commité.
Le serveur doit avoir PHP 8 ou plus.
Attention : les fichiers retirés du projet sont aussi supprimés sur le serveur.
Le script ajoute un numéro de version aux fichiers CSS et JS (dans la copie envoyée),
pour que les navigateurs et la webapp chargent bien la nouvelle version, puis vérifie
que le serveur l'a reçue (fichier `version.txt`).

## Les widgets

| Widget | Tailles | Source des données |
|---|---|---|
| 🌤️ Météo | petit : aujourd'hui · moyen : aujourd'hui + demain ; toucher un jour = graphique de 7 h à 21 h (température, risque de pluie, temps heure par heure) | [Open-Meteo](https://open-meteo.com), gratuit, sans clé |
| ⚡ Tempo EDF | petit : couleur du moment · moyen : aujourd'hui + demain ; toucher une couleur : ses conseils (bleu = 2026, blanc = 1830, rouge = an 820) | [api-couleur-tempo.fr](https://www.api-couleur-tempo.fr), gratuit, sans clé |
| 🌡️ Chauffage | 1×1, 1×2 | on choisit la source en l'ajoutant : **Conseils** (sans appareil : 19 °C le jour, 17 °C la nuit, hors-gel en vacances, ajusté selon Tempo et le froid annoncé), **Netatmo** (aussi Legrand, Muller Intuitiv : température, consigne, − / +), **Home Assistant** (tout thermostat `climate.…`), Daikin bientôt ; voir « Chauffage » plus bas |
| 📝 Liste | 1×2, 2×2, 3×2, 4×2 | titre et emoji réglables (🛒 Courses, 📝 À faire, 🧳 Valise…), remplace l'ancien widget Courses ; cocher retire l'élément ; toucher le texte pour dire qui et pour quand (date en rouge si dépassée) ; la poignée à droite pour réorganiser (glisser vers le haut ou le bas) |
| ✅ Routine | grand | matin avant midi, soir après midi ; étapes réglables avec ⚙️ ; un emoji par étape (deviné, ou mis en début de ligne) |
| 📅 Agenda | 1×2 (compact), 2×2, 3×2, 4×2 | adresse iCal de l'agenda, lue par `api.php` ; exemples tant qu'elle n'est pas réglée |
| 🎒 Emploi du temps | 1×2, 2×2 | les cours d'aujourd'hui avant midi, de demain à partir de midi (un jour sans cours : le prochain jour qui en a) ; cours de chaque jour réglables avec ⚙️, un par ligne, l'heure au début si on veut (« 8h30 Maths ») ; emoji deviné par matière ; semaines A et B : une date d'une semaine A dans ⚙️, puis « A: » ou « B: » devant les cours d'une seule semaine (« A: 14h Piscine ») |
| ⭐ Récompenses | 1×2, 2×2, 3×2 | le tableau à gommettes : + donne une étoile à un enfant, − en retire une ; à l'objectif (⚙️, 10 par défaut), il gagne sa récompense (« Léa : 🍦 Sortie glace ») ; « Donné ✓ » remet à zéro |
| 🍽️ Menu de la semaine | 1×2, 2×2, 3×2, 4×2 | toute la semaine (on fait défiler, aujourd'hui en évidence), composée par Nidoo parmi 150 recettes simples prêtes en 15 minutes (`widgets/menu-recettes.js`), équilibrée (poisson 2 fois par semaine, viande rouge limitée, œufs, légumineuses…) ; toucher un repas = la recette ; ↻ = une autre recette au hasard ; aliments interdits et repas concernés dans ⚙️ |
| 🎂 Anniversaires | 1×2, 2×2, 3×2, 4×2 | les prochains anniversaires et l'âge : dates réglées dans ⚙️ (« Mamie : 22/03/1951 ») et, dans les agendas des widgets Agenda, les événements annuels « Anniversaire de… » / « Anniv… » / 🎂 (l'année dans le titre donne l'âge) |
| ⏰ Minuteur | 1×1, 1×2, 2×2 | minuteur de cuisine : + / − pour les minutes et les secondes, ▶/⏸, ↺ ; sonne à la fin ; empêche la mise en veille tant qu'il tourne (page en https uniquement) |
| 🧹 Corvées | petit | qui s'en occupe aujourd'hui (et demain) ; rotation jours pairs/impairs, chaque jour ou chaque semaine (⚙️) |
| ⏳ Compte à rebours | 1×1 | « Vacances dans 12 jours » ; date, emoji, une fois ou chaque année, jours ou dodos (⚙️) |
| 🗑️ Poubelles | 1×1 | « Ce soir : sortir la jaune » ; affichée jusqu'au jour du ramassage (23 h 30) ; jours de ramassage et une semaine sur deux pour chaque poubelle (⚙️) |
| 😊 Humeurs | 1×1 (jusqu'à 4 personnes), 1×2 | l'humeur du jour de chacun (enfants ou parents, 6 maximum, prénoms dans ⚙️) ; mêmes données dans tous les widgets Humeurs, côté enfant comme côté parents, de 0 (😭 😡) à 5 (😄) ; chaque jour à minuit, retour à « Choisis ton humeur » ; « Voir mes humeurs du mois » : la courbe jour par jour et la moyenne |
| 🆘 Urgences | 1×1 | 15, 18, 17, 112 en gros ; le toucher affiche aussi les parents et l'adresse (⚙️) |
| 🌼 Pollen et air | 1×1 | qualité de l'air et pollen aujourd'hui/demain (Open-Meteo, gratuit, sans clé) |
| ⛽ Carburants | 1×1 | la station la moins chère autour de votre adresse (données de l'État, gratuit, sans clé) |
| 📋 Échéances | 1×2, 2×2, 3×2, 4×2 | contrôle technique, assurance… : alerte avant la date, « C'est fait » fait avancer les échéances qui reviennent |
| 🚗 Trafic | 1×1, 1×2 | temps de trajet avec le trafic, retard dû aux bouchons, heure d'arrivée ; la carte colorée en touchant le widget ; ↻ pour actualiser (TomTom : clé gratuite à régler dans ⚙️) |
| 🏦 Solde bancaire | 1×1, 1×2 | **premium, côté parents seulement** : nom du compte, solde masqué (toucher le widget l'affiche 30 s), « au 12/11/26 à 12:06 » ; choisir le compte ou relier une banque : Modifier → ⚙️ ([Enable Banking](https://enablebanking.com), gratuit pour ses propres comptes, voir plus bas) |
| 🕒 Horloge, 📝 Note | petit, moyen, grand | — |

### Brancher un agenda Google

1. Sur un ordinateur, ouvrir Google Agenda → ⚙️ Paramètres.
2. À gauche, cliquer sur l'agenda voulu → « Intégrer l'agenda ».
3. Copier l'« Adresse secrète au format iCal ».
4. Dans Nidoo : Modifier → ⚙️ sur le widget Agenda → coller l'adresse.

Cette adresse donne accès à l'agenda : ne pas la partager.
Les sites d'agendas acceptés sont listés en haut de `api.php`.

## Utilisation

- **Modifier** (ou appui long sur la grille) : les widgets tremblent.
  - glisser un widget sur n'importe quelle case (les cases libres sont en pointillés) ;
    sur un widget de même taille, les deux échangent leur place ;
  - **×** pour le supprimer ;
  - **🎨** pour changer sa couleur ;
  - **⚙️** pour ses réglages : taille (1×1, 1×2, 2×2, 3×2 ou 4×2 selon le widget), ville,
    étapes de la routine, adresse de l'agenda… ;
  - **+ Ajouter** pour ajouter un widget.
- **Terminé** pour revenir à l'affichage normal.

Les données sont enregistrées dans le navigateur (`localStorage`) :
elles restent sur cet appareil uniquement.

## Page de présentation

`landing/index.html` (en ligne sur https://nidoo.latanieregeek.com/landing/) : la page à partager
(réseaux sociaux, moteurs de recherche, assistants IA). HTML et CSS (seul script : Google Tag Manager, aussi présent dans l'application).
Les captures de `landing/images/` montrent une famille fictive (aucune donnée réelle).
`doc/index.html` (https://nidoo.latanieregeek.com/doc/) : la documentation de chaque widget et de ses réglages ;
`help/index.html` (https://nidoo.latanieregeek.com/help/) : les questions fréquentes et le contact.
À mettre à jour quand un widget change.
À la racine : `robots.txt`, `sitemap.xml` et `llms.txt` (résumé de Nidoo pour les assistants IA).

## Organisation des fichiers

```
index.html         la page (liste des fichiers JS à charger)
css/style.css      tous les styles (couleurs et tailles réglables en haut)
js/stockage.js     lecture / enregistrement dans le localStorage
js/widgets.js      le catalogue des widgets, les tailles et les couleurs
js/appareil.js     réglages propres à cet appareil (mode nuit, partage)
js/nuit.js         le mode nuit
js/synchro.js      le partage entre appareils (code, synchronisation)
js/style.js        l'interrupteur enfant / adulte
js/version.js      version affichée dans ⚙️ Appareil, rechargement automatique après un déploiement
js/placement.js    calcul de la position des widgets (sans chevauchement)
js/defilement.js   barre de défilement des listes (toujours visible, iPad compris)
js/app.js          la grille, le mode Modifier, le glisser-déposer, les réglages
widgets/           un fichier par widget
api.php            l'API côté serveur (agendas iCal, partage, widgets premium, banque, chauffage)
banque.php         page de retour après la connexion à la banque
chauffage.php      page de retour après la connexion à Netatmo (widget Chauffage)
```

## Créer un nouveau widget

1. Copier `widgets/note.js` en `widgets/mon-widget.js`.
2. Changer `type`, `nom`, `icone`, et le contenu de `afficher()`.
3. Ajouter dans `index.html`, avec les autres widgets :
   ```html
   <script src="widgets/mon-widget.js"></script>
   ```
4. (Facultatif) Ajouter ses styles à la fin de `css/style.css`.

Le widget apparaît alors dans la fenêtre « + Ajouter ».
Pour lui donner des réglages (bouton ⚙️), voir `reglages` dans `js/widgets.js`
et l'exemple de `widgets/routine.js`.

## Widgets premium (🔒)

Certains widgets (🏦 Solde bancaire) ne marchent que pour notre famille. Ils sont cachés
dans « + Ajouter » derrière **🔒 Widgets premium**, qui demande un mot de passe.
Le mot de passe n'est **pas** dans le code (le dépôt est public) : il est dans un fichier
du serveur, et c'est `api.php` qui le vérifie (10 essais ratés au plus par 10 minutes).
Une fois débloqués, ils le sont pour toute la famille (appareils reliés compris).

Sur le serveur, à côté du dossier du site :

```
nidoo-donnees/
  premium.txt                 le mot de passe (une ligne)
  enablebanking/
    d5076923-….pem            la clé privée de l'application Enable Banking,
                              nommée avec l'identifiant de l'application
```

Pour les déposer, depuis le Mac, dans le dossier du projet (mêmes réglages que `deploy.sh`,
fichier `deploy.local`) :

```
./premium.sh --cle ~/Downloads/le-fichier-telecharge.pem   # la clé Enable Banking
./premium.sh --mot-de-passe                                 # le mot de passe (tapé au clavier, caché)
```

Ces fichiers ne vont jamais dans git (`.gitignore`) ni dans le site (`deploy.sh` les ignore).

### Solde bancaire (Enable Banking)

- Application créée sur enablebanking.com, « Redirect URL » :
  `https://ADRESSE-DU-SITE/banque.php`. En mode gratuit (« Restricted »), seuls
  les comptes reliés dans le panneau Enable Banking (« Link accounts ») sont accessibles.
- Dans Nidoo : Modifier → ⚙️ du widget → **Choisir le compte** → **Se connecter** (site de la banque) → choisir le compte.
  L'autorisation dure quelques mois (selon la banque) ; le widget prévient 14 jours avant.
- Le serveur relit la banque au plus toutes les 6 heures (les banques limitent les
  lectures automatiques à 4 par jour) ; toucher 👁 demande une lecture plus fraîche.
- Pour une autre famille avec sa propre application : déposer sa clé dans le même dossier ;
  il faudra alors adapter `applicationBanque()` dans `api.php` (choix de la clé par famille).

## Mode enfant / mode adulte

L'interrupteur **Adulte** en haut à droite passe de la version colorée (pour les enfants)
à une version sobre : fond blanc, cartes à fin filet, typographie élégante
(Cormorant Garamond pour les titres et les chiffres, Manrope pour le texte).
Le choix du mode est propre à chaque appareil.

Chaque mode a **sa propre grille** de widgets : basculer l'interrupteur change de grille
(l'autre reste intacte). La première fois, la grille adulte est vide ; le bouton
**Copier la grille enfant** en fait une copie (les listes copiées deviennent des listes
séparées). Les deux grilles sont partagées entre appareils reliés.
Les styles du mode adulte sont regroupés à la fin de `css/style.css`.

## Listes partagées entre le côté enfant et le côté parents

En ajoutant une **Liste** ou des **Échéances**, on choisit « vierge » ou un widget qui
existe déjà (côté enfant ou parents). Dans ce cas, c'est le même contenu des deux côtés :
ce qu'on ajoute, coche ou renomme d'un côté apparaît de l'autre (et sur les appareils reliés).
« Copier la grille » garde aussi les mêmes listes.

## Partager entre appareils (⚙️ Appareil, en mode Modifier)

1. Sur l'appareil qui a la bonne grille : **Afficher un code** (ex. `4T2B`, valable 10 minutes).
2. Sur l'autre appareil : taper ce code puis **Relier**. Pour chaque grille (enfant, adulte) :
   si un seul des deux appareils a des widgets, c'est celle-là qui est gardée ; si les deux
   en ont, Nidoo demande laquelle garder (elle remplace l'autre sur tous les appareils).
3. Ensuite, les appareils restent synchronisés : une modification apparaît sur les autres
   en une vingtaine de secondes (5 minutes en mode nuit).

- Il faut que Nidoo soit servi par PHP (`api.php`) : les données partagées sont gardées
  dans des fichiers JSON sur le serveur, dans `../nidoo-donnees/` (à côté du site, hors
  d'internet) ou, à défaut, dans `donnees/` protégé par un `.htaccess`.
  `deploy.sh` ne touche jamais à ces dossiers.
- Si deux appareils modifient le même widget en même temps, la modification la plus
  récente gagne ; pour les Listes, les ajouts des deux côtés sont gardés.
- Le mode nuit reste propre à chaque appareil. **Délier cet appareil** arrête la synchro
  (il garde sa grille).
- Les adresses iCal des agendas font partie de la grille : elles sont donc aussi
  enregistrées sur le serveur.

## Mode nuit (⚙️ Appareil, en mode Modifier)

Aux heures choisies (par appareil), l'écran devient noir avec juste l'heure en gris
très sombre ; tous les widgets sont mis en pause (plus de requêtes internet ni
d'animations). Toucher l'écran rallume la grille 2 minutes. Pas de mode nuit tant
qu'un minuteur tourne.

**Pour vraiment économiser la batterie**, il faut baisser la luminosité, ce qu'une page
web ne peut pas faire. Sur iPad, avec l'application **Raccourcis** → *Automatisation* →
*Heure de la journée* (ex. 21 h 30) → action *Régler la luminosité* à 0 %, et une
deuxième automatisation le matin pour la remettre.

## Taille de l'écran

La grille a une taille fixe et remplit tout l'écran :
8 colonnes × 4 lignes à l'horizontale, 4 × 8 à la verticale
(réglables en haut de `css/style.css`). Sur un téléphone : 2 colonnes, on fait défiler.
La disposition est **propre à chaque appareil** (et à chaque sens : horizontal, vertical,
téléphone) : déplacer un widget sur le téléphone ne change rien sur la tablette. Seul le
contenu des widgets est partagé entre appareils reliés. Un widget ajouté depuis un autre
appareil va à la première place libre.
Sur un téléphone, les widgets ne se déplacent pas : ils s'affichent simplement dans l'ordre.

## Chauffage (Netatmo, Home Assistant)

- **Netatmo** : chaque famille crée sa propre application sur [dev.netatmo.com](https://dev.netatmo.com/apps/)
  (gratuit), avec comme Redirect URI `https://ADRESSE-DU-SITE/chauffage.php`. Le client ID et le
  client secret sont saisis dans le widget (⚙️ → Se connecter à Netatmo) et gardés sur le serveur
  dans `nidoo-donnees/chauffage-….json`, avec les jetons d'accès (renouvelés automatiquement).
  API utilisée : `homesdata`, `homestatus`, `setroomthermpoint` (portée `read_thermostat write_thermostat`).
- **Home Assistant** : `api.php?action=chauffage_ha` relaie la demande vers Home Assistant
  (`/api/states/climate.…` et `/api/services/climate/set_temperature`). Adresses https publiques
  seulement : les adresses privées ou locales sont refusées.
- Ces deux intégrations ont été écrites d'après les documentations officielles et testées
  avec de fausses réponses, pas encore avec de vrais appareils.
