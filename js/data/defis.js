/**
 * defis.js — Défis des tests de mémoire (O.data.defis) : deux par chapitre des Archives.
 *
 * Forme d'un défi : voir js/engine/defis.js (ligne, ordre, piles, matrice).
 * Choix : chaque défi reprend un point du chapitre qui coûte des points à l'examen (accolade, signature,
 * verrou, sens d'une flèche) ; les lignes fautives sont du code tel qu'on l'écrit sur une copie.
 * Invariants : dans une « ligne fautive », une seule ligne est fausse, y compris pour un compilateur
 * récent ; dans un ordre, une seule suite est acceptable.
 * Exemple : O.data.defis.threads[0].f → 'ligne'
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  O.data = O.data || {};
  const code = (q, l, faux, bon, why) => ({ f: 'ligne', mono: true, q, l, faux, bon, why });
  const phrase = (q, l, faux, bon, why) => ({ f: 'ligne', q, l, faux, bon, why });
  const ordre = (q, e, why) => ({ f: 'ordre', q, e, why });
  const piles = (q, p, c, why) => ({ f: 'piles', q, p, c, why });

  O.data.defis = {
    jvm: [
      code('Ce produit matriciel du TP 1 plante à l\'exécution. Quelle ligne corriger ?', [
        'int[][] r = new int[a.length][b[0].length];',
        'for (int i = 0; i < a.length; i++) {',
        '    for (int j = 0; j < b[0].length; j++) {',
        '        int s = 0;',
        '        for (int k = 0; k <= b.length; k++) {',
        '            s += a[i][k] * b[k][j];',
        '        }',
        '        r[i][j] = s;',
      ], 4, '`for (int k = 0; k < b.length; k++) {`', 'Les indices vont de 0 à `length - 1`. Avec `<=`, le dernier tour lit une case qui n\'existe pas : ArrayIndexOutOfBoundsException.'),
      piles('Trois outils du JDK : qui fait quoi ?', ['javac', 'java', 'javadoc'], [
        ['Transforme les .java en bytecode', 0], ['Écrit les fichiers .class', 0], ['Lance la machine virtuelle', 1],
        ['Appelle la méthode `main`', 1], ['Lit les commentaires `/** */`', 2], ['Écrit des pages HTML', 2],
      ], 'Sur la copie, cite les deux étapes : `javac` compile en bytecode, puis la JVM lancée par `java` l\'interprète.'),
    ],
    concepts: [
      piles('Identité, état ou comportement ?', ['Identité', 'État', 'Comportement'], [
        ['La marque et la vitesse d\'une voiture', 1], ['La méthode `accelerer()`', 2], ['Un identifiant donné par le système', 0],
        ['Les valeurs des attributs', 1], ['Ce que l\'objet sait faire', 2], ['Ce qui distingue deux objets aux valeurs égales', 0],
      ], 'Un objet a une identité, un état (ses attributs) et un comportement (ses méthodes).'),
      code('Cette classe veut contrôler sa vitesse, mais tout le monde peut encore écrire `v.vitesse = -230`. Quelle ligne corriger ?', [
        'public class Voiture {',
        '    public int vitesse;',
        '    public void modifierVitesse(int v) {',
        '        if (v >= 0 && v <= 250) {',
        '            this.vitesse = v;',
        '        }',
        '    }',
        '}',
      ], 1, '`private int vitesse;`', 'L\'encapsulation : l\'attribut est privé, et seule une méthode publique le modifie, après vérification.'),
    ],
    objets: [
      ordre('`Point p = new Point(3, 5);` puis `p = null;`. Que se passe-t-il, dans l\'ordre ?', [
        'La référence `p` est déclarée', '`new` réserve la mémoire', 'Le constructeur initialise `x` et `y`',
        '`p` reçoit la référence de l\'objet', '`p = null` : plus rien ne désigne l\'objet', 'Le garbage collector peut libérer la mémoire',
      ], 'Déclaration, instanciation, initialisation. L\'objet n\'est jamais détruit par ton code : il devient seulement inaccessible.'),
      code('Les deux noms sont identiques, et pourtant le programme n\'affiche rien. Quelle ligne corriger ?', [
        'String a = new String("Orpheus");',
        'String b = new String("Orpheus");',
        'if (a == b) {',
        '    System.out.println("Même nom");',
        '}',
      ], 2, '`if (a.equals(b)) {`', '`==` compare les références : ce sont deux objets. `equals`, redéfinie dans String, compare le texte.'),
    ],
    static: [
      code('Une ligne empêche cette classe de compiler. Laquelle ?', [
        'public class Animal {',
        '    private static int nombre = 0;',
        '    private String nom;',
        '    public Animal(String nom) { this.nom = nom; nombre++; }',
        '    public static int getNombre() { return nombre; }',
        '    public static String getNom() { return this.nom; }',
        '}',
      ], 5, '`public String getNom() { return this.nom; }`', 'Une méthode `static` n\'est liée à aucun objet : elle n\'a pas de `this`. Le nom appartient à chaque animal, le compteur à la classe.'),
      piles('`final` a trois usages. Range chaque effet.', ['Attribut final', 'Méthode final', 'Classe final'], [
        ['Une constante', 0], ['Ne peut pas être redéfinie', 1], ['Ne peut pas être dérivée', 2],
        ['`VITESSE_MAX = 240`', 0], ['`String`, dans l\'API Java', 2], ['Le squelette d\'un Template Method', 1],
      ], 'Attribut : valeur fixée une fois. Méthode : pas de redéfinition. Classe : pas de fille.'),
    ],
    enum: [
      code('Ce code doit fabriquer les 32 cartes du jeu (TD 4). Quelle ligne ne compile pas ?', [
        'List<Carte> jeu = new ArrayList<Carte>();',
        'for (Couleur c : Couleur.values()) {',
        '    for (Valeur v : Valeur.ordinal()) {',
        '        jeu.add(new Carte(v, c));',
        '    }',
        '}',
      ], 2, '`for (Valeur v : Valeur.values()) {`', '`values()` renvoie le tableau des constantes. `ordinal()` donne la position d\'une constante, et s\'appelle sur elle.'),
      piles('`enum Couleur { PIQUE, COEUR, CARREAU, TREFLE }` : que renvoie chaque appel ?', ['Un entier', 'Un tableau', 'Une chaîne'], [
        ['`Couleur.PIQUE.ordinal()`', 0], ['`Couleur.values()`', 1], ['`Couleur.COEUR.name()`', 2],
        ['`Couleur.values().length`', 0], ['`Couleur.TREFLE.toString()`', 2],
      ], '`ordinal()` vaut 0 pour PIQUE. `values().length` vaut 4.'),
    ],
    heritage: [
      piles('Redéfinition ou surcharge ?', ['Redéfinition', 'Surcharge'], [
        ['Même nom, paramètres différents', 1], ['Même signature que dans la mère', 0], ['Choisie à la compilation', 1],
        ['Choisie à l\'exécution', 0], ['`rouler()` et `rouler(int km)`', 1], ['`crier()` réécrite dans Cheval', 0],
      ], 'Redéfinition : le type réel de l\'objet décide, à l\'exécution. Surcharge : les arguments décident, à la compilation.'),
      code('Vehicule déclare `private int places` et `public int getPlaces()`. Quelle ligne de Voiture ne compile pas ?', [
        'public class Voiture extends Vehicule {',
        '    public Voiture() {',
        '        super(4);',
        '    }',
        '    public String toString() {',
        '        return "Voiture, " + this.places + " places";',
        '    }',
        '}',
      ], 5, '`return "Voiture, " + this.getPlaces() + " places";`', 'Un attribut `private` de la mère n\'est pas visible dans la fille. On passe par le getter, ou la mère le déclare `protected`.'),
    ],
    polymorphisme: [
      code('Tout compile. Mais une ligne lève une ClassCastException. Laquelle ?', [
        'Animal a = new Cheval();',
        'Animal b = new Albatros();',
        'Cheval c = (Cheval) a;',
        'Cheval d = (Cheval) b;',
        'a.crier();',
        'b.crier();',
      ], 3, 'tester d\'abord `if (b instanceof Cheval)`', 'Le compilateur ne voit que le type déclaré, Animal : il accepte le transtypage. À l\'exécution, l\'objet est un Albatros.'),
      piles('`Animal a = new Cheval(); Animal n = null;` Seul Cheval a `galoper()`. Que donne chaque ligne ?', ['Ne compile pas', 'Compile, puis exception', 'Compile et s\'exécute'], [
        ['`a.galoper();`', 0], ['`((Cheval) a).galoper();`', 2], ['`Cheval c = a;`', 0],
        ['`Albatros b = (Albatros) a;`', 1], ['`n.crier();`', 1], ['`a.crier();`', 2],
      ], 'Type statique pour la compilation, type dynamique pour l\'exécution. ClassCastException pour l\'Albatros, NullPointerException pour `n`.'),
    ],
    abstrait: [
      piles('Classe abstraite ou interface ?', ['Classe abstraite', 'Interface'], [
        ['On n\'en étend qu\'une', 0], ['On peut en implémenter plusieurs', 1], ['Peut avoir un constructeur', 0],
        ['Peut avoir des attributs d\'instance', 0], ['Ses attributs sont des constantes', 1], ['Une capacité : « est pilotable »', 1],
      ], 'La classe abstraite partage une implémentation partielle ; l\'interface est un contrat transverse.'),
      code('Quelle ligne de cette classe abstraite ne compile pas ?', [
        'public abstract class Figure {',
        '    protected Point centre;',
        '    public Figure(Point centre) { this.centre = centre; }',
        '    public abstract double surface() { }',
        '    public Point getCentre() { return this.centre; }',
        '}',
      ], 3, '`public abstract double surface();`', 'Une méthode abstraite n\'a pas de corps : un point-virgule, sans accolades. Le constructeur, lui, est permis.'),
    ],
    imbriquees: [
      code('Il manque un seul caractère à ce code. Sur quelle ligne ?', [
        'Pilotable p = new Pilotable() {',
        '    public void accelerer() { System.out.println("Vroum"); }',
        '    public void ralentir() { System.out.println("Frein"); }',
        '}',
        'p.accelerer();',
      ], 3, '`};`', 'Toute la classe anonyme est une expression, à droite d\'une affectation : l\'instruction se termine par un point-virgule.'),
      piles('Classe interne ou classe anonyme ?', ['Interne', 'Anonyme'], [
        ['Liée à une instance de la classe externe', 0], ['Définie et instanciée en une expression', 1], ['`c.new Rotation(p)`', 0],
        ['`new Pilotable() { … }`', 1], ['A un nom et peut resservir', 0], ['Sert à un seul endroit', 1],
      ], 'Rotation, dans Cercle, est une classe interne. La voiture sans nom du TD 2 est anonyme.'),
    ],
    collections: [
      piles('Quelle collection pour chaque besoin ?', ['Set', 'List', 'Map', 'Queue'], [
        ['Des badges, sans doublon', 0], ['Un classement, avec accès à la 3e place', 1], ['Un joueur retrouvé par son nom', 2],
        ['Des clients servis dans l\'ordre d\'arrivée', 3], ['Une clé unique, une valeur', 2], ['`poll()` retire la tête', 3],
      ], 'Set : sans doublon. List : ordre et indice. Map : clé et valeur. Queue : file d\'attente.'),
      code('Ce parcours doit retirer les SEPT de la main. Une ligne le fait échouer. Laquelle ?', [
        'Iterator<Carte> it = main.iterator();',
        'while (it.hasNext()) {',
        '    Carte c = it.next();',
        '    if (c.getValeur() == Valeur.SEPT) {',
        '        main.remove(c);',
        '    }',
        '}',
      ], 4, '`it.remove();`', 'Modifier la liste pendant le parcours provoque une ConcurrentModificationException. C\'est l\'itérateur qui retire.'),
    ],
    'uml-classes': [
      ordre('Range ces relations, de la plus faible à la plus forte.', ['Dépendance', 'Association', 'Agrégation', 'Composition'],
        'Utiliser un instant, connaître durablement, regrouper sans posséder, posséder avec des cycles de vie liés.'),
      piles('Quelle relation derrière chaque indice ?', ['Composition', 'Agrégation', 'Héritage'], [
        ['Supprimer le panier supprime ses articles', 0], ['L\'équipe est dissoute, les employés restent', 1], ['Trois types de paiement, d\'autres à venir', 2],
        ['Un losange plein', 0], ['Un losange vide', 1], ['Un triangle vide', 2],
      ], 'Le losange se dessine du côté du tout, le triangle du côté de la mère.'),
    ],
    'uml-sequence': [
      piles('Quel fragment dessiner ?', ['loop', 'alt', 'opt', 'ref'], [
        ['Tant qu\'il reste des cartes', 0], ['Si c\'est payé, livrer ; sinon, relancer', 1], ['Avec un code promo, appliquer la remise', 2],
        ['Renvoyer au diagramme « S\'identifier »', 3], ['Pour chaque joueur', 0], ['Un `if` sans `else`', 2],
      ], '`loop` : boucle. `alt` : if / else, une garde par zone. `opt` : if seul. `ref` : une interaction définie ailleurs.'),
      piles('Trois diagrammes, trois questions.', ['Cas d\'utilisation', 'Classes', 'Séquence'], [
        ['Le quoi : les fonctionnalités attendues', 0], ['Qui se sert du système', 0], ['La structure, sans notion de temps', 1],
        ['Attributs et multiplicités', 1], ['Le comment, dans le temps', 2], ['Les messages entre objets', 2],
      ], 'C\'est la question de cours de l\'annale A11 : le quoi, la structure, le comment.'),
    ],
    'uml-cas': [
      piles('Quelle relation entre les cas d\'utilisation ?', ['«include»', '«extend»', 'Généralisation'], [
        ['« doit systématiquement s\'identifier »', 0], ['« peut éventuellement recevoir un courriel »', 1], ['« par chèque ou par virement »', 2],
        ['La flèche part du cas de base', 0], ['La flèche arrive sur le cas de base', 1],
      ], '« Toujours » : include. « Éventuellement » : extend. « Une sorte de » : généralisation.'),
      phrase('Un diagramme de cas d\'utilisation, décrit en cinq phrases. Laquelle est fausse ?', [
        'Le Client est dessiné hors du rectangle du système.',
        '« Payer » est écrit dans une ellipse.',
        'Un trait plein relie le Client à « Payer ».',
        '« Payer » inclut « S\'identifier » : la flèche part de « S\'identifier ».',
        '« Saisir un code promo » étend « Payer » : la flèche va vers « Payer ».',
      ], 3, 'la flèche part de « Payer », le cas de base', 'Include part du cas de base, extend y arrive. C\'est l\'erreur la plus fréquente.'),
    ],
    patrons: [
      piles('Quel patron porte cette signature ?', ['Singleton', 'Décorateur', 'Composite', 'Visiteur'], [
        ['`private static Panier instance;`', 0], ['`v.visiter(this);`', 3], ['Hérite de Voiture et contient une Voiture', 1],
        ['Contient un tableau de Forme', 2], ['`getInstance()`', 0], ['Une méthode par type d\'élément', 3],
      ], 'Le Décorateur enveloppe un seul objet, le Composite en contient plusieurs.'),
      code('Ce Singleton fabrique un nouveau panier à chaque appel. Quelle ligne corriger ?', [
        'public class Panier {',
        '    private static Panier instance = null;',
        '    private Panier() { }',
        '    public static Panier getInstance() {',
        '        if (instance == null) {',
        '            return new Panier();',
        '        }',
        '        return instance;',
        '    }',
      ], 5, '`instance = new Panier();`', 'Sans l\'affectation, `instance` reste `null` : le test réussit à chaque fois.'),
    ],
    exceptions: [
      code('Une lettre de trop empêche cette méthode de compiler. Sur quelle ligne ?', [
        'public void allumer() throws MaxUsingException {',
        '    if (this.nbAllumages >= 100) {',
        '        throws new MaxUsingException("Lampe usée");',
        '    }',
        '    this.nbAllumages++;',
        '}',
      ], 2, '`throw new MaxUsingException("Lampe usée");`', '`throw` lève l\'exception dans le corps, `throws` l\'annonce dans la signature.'),
      ordre('methode_1 appelle methode_2 dans un `try`, avec un `catch` et un `finally`. methode_2 lève une exception. Dans quel ordre ?', [
        'Entrée dans le `try` de methode_1', 'Appel de methode_2', '`throw` dans methode_2', 'methode_2 est abandonnée',
        'Le `catch` de methode_1 s\'exécute', 'Le `finally` s\'exécute',
      ], 'L\'exception remonte la pile d\'appels jusqu\'au premier `catch` adapté. Le `finally` passe toujours, en dernier.'),
    ],
    threads: [
      code('Ce serveur retire parfois une pizza qui n\'existe pas. Quelle ligne corriger ?', [
        'public synchronized Pizza retirer() throws InterruptedException {',
        '    if (this.pizza == null) {',
        '        this.wait();',
        '    }',
        '    Pizza p = this.pizza;',
        '    this.pizza = null;',
        '    this.notifyAll();',
        '    return p;',
        '}',
      ], 1, '`while (this.pizza == null) {`', 'Au réveil, un autre serveur a pu passer avant lui. Il faut retester la condition, donc `while`.'),
      ordre('Le four est plein. Que fait le thread du cuisinier qui veut déposer une pizza ?', [
        'Prendre le verrou, avec `synchronized`', 'Tester `pizza != null`', 'Attendre et libérer le verrou, avec `wait()`',
        'Se réveiller et retester', 'Déposer : `pizza = p`', 'Réveiller les autres, avec `notifyAll()`',
      ], 'Le même modèle sert à presque tous les finals : verrou, attente dans un `while`, action, réveil.'),
    ],
    evenements: [
      piles('Modèle, Vue ou Contrôleur ?', ['Modèle', 'Vue', 'Contrôleur'], [
        ['Contient les données', 0], ['Affiche', 1], ['Reçoit le clic', 2],
        ['Prévient ses observateurs', 0], ['Se met à jour quand elle est notifiée', 1], ['Traduit un geste en appel de méthode', 2],
      ], 'Le modèle ne connaît pas l\'affichage : on peut changer de vue sans y toucher.'),
      ordre('Un clic allume la lampe. Suis l\'événement, en MVC.', [
        'Un clic sur le bouton', 'Le contrôleur appelle `lampe.allumer()`', 'La lampe change d\'état',
        '`setChanged()`', '`notifyObservers()`', '`update()` : la vue se redessine',
      ], 'Sans `setChanged()`, `notifyObservers()` ne fait rien. Les deux viennent après le changement d\'état.'),
    ],
    flux: [
      { f: 'matrice', q: 'Les quatre classes mères des flux : où va chaque besoin ?', noms: ['InputStream', 'OutputStream', 'Reader', 'Writer'], x: ['Lecture', 'Écriture'], y: ['Octets', 'Caractères'], c: [
        ['Lire une image', 0], ['`ObjectOutputStream`', 1], ['`BufferedReader`', 2], ['`PrintWriter`', 3], ['Sauvegarder un objet sérialisé', 1], ['Lire un texte ligne par ligne', 2],
      ], why: '*Stream* pour les octets, *Reader* et *Writer* pour les caractères.' },
      code('La position du curseur ne doit pas être sauvegardée avec la partie. Quelle ligne corriger ?', [
        'public class Partie implements Serializable {',
        '    private static final long serialVersionUID = 1L;',
        '    private int tour;',
        '    private int curseur;',
        '    public Partie() { this.tour = 1; }',
        '}',
      ], 3, '`private transient int curseur;`', '`transient` exclut l\'attribut de la sérialisation. À la lecture, il reprend sa valeur par défaut, 0.'),
    ],
    lambdas: [
      code('La seule méthode de Calculer est `void operation(int x, int y)`. Quelle ligne ne compile pas ?', [
        'Calculer a = (x, y) -> System.out.println(x + y);',
        'Calculer b = (x, y) -> { int s = x + y; };',
        'Calculer c = (x, y) -> x + y;',
        'Calculer d = (x, y) -> { };',
      ], 2, 'un corps qui ne produit pas de valeur, ou `int operation(int x, int y)`', '`x + y` produit un int alors que la méthode est `void`. C\'est la question des finals A23 et A24.'),
      ordre('Écris le traitement qui affiche « Violet : 185 » pour chaque mesure au-dessus de 180.', [
        '`mesures`', '`.stream()`', '`.filter(m -> m > 180)`', '`.map(m -> "Violet : " + m)`', '`.forEach(System.out::println);`',
      ], 'Source, opérations intermédiaires, opération terminale. Le filtre vient avant `map` : après, `m` est une chaîne.'),
    ],
    'patrons-final': [
      piles('État, Stratégie ou Fabrique abstraite ?', ['État', 'Stratégie', 'Fabrique abstraite'], [
        ['Les transitions se décident de l\'intérieur', 0], ['Le client choisit l\'algorithme', 1], ['Des familles d\'objets cohérentes', 2],
        ['Runner délègue à son TypeDeCourse', 1], ['`setEtatCourant(new EnMarcheAvant(…))`', 0], ['`creerVoiture()` et `creerTrain()`', 2],
      ], 'État et Stratégie ont la même structure : la différence est dans qui provoque le changement.'),
      code('Ce décorateur s\'appelle lui-même sans fin. Quelle ligne corriger ?', [
        'public abstract class PizzaDecorateur extends Pizza {',
        '    protected Pizza pizza;',
        '    public PizzaDecorateur(String nom, double cout, Pizza pizza) {',
        '        super(nom, cout);',
        '        this.pizza = pizza;',
        '    }',
        '    public double getCout() {',
        '        return this.getCout() + super.getCout();',
        '    }',
      ], 7, '`return this.pizza.getCout() + super.getCout();`', 'Le décorateur délègue à la pizza qu\'il contient, puis ajoute sa part. `this.getCout()` rappelle la même méthode, jusqu\'au débordement de la pile.'),
    ],
    'methode-final': [
      piles('L\'énoncé le dit, à toi de choisir la collection.', ['Set', 'List', 'Map'], [
        ['« un défaut est unique »', 0], ['« respecter l\'ordre d\'arrivée »', 1], ['« retrouver par son nom »', 2],
        ['« le véhicule à la position 1 »', 1], ['« éviter les doublons »', 0], ['« accéder par numéro de badge »', 2],
      ], 'Écris la raison sur la copie : c\'est elle qui rapporte les points.'),
      code('Un véhicule tire un défaut entre 0 et 20 inclus. Quelle ligne ne compile pas ?', [
        'public abstract class Vehicule extends Observable implements Runnable {',
        '    public static final int PERIODE = 1000;',
        '    private Random alea = new Random();',
        '    public void miseEnService() { new Thread(this).start(); }',
        '    private int tirerDefaut() { return this.alea.nextInt(21); }',
        '    private abstract void diagnostiquer();',
        '}',
      ], 5, '`public abstract void diagnostiquer();`', 'Une méthode abstraite doit être redéfinie par les filles : elle ne peut pas être `private`. Et `nextInt(21)` est juste, la borne est exclue.'),
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
