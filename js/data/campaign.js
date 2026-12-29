/**
 * campaign.js — Les 48 missions de la campagne, dans l'ordre imposé :
 * acte I (31 missions, programme du médian), acte II (17 missions, le final).
 *
 * Une mission = un exercice précis d'un module, une jauge de réussite lue
 * dans l'état sauvegardé (`score(state)` → 0..1), un indice de VEGA en cas
 * d'échec, et la scène de transition (story.js) jouée quand elle est réussie.
 * L'ordre suit celui des TP et TD (TP 1-2, TD 1 à TD 4), puis l'UML (classes
 * et séquences), puis les huit patrons des annales et un médian complet. L'acte II
 * suit les cours 7 à 11, puis finit par deux finals complets.
 * Choix : le score lu est toujours le MEILLEUR score déjà enregistré par le
 * module ; la campagne n'a donc besoin d'aucun branchement dans les modules.
 * Invariants :
 *   - seuil de réussite `need` : 0,7 par défaut (choix de l'utilisateur) ;
 *   - `scene` désigne une scène existante de story.js, propre à la mission ;
 *   - un module n'est accessible qu'à partir de sa première mission ;
 *   - une mission peut être ajoutée n'importe où : celles qui précèdent une mission déjà
 *     faite sont validées au démarrage (combler, core/campaign.js), personne ne recule ;
 *   - `conseil: true` : examen blanc conseillé, que l'élève peut remettre à plus tard ;
 *   - `act: 2` sur les missions du final ; `intro` : scène jouée avant la première.
 * Exemple : O.data.campaign[0].score(O.store.state) → meilleur score au test du chapitre 01.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  O.data = O.data || {};

  const quiz = (ch) => (s) => (s.codex[ch] || {}).quiz || 0;
  const dossier = (id) => (s) => s.verdict.dossiers[id] || 0;
  const write = (id) => (s) => (s.forge[id] || {}).write || 0;
  /** Part des questions d'une série réussies au moins une fois. */
  const drill = (bucket, key, list) => (s) => {
    const items = list();
    const got = ((s[bucket] || {})[key]) || {};
    return items.length ? items.filter((x) => got[x.id] >= 1).length / items.length : 0;
  };
  /** Mission de test d'un chapitre des Archives. */
  const chapter = (id, ch, num, title, scene, about, hint) => ({
    id, module: 'codex', title, route: '#codex--' + ch, scene, score: quiz(ch), hint,
    goal: 'Obtenir 70 % au test de mémoire du chapitre ' + num + ' (' + about + ').',
  });
  /** Mission d'action au Réacteur : n créatures vaincues d'affilée à l'entraînement. */
  const vagues = (id, n, mot, title, scene, about, hint) => ({
    id, module: 'reacteur', title, route: '#reacteur--t-mix', scene, need: 1, discret: true, hint,
    score: (s) => Math.min(1, (s.verdict.vagues || 0) / n),
    goal: 'Vaincre ' + mot + ' créatures de Rouille d\'affilée à l\'entraînement ' + about + '.',
  });
  /** Mission de rédaction libre à la Forge. */
  const forge = (id, ex, title, scene, about, hint) => ({
    id, module: 'forge', title, route: '#forge--' + ex, scene, score: write(ex), hint,
    goal: 'Obtenir 70 % au scanner en rédigeant ' + about + ' (onglet Rédaction).',
  });

  O.data.campaign = [
    // ---- TP 1 et TP 2 : le langage et son environnement
    chapter('c-jvm', 'jvm', '01', 'Restaurer le chapitre 01 : JDK, packages, bases', 'tr-jvm', 'JDK, packages et visibilité du TP 2, tableaux du TP 1',
      'javac compile en bytecode, java lance la JVM, javadoc documente. Sans modificateur, une classe ou un attribut n\'est visible que dans son package. m.length compte les lignes, m[0].length les colonnes.'),
    forge('f-matrice', 'matrice', 'Recalculer les matrices de navigation', 'tr-matrice', 'le produit matriciel du TP 1',
      'Vérifie tab1[0].length == tab2.length, alloue new int[tab1.length][tab2[0].length], puis trois boucles : ligne, colonne, et k qui accumule tab1[ligne][k] * tab2[k][colonne].'),
    // ---- TD 1 : classes, objets, références
    chapter('c-objets', 'objets', '03', 'Restaurer le chapitre 03 : objets et références', 'tr-objets', 'références, ==, equals, this ; TD 1',
      'a = b copie la référence, pas l\'objet. == compare les références ; equals(Object o) compare le contenu, à condition de la redéfinir avec un paramètre Object.'),
    forge('f-equals', 'equals', 'Reconnaître les modules identiques', 'tr-equals', 'toString et equals (TD 1)',
      'equals prend un Object : teste instanceof, transtype, puis compare toutes les valeurs. toString renvoie une String, elle n\'affiche rien.'),
    chapter('c-static', 'static', '04', 'Restaurer le chapitre 04 : static et final', 'tr-static', 'membres de classe, constantes, final',
      'static : un seul exemplaire pour toute la classe, pas de this dans une méthode static. final : classe non dérivable, méthode non redéfinissable, variable non modifiable.'),
    forge('f-static', 'static-compteur', 'Compter les modules de la station', 'tr-compteur', 'le compteur d\'animaux (membre statique)',
      'Le compteur est private static int, incrémenté dans le constructeur ; le getter est public static, appelé par Animal.getNombreAnimaux().'),
    {
      id: 'mem-10', module: 'memoire', title: 'Restaurer dix souvenirs', route: '#memoire', scene: 'tr-memoire', need: 1,
      goal: 'Valider 10 cartes de cours (réponse jugée juste à 75 % ou plus face au corrigé).',
      score: (s) => Math.min(1, Object.values(s.flash).filter((c) => (c.box || 0) >= 1).length / 10),
      hint: null,
    },
    // ---- TD 2 : héritage, polymorphisme, abstraction
    chapter('c-heritage', 'heritage', '06', 'Restaurer le chapitre 06 : héritage', 'tr-heritage', 'héritage, redéfinition, surcharge',
      'Redéfinition : même signature dans la fille, choisie à l\'exécution. Surcharge : paramètres différents, choisie à la compilation. Relis ce passage du chapitre, puis retente le test.'),
    chapter('c-poly', 'polymorphisme', '07', 'Restaurer le chapitre 07 : polymorphisme', 'tr-poly', 'types, transtypage, liaison dynamique',
      'Le compilateur ne regarde que le type déclaré ; à l\'exécution, c\'est la méthode du type réel qui est appelée. Un cast compile si les deux types sont parents.'),
    vagues('r-vagues', 2, 'deux', 'S\'échauffer au Réacteur', 'tr-vagues', '(neuf verdicts justes environ, trois erreurs permises)',
      'Regarde d\'abord le type déclaré : est-ce que ça compile ? Puis le type réel : est-ce que ça s\'exécute ? Un cast vers une classe sans lien de parenté ne compile pas.'),
    {
      id: 'r-A23', module: 'reacteur', title: 'Purger le dossier A23', route: '#reacteur--d-A23', scene: 'tr-a23',
      goal: 'Obtenir 70 % des cas justes sur le dossier A23 (compile ? s\'exécute ? affiche ?).',
      score: dossier('A23'),
      hint: 'Écris en marge le type statique et le type dynamique de chaque variable. Un cast vers un type sans lien ne compile pas ; vers le mauvais sous-type, il compile puis lève une ClassCastException.',
    },
    chapter('c-abstrait', 'abstrait', '08', 'Restaurer le chapitre 08 : abstrait', 'tr-abstrait', 'classes abstraites et interfaces',
      'Une classe abstraite peut avoir attributs et constructeur mais ne s\'instancie pas ; une interface est un contrat. Une classe concrète doit implémenter toutes les méthodes abstraites héritées.'),
    {
      id: 'r-hangar', module: 'reacteur', title: 'Sécuriser le hangar', route: '#reacteur--d-HANGAR', scene: 'tr-hangar',
      goal: 'Obtenir 70 % des cas justes sur le dossier HANGAR (Vehicule, Voiture, Train du TD 2 : abstract, final, interfaces).',
      score: dossier('HANGAR'),
      hint: 'new sur une classe abstraite : erreur de compilation. Une classe final ne peut pas avoir de fille. Une méthode absente du type déclaré ne s\'appelle pas, même si l\'objet réel l\'a.',
    },
    chapter('c-imbriquees', 'imbriquees', '09', 'Restaurer le chapitre 09 : classes internes et anonymes', 'tr-imbriquees', 'voiture anonyme du TD 2, Rotation du TD 3',
      'Classe anonyme : new Voiture() { ... } crée en une expression une sous-classe sans nom. Classe interne : liée à un objet externe, créée par c.new Rotation(...), elle voit tous ses membres.'),
    // ---- TD 3 : interfaces, énumérations, figures
    chapter('c-enum', 'enum', '05', 'Restaurer le chapitre 05 : énumérations', 'tr-enum', 'Properties du TD 3, Couleur et Valeur du TD 4',
      'Constantes en majuscules, constructeur privé, ordinal() commence à 0, values() renvoie toutes les constantes dans l\'ordre de déclaration.'),
    forge('f-point-col', 'point-col', 'Redessiner la cartographie', 'tr-point-col', 'PointCol, Figure et Cercle (TD 3)',
      'PointCol extends PointCartesien et appelle super(x, y) en première ligne. Figure a un attribut protected et une méthode concrète : c\'est une classe abstraite, avec afficher() abstraite.'),
    // ---- TD 4 : collections
    chapter('c-collections', 'collections', '10', 'Restaurer le chapitre 10 : collections', 'tr-collections', 'List, Set, Map, Queue, itérateurs ; TD 4',
      'Set : pas de doublon. List : ordonnée, indexée. Map : clé → valeur, un second put sur la même clé remplace. Iterator : hasNext() puis next().'),
    forge('f-collections', 'collections', 'Rendre ses cartes au joueur', 'tr-bataille', 'la main du joueur (jeu de bataille du TD 4)',
      'Queue<Carte> main = new LinkedList<Carte>() : on ne fait pas new sur une interface. add ajoute en fin, poll retire la tête ; parcours avec iterator(), hasNext(), next().'),
    // ---- UML : classes puis séquences
    {
      id: 'p-notation', module: 'plans', title: 'Apprendre à lire les plans', route: '#plans--apprendre', scene: 'tr-notation',
      goal: 'Réussir 70 % des questions de l\'entraînement « Reconnais la flèche » (onglet Entraînement).',
      score: drill('uml', 'notation', () => (O.data.umlLessons || { drill: [] }).drill),
      discret: true,   // score relevé à chaque réponse : l'indice donnerait les suivantes
      hint: 'Triangle vide : héritage. Pointillés + triangle : réalisation. Losange plein : composition. Losange vide : agrégation. Relis le Dictionnaire visuel, puis refais l\'entraînement.',
    },
    {
      id: 'p-fnac', module: 'plans', title: 'Redessiner la boutique Fnac', route: '#plans--p-fnac', scene: 'tr-fnac',
      goal: 'Faire le plan Fnac (A25) sur papier, puis cocher au moins 70 % du barème.',
      score: (s) => s.uml.plans['p-fnac'] || 0,
      hint: 'Souligne chaque nom (classe ou attribut) et chaque verbe (association) de l\'énoncé, puis mets une multiplicité à chaque bout de chaque association.',
    },
    {
      id: 'p-sequence', module: 'plans', title: 'Lire la procédure de saut', route: '#plans--sequence', scene: 'tr-sequence',
      goal: 'Lire la leçon de l\'onglet « Diagramme de séquence », puis réussir 70 % de son Entraînement.',
      score: drill('uml', 'seq', () => (O.data.seqLessons || { drill: [] }).drill),
      discret: true,
      hint: 'loop : boucle. alt : if / else, une garde par zone. opt : if sans else. Un message d\'un objet vers lui-même, c\'est this.methode(). créer() correspond au constructeur.',
    },
    // ---- Patrons de conception
    forge('f-singleton', 'singleton', 'Forger le Singleton', 'tr-singleton', 'le Singleton',
      'Trois éléments : un attribut privé et statique, un constructeur privé, une méthode publique et statique getInstance() qui ne crée l\'instance que si elle est null.'),
    forge('f-template', 'template', 'Forger le Template Method', 'tr-template', 'le Template Method',
      'La méthode squelette est public final et appelle les étapes ; les étapes sont protected abstract, et chaque sous-classe les redéfinit.'),
    forge('f-fabrique', 'fabrique', 'Forger la Fabrique', 'tr-fabrique', 'la Fabrique unique de véhicules (A24)',
      'createVehicule(String typeV) teste le paramètre avec equals, renvoie new Velo() ou new Voiture() sous le type Vehicule. La fabrique est aussi un Singleton.'),
    forge('f-adaptateur', 'adaptateur', 'Forger l\'Adaptateur', 'tr-adaptateur', 'l\'Adaptateur de Monitoring (A24)',
      'L\'Adaptatrice implémente InterfaceObjectif et contient un objet Monitoring ; chacune de ses méthodes traduit l\'appel en appels aux méthodes de Monitoring.'),
    forge('f-decorateur', 'decorateur', 'Forger le Décorateur', 'tr-decorateur', 'le Décorateur des options de voiture (A22)',
      'VoitureAvecOption hérite de Voiture ET contient une Voiture. getPrix() renvoie le prix de la voiture contenue plus celui de l\'option.'),
    forge('f-composite', 'composite', 'Forger le Composite', 'tr-composite', 'le Composite des formes (A21, A19, A11)',
      'FormeComplexe implémente Forme et contient un tableau de Forme. Sa surface() additionne la surface() de chacune de ses formes.'),
    forge('f-observateur', 'observateur', 'Forger l\'Observateur', 'tr-observateur', 'l\'Observateur de la lampe (P09, lampes du TD 1)',
      'Observable garde une liste d\'Observer ; addObserver inscrit, notifyObservers appelle update() sur chacun. La Lampe hérite d\'Observable et notifie quand elle change d\'état.'),
    forge('f-visiteur', 'visiteur', 'Forger le Visiteur', 'tr-visiteur', 'le Visiteur (le patron le plus fréquent des annales)',
      'Chaque élément a accepter(Visiteur v) { v.visiter(this); } ; le visiteur a une méthode visiter par type d\'élément. C\'est la surcharge qui choisit la bonne.'),
    // ---- Synthèse
    {
      id: 'r-A25', module: 'reacteur', title: 'Purger le dossier A25', route: '#reacteur--d-A25', scene: 'tr-a25',
      goal: 'Obtenir 70 % des cas justes sur le dossier A25 (tableau d\'animaux).',
      score: dossier('A25'),
      hint: 'Dans un foreach sur un tableau Animal[], la variable est de type Animal : seules les méthodes d\'Animal compilent, mais c\'est la version du type réel qui s\'exécute.',
    },
    {
      id: 'x-A24', module: 'saut', conseil: true, title: 'Simuler le saut : médian A24', route: '#saut--X-A24', scene: 'tr-saut',
      goal: 'Faire le sujet A24 complet en 1 h 30 sur papier, puis obtenir au moins 14/20 à la correction.',
      score: (s) => (s.exams['X-A24'] || []).reduce((m, r) => Math.max(m, r.score / r.max), 0),
      hint: 'Respecte le temps conseillé par partie et commence par ce que tu maîtrises. Repère ensuite les questions où tu as perdu le plus de points : la campagne t\'a appris où les retravailler.',
    },
  ].concat([
    // ---- Acte II, le final : cours 7 (exceptions)
    { ...chapter('c-exceptions', 'exceptions', '15', 'Restaurer le chapitre 15 : exceptions', 'tr-exceptions', 'Catch or Specify, throw, throws, finally',
      'throw lève l\'exception dans le corps, throws la déclare dans la signature. Catch : je traite ici. Specify : je propage à l\'appelant. Les catch vont du plus spécifique au plus général.'), intro: 'acte2' },
    forge('f-exc-course', 'exc-course', 'Lever et propager une exception', 'tr-exc-course', 'CourseMalGereeException et analyserMesures (A23)',
      'La classe extends Exception et appelle super(message). La méthode a throws dans sa signature et throw new … dans un if, sans try/catch. Le troisième seuil est à l\'indice 2.'),
    // ---- Cours 8 : programmation concurrente
    chapter('c-threads', 'threads', '16', 'Restaurer le chapitre 16 : programmation concurrente', 'tr-threads', 'Runnable, synchronized, wait, notifyAll',
      'start() crée le thread, run() seul non. synchronized : exclusion mutuelle. wait et notifyAll : synchronisation conditionnelle. wait libère le verrou, sleep le garde.'),
    forge('f-vehicule-run', 'vehicule-run', 'Rendre un véhicule autonome', 'tr-vehicule-run', 'la classe Vehicule autonome (A22)',
      'abstract class Vehicule implements Runnable. run() boucle tant que enService, tire un défaut avec nextInt(21), puis Thread.sleep(PERIODE) dans un try/catch. miseEnService() fait new Thread(this).start().'),
    forge('f-four', 'four', 'Partager le four', 'tr-four', 'le Four producteur / consommateur (A24)',
      'Deux méthodes synchronized. Déposer : while (pizza != null) wait(). Retirer : while (pizza == null) wait(). Chacune finit par notifyAll().'),
    vagues('r-vagues-2', 3, 'trois', 'Repousser trois vagues', 'tr-vagues-2', ': le final porte aussi sur la première moitié du semestre',
      'Chaque créature vaincue te rend un point de bouclier. Prends ton temps : il n\'y a pas de chrono. Le compilateur lit le type déclaré, la machine virtuelle lit le type réel.'),
    // ---- Cours 9 : événements et MVC
    chapter('c-evenements', 'evenements', '17', 'Restaurer le chapitre 17 : événements et MVC', 'tr-evenements', 'Observateur, écouteurs, adaptateurs, MVC',
      'Modèle : données et logique. Vue : affichage, notifiée par le modèle. Contrôleur : traduit les actions de l\'utilisateur. Un adaptateur fournit des méthodes vides à redéfinir.'),
    forge('f-monitoring', 'monitoring', 'Brancher la montre sur le cœur', 'tr-monitoring', 'MonitoringPhysio, MonitoringCardio et la vue (A23)',
      'MonitoringPhysio extends Observable. Quand la mesure change : setChanged() puis notifyObservers(). La vue implements Observer, et teste la source avec instanceof dans update.'),
    // ---- Cours 10 : entrées / sorties
    chapter('c-flux', 'flux', '18', 'Restaurer le chapitre 18 : entrées et sorties', 'tr-flux', 'flux, sérialisation, transient',
      'Octets : InputStream et OutputStream. Caractères : Reader et Writer. Sérialisation : implements Serializable, writeObject, readObject, et transient pour exclure un attribut.'),
    forge('f-serialisation', 'serialisation', 'Sauvegarder la boîte noire', 'tr-serialisation', 'la sauvegarde et le chargement d\'une partie (TD)',
      'new ObjectOutputStream(new FileOutputStream(nom)), puis writeObject(this). À la lecture, readObject() renvoie un Object : transtype en Partie, et déclare ClassNotFoundException.'),
    // ---- Cours 11 : lambdas
    chapter('c-lambdas', 'lambdas', '19', 'Restaurer le chapitre 19 : lambdas et streams', 'tr-lambdas', 'interface fonctionnelle, expression lambda, streams',
      'Une interface fonctionnelle a une seule méthode abstraite. Le corps de la lambda doit correspondre au type de retour : (a, b) -> a + b ne va pas avec une méthode void.'),
    // ---- UML et patrons des finals
    {
      id: 'p-francesco', module: 'plans', title: 'Redessiner Chez Francesco', route: '#plans--p-francesco', scene: 'tr-francesco',
      goal: 'Faire le plan du final A24 sur papier, puis cocher au moins 70 % du barème.',
      score: (s) => s.uml.plans['p-francesco'] || 0,
      hint: 'PizzaDecorateur est relié deux fois à Pizza : il en hérite et il en contient une. Le four contient 0..1 pizza. Une personne ne travaille que dans un restaurant.',
    },
    forge('f-pizza', 'pizza', 'Décorer une pizza', 'tr-pizza', 'le Décorateur de pizzas (A24)',
      'PizzaDecorateur extends Pizza et a un attribut Pizza. Constructeur : super(…) puis this.pizza = pizza. Coût : somme. Temps de cuisson : Math.max.'),
    chapter('c-methode', 'methode-final', '21', 'Préparer l\'atterrissage : méthode du final', 'tr-methode', 'questions récurrentes, choix d\'une collection, formulations à reconnaître',
      'Set : sans doublon. List : ordre et indice. Map : clé et valeur. extends vient avant implements. nextInt(21) pour tirer entre 0 et 20.'),
    {
      id: 'mem-final', module: 'memoire', title: 'Rédiger douze questions de cours du final', route: '#memoire', scene: 'tr-mem-final', need: 1,
      goal: 'Valider 12 cartes de cours du final (réponse jugée juste à 75 % ou plus face au corrigé).',
      score: (s) => Math.min(1, O.data.flashcards.filter((c) => c.final && ((s.flash[c.id] || {}).box || 0) >= 1).length / 12),
      hint: null,
    },
    // ---- Synthèse
    {
      id: 'x-F23', module: 'saut', conseil: true, title: 'Simuler l\'atterrissage : final A23', route: '#saut--F-A23', scene: 'tr-final-a23',
      goal: 'Faire le final A23 complet en 2 h sur papier, puis obtenir au moins 14/20 à la correction.',
      score: (s) => (s.exams['F-A23'] || []).reduce((m, r) => Math.max(m, r.score / r.max), 0),
      hint: 'Repère la partie où tu as perdu le plus de points. Cours : la Mémoire. UML : le Bureau des plans. Code : l\'exercice de la Forge qui porte le même nom.',
    },
    {
      id: 'x-F24', module: 'saut', title: 'Atterrir : final A24', route: '#saut--F-A24', scene: 'final',
      goal: 'Faire le final A24 complet en 2 h sur papier, puis obtenir au moins 14/20 à la correction.',
      score: (s) => (s.exams['F-A24'] || []).reduce((m, r) => Math.max(m, r.score / r.max), 0),
      hint: 'C\'est le sujet le plus récent. Commence par le cours, garde une heure pour le code, dix minutes pour relire.',
    },
  ].map((m) => ({ ...m, act: 2 })));
})(window);
