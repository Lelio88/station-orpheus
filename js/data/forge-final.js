/**
 * forge-final.js — Exercices de code des finals (A21 à A24) : exceptions,
 * threads, Observateur, Décorateur, Visiteur, sérialisation, lambdas.
 * S'ajoute à O.data.forge, même format que forge.js, avec kind: 'final'.
 *
 * Choix non évidents :
 *  - `kind: 'final'` et non 'patron' : chaque exercice 'patron' doit avoir sa
 *    leçon dans patterns-lessons.js, or ces patrons y sont déjà ;
 *  - le Java est écrit en gabarits (un segment = un bloc de texte) et les
 *    critères en expressions régulières littérales, converties en texte ;
 *  - la signature d'Observer suit l'annexe de chaque sujet : un paramètre en
 *    A23 et A24, deux en A21 et A22.
 * Invariant : à charger après forge.js ; chaque corrigé passe son propre
 * scanner (test) et a été compilé avec javac.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  O.data = O.data || {};

  const seg = (text, group) => ({ lines: text.replace(/^\n/, '').replace(/\s+$/, '').split('\n'), group: group || null });
  const chk = (label, re, hint) => ({ label, re: re.source, hint });
  /** Critère clé, qui regarde l'intérieur d'une méthode : fn(source, corps) → vrai ou faux. */
  const fchk = (label, fn, hint) => ({ label, fn, hint, cle: true });

  const exercises = [
    {
      id: 'exc-course', title: 'Lever et propager — CourseMalGereeException', src: 'A23 III.10-11 (et A21 III.8, A24 III.9)',
      brief: "MonitoringCardio possède une liste de mesures `mesures` et une liste de trois seuils `seuil` (List d'Integer, protégées, héritées de MonitoringPhysio). Écris l'exception CourseMalGereeException, puis la méthode public void analyserMesures() : elle affiche les mesures, compte le nombre de fois où la fréquence dépasse le troisième seuil (nbreEtatViolet), puis lève et propage une CourseMalGereeException si ce compteur est supérieur à 5.",
      key: ["L'exception est une **classe** qui `extends Exception` et transmet son message par `super(message)`.", "`throws` dans la **signature**, `throw new …` dans le **corps**. Pas de try/catch : on propage.", "Troisième seuil = indice **2** : `seuil.get(2)`.", "Le test vient **après** la boucle : on compte d'abord, on juge ensuite."],
      solution: [
        seg(`
public class CourseMalGereeException extends Exception {
    public CourseMalGereeException(String message) {
        super(message);
    }
}`),
        seg(`
public class MonitoringCardio extends MonitoringPhysio {`),
        seg(`
    public void analyserMesures() throws CourseMalGereeException {`),
        seg(`
        int nbreEtatViolet = 0;`),
        seg(`
        Iterator<Integer> it = this.mesures.iterator();
        while (it.hasNext()) {
            int mesure = it.next();
            System.out.println(mesure);
            if (mesure > this.seuil.get(2)) {
                nbreEtatViolet++;
            }
        }`),
        seg(`
        if (nbreEtatViolet > 5) {
            throw new CourseMalGereeException("Trop de passages dans l'état violet");
        }`),
        seg(`
    }
}`),
      ],
      distractors: ['    public void analyserMesures() throw CourseMalGereeException {', '            throws new CourseMalGereeException();', '            if (mesure > this.seuil.get(3)) {'],
      checks: [
        chk("Classe d'exception qui hérite d'Exception", /class\s+CourseMalGereeException\s+extends\s+Exception/, "public class CourseMalGereeException extends Exception"),
        chk('Constructeur qui appelle super(message)', /super\s*\(\s*\w+\s*\)\s*;/, "super(message); : le message sera rendu par getMessage()."),
        chk('throws dans la signature', /void\s+analyserMesures\s*\(\s*\)\s*throws\s+CourseMalGereeException/, "Specify : la méthode déclare qu'elle propage l'exception."),
        chk('Parcours de la liste', /\.iterator\s*\(\s*\)[\s\S]*\.next\s*\(\s*\)|for\s*\(\s*(int|Integer)\s+\w+\s*:\s*(this\.)?mesures\s*\)|\.get\s*\(\s*i\s*\)/, "Iterator, ou for (int mesure : this.mesures)."),
        chk('Affichage des mesures', /System\.out\.print(ln)?\s*\(/, "« La liste des mesures doit être affichée. »"),
        chk('Comparaison au troisième seuil', /(>|<)\s*(this\.)?seuils?\.get\s*\(\s*2\s*\)|seuils?\.get\s*\(\s*2\s*\)\s*<|=\s*(this\.)?seuils?\.get\s*\(\s*2\s*\)/, "Les indices commencent à 0 : le troisième seuil est seuil.get(2)."),
        chk('Compteur incrémenté', /nbreEtatViolet\s*\+\+|\+\+\s*nbreEtatViolet|nbreEtatViolet\s*\+=\s*1|nbreEtatViolet\s*=\s*nbreEtatViolet\s*\+\s*1/, "nbreEtatViolet++; dans le if."),
        chk('Exception levée si compteur > 5', /if\s*\(\s*(this\.)?nbreEtatViolet\s*>\s*5\s*\)\s*\{?\s*throw\s+new\s+CourseMalGereeException\s*\(/, "if (nbreEtatViolet > 5) { throw new CourseMalGereeException(\"…\"); }"),
      ],
    },

    {
      id: 'vehicule-run', title: 'Un objet autonome — le Vehicule', src: 'A22 III.1 à III.4',
      brief: "Vehicule a une couleur, une immatriculation (String), un booléen enService, un coût de maintenance (double), une liste de défauts mécaniques et une liste de défauts électriques ; un défaut est un entier unique. nbrCritiqueDefautsAtteint() renvoie un booléen et n'a pas d'implémentation à ce stade. numDefaut() renvoie un entier aléatoire entre 0 et 20. Tant que le véhicule est en service, un défaut est remonté toutes les PERIODE (1 seconde, constante partagée) : 0 à 10, défaut électrique ; 11 à 20, défaut mécanique. miseEnService() met en service et démarre le flot d'instructions autonome. Donne la classe complète.",
      key: ["« N'a pas d'implémentation à ce stade » : méthode **abstract**, donc classe **abstract**.", "Défaut unique : `Set<Integer>`, concrètement `HashSet<Integer>`.", "`nextInt(21)` : la borne est **exclue**.", "`run()` : une boucle, l'action, `Thread.sleep(PERIODE)` dans un `try/catch`.", "Démarrage : `new Thread(this).start()`, jamais `run()`.", "Pour l'assemblage : attributs dans l'ordre de l'énoncé."],
      solution: [
        seg(`
public abstract class Vehicule implements Runnable {`),
        seg(`
    public static final int PERIODE = 1000;`),
        seg(`
    private String couleur;
    private String immatriculation;
    private boolean enService;
    private double coutMaintenance;
    private Set<Integer> defautsMecaniques;
    private Set<Integer> defautsElectriques;`),
        seg(`
    public Vehicule(String couleur, String immatriculation) {
        this.couleur = couleur;
        this.immatriculation = immatriculation;
        this.enService = false;
        this.coutMaintenance = 0;
        this.defautsMecaniques = new HashSet<Integer>();
        this.defautsElectriques = new HashSet<Integer>();
    }`),
        seg(`
    public abstract boolean nbrCritiqueDefautsAtteint();`, 'm'),
        seg(`
    public int numDefaut() {
        Random random = new Random();
        return random.nextInt(21);
    }`, 'm'),
        seg(`
    public void run() {
        while (this.enService) {
            int defaut = this.numDefaut();
            if (defaut <= 10) {
                this.defautsElectriques.add(defaut);
            } else {
                this.defautsMecaniques.add(defaut);
            }
            try {
                Thread.sleep(PERIODE);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }`, 'm'),
        seg(`
    public void miseEnService() {
        this.enService = true;
        Thread t = new Thread(this);
        t.start();
    }`, 'm'),
        seg(`
}`),
      ],
      distractors: ['        t.run();', '        return random.nextInt(20);', '    public void run() throws InterruptedException {'],
      checks: [
        chk('Classe abstraite qui implémente Runnable', /abstract\s+class\s+Vehicule\s+(extends\s+\w+\s+)?implements\s+Runnable/, 'public abstract class Vehicule implements Runnable'),
        chk('Constante partagée PERIODE', /static\s+final\s+(int|long)\s+PERIODE\s*=\s*1000|final\s+static\s+(int|long)\s+PERIODE\s*=\s*1000/, 'public static final int PERIODE = 1000; (en millisecondes)'),
        chk('Défauts stockés dans un Set', /Set\s*<\s*Integer\s*>/, "« Unique » : un Set interdit les doublons."),
        chk('Set instancié avec HashSet (ou TreeSet)', /new\s+(HashSet|TreeSet|LinkedHashSet)\s*<\s*(Integer)?\s*>\s*\(\s*\)/, "On n'instancie pas une interface : new HashSet<Integer>()."),
        chk('nbrCritiqueDefautsAtteint abstraite', /abstract\s+boolean\s+nbrCritiqueDefautsAtteint\s*\(\s*\)\s*;/, 'public abstract boolean nbrCritiqueDefautsAtteint();'),
        chk('Tirage entre 0 et 20 inclus', /nextInt\s*\(\s*21\s*\)/, 'nextInt(21) : la borne supérieure est exclue.'),
        chk('Boucle tant que en service', /void\s+run\s*\(\s*\)\s*\{[\s\S]*?while\s*\(\s*(this\.)?enService/, 'public void run() { while (this.enService) { … } }'),
        chk('Pause avec sleep et InterruptedException traitée', /try\s*\{[\s\S]*Thread\.sleep\s*\(\s*(\w+\.)?PERIODE\s*\)[\s\S]*catch\s*\(\s*InterruptedException/, 'try { Thread.sleep(PERIODE); } catch (InterruptedException e) { … }'),
        chk('Mise en service, puis start()', /enService\s*=\s*true[\s\S]*new\s+Thread\s*\(\s*this[\s\S]*\.start\s*\(\s*\)/, 'enService = true AVANT start(), sinon la boucle peut se terminer aussitôt.'),
      ],
    },

    {
      id: 'four', canon: [['private\\s+Pizza\\s+(\\w+)', 'pizza']], title: 'Producteur / consommateur — le Four', src: 'A24 III.4 (cours 8, TD Boîte aux lettres)',
      brief: "Le four ne cuit qu'une pizza à la fois. Four a pour attributs la pizza qu'il contient, le nombre de pizzas qui doivent être cuisinées et le nombre de pizzas sorties prêtes à être servies. À la création, 3 pizzas doivent être cuisinées et le four est vide. Écris la classe avec son constructeur, deposerPizza(String cuisinier, Pizza pizzaACuire) et Pizza retirerPizza(String serveur), en respectant l'exclusion mutuelle et la synchronisation conditionnelle.",
      key: ["Four vide : `pizza == null`.", "Les deux méthodes sont `synchronized` et `throws InterruptedException`.", "On écrit la condition d'**attente** : déposer attend tant que le four est **plein**, retirer tant qu'il est **vide**.", "`while`, pas `if`. Puis l'action, puis `notifyAll()`.", "Pour rendre la pizza, garde-la dans une variable locale **avant** de vider le four."],
      solution: [
        seg(`
public class Four {`),
        seg(`
    private Pizza pizza;`, 'att'),
        seg(`
    private int nbrPizzasACuisiner;`, 'att'),
        seg(`
    private int nbrPizzasPretes;`, 'att'),
        seg(`
    public Four() {
        this.pizza = null;
        this.nbrPizzasACuisiner = 3;
        this.nbrPizzasPretes = 0;
    }`),
        seg(`
    public synchronized void deposerPizza(String cuisinier, Pizza pizzaACuire) throws InterruptedException {
        while (this.pizza != null) {
            this.wait();
        }
        this.pizza = pizzaACuire;
        System.out.println(cuisinier + " enfourne une pizza");
        this.notifyAll();
    }`, 'm'),
        seg(`
    public synchronized Pizza retirerPizza(String serveur) throws InterruptedException {
        while (this.pizza == null) {
            this.wait();
        }
        Pizza pizzaCuite = this.pizza;
        this.pizza = null;
        this.nbrPizzasPretes++;
        System.out.println(serveur + " sort une pizza");
        this.notifyAll();
        return pizzaCuite;
    }`, 'm'),
        seg(`
}`),
      ],
      distractors: ['        if (this.pizza != null) {', '            this.sleep();', '    public Pizza retirerPizza(String serveur) {'],
      checks: [
        chk('Attribut pizza et deux compteurs', /private\s+Pizza\s+\w+\s*(=\s*null\s*)?;[\s\S]*private\s+int\s+\w+|private\s+int\s+\w+[\s\S]*private\s+Pizza\s+\w+/, 'private Pizza pizza; et deux attributs int.'),
        chk('Constructeur : 3 pizzas à cuisiner', /=\s*3\s*;/, 'this.nbrPizzasACuisiner = 3;'),
        chk('deposerPizza synchronized', /synchronized\s+void\s+deposerPizza\s*\(\s*String\s+\w+\s*,\s*Pizza\s+\w+\s*\)/, 'public synchronized void deposerPizza(String cuisinier, Pizza pizzaACuire)'),
        chk('retirerPizza synchronized, renvoie Pizza', /synchronized\s+Pizza\s+retirerPizza\s*\(\s*String\s+\w+\s*\)/, 'public synchronized Pizza retirerPizza(String serveur)'),
        fchk('Attente tant que le four est plein', (s, corps) => /while\s*\(\s*(this\.)?pizza\s*!=\s*null\s*\)\s*(\{[^{}]*(try\s*\{[^{}]*)?)?(this\.)?wait\s*\(/.test(corps('deposerPizza')), 'while (this.pizza != null) wait();'),
        fchk('Attente tant que le four est vide', (s, corps) => /while\s*\(\s*(this\.)?pizza\s*==\s*null\s*\)\s*(\{[^{}]*(try\s*\{[^{}]*)?)?(this\.)?wait\s*\(/.test(corps('retirerPizza')), 'while (this.pizza == null) wait();'),
        fchk('Pizza déposée dans le four', (s, corps) => /\bpizza\s*=\s*(?!null)\w+\s*;/.test(corps('deposerPizza')), 'Après l\'attente : this.pizza = pizzaACuire;'),
        fchk('notifyAll() après chaque changement', (s, corps) => ['deposerPizza', 'retirerPizza'].every((n) => /\bpizza\s*=[\s\S]*notify(All)?\s*\(/.test(corps(n))), 'Après chaque changement : notifyAll();'),
        fchk('Four vidé, puis pizza renvoyée', (s, corps) => /=\s*(this\.)?pizza\s*;[\s\S]*\bpizza\s*=\s*null\s*;[\s\S]*return\s+(?!(this\.)?pizza\b)\w+\s*;/.test(corps('retirerPizza')), "Pizza pizzaCuite = this.pizza; this.pizza = null; … return pizzaCuite;"),
      ],
    },

    {
      id: 'cuisinier', title: 'Le producteur — le Cuisinier', src: 'A24 III.5',
      brief: "Un cuisinier est une Personne (constructeur Personne(String nom, String adresse, String rib), getter getNom()). Il a accès au four et connaît le nombre de pizzas qu'il a cuisinées. Écris la classe Cuisinier, autonome, qui enfourne le nombre prévu de pizzas (getNbrPizzasACuisiner() du four). Chaque pizza est une pâte américaine (6 €, 10 mn) avec un fond tomate (1 €, 3 mn), du poulet (2 €, 9 mn) et du curry (0,70 €, 1 mn). La méthode cuisiner() démarre son travail.",
      key: ["`extends Personne implements Runnable` : c'est là que Runnable est indispensable, l'héritage est déjà pris.", "Le constructeur commence par `super(...)`.", "`run()` : tant que le compte n'y est pas, fabriquer, déposer, compter.", "`deposerPizza` propage InterruptedException : `run()` doit la traiter dans un `try/catch`."],
      solution: [
        seg(`
public class Cuisinier extends Personne implements Runnable {`),
        seg(`
    private Four four;`, 'att'),
        seg(`
    private int nbrPizzasCuisinees;`, 'att'),
        seg(`
    public Cuisinier(String nom, String adresse, String rib, Four four) {
        super(nom, adresse, rib);
        this.four = four;
        this.nbrPizzasCuisinees = 0;
    }`),
        seg(`
    public void cuisiner() {
        new Thread(this).start();
    }`, 'm'),
        seg(`
    public void run() {
        while (this.nbrPizzasCuisinees < this.four.getNbrPizzasACuisiner()) {
            Pizza p = new Pate("Pâte américaine", 6.00, 10);
            p = new Fond(p, "Fond tomate", 1.00, 3);
            p = new Garniture(p, "Poulet", 2.00, 9);
            p = new Garniture(p, "Curry", 0.70, 1);
            try {
                this.four.deposerPizza(this.getNom(), p);
                this.nbrPizzasCuisinees++;
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }`, 'm'),
        seg(`
}`),
      ],
      distractors: ['public class Cuisinier implements Runnable extends Personne {', 'public class Cuisinier extends Personne, Thread {', '        this.run();'],
      checks: [
        chk('extends Personne implements Runnable', /class\s+Cuisinier\s+extends\s+Personne\s+implements\s+Runnable/, 'extends avant implements.'),
        chk('Référence sur le four', /private\s+Four\s+\w+/, 'private Four four;'),
        chk('Constructeur avec super(...)', /super\s*\(\s*\w+/, "La mère n'a pas de constructeur sans paramètre : super(nom, adresse, rib);"),
        chk('Boucle jusqu\'au nombre prévu', /void\s+run\s*\(\s*\)\s*\{[\s\S]*?(while|for)\s*\(/, 'while (nbrPizzasCuisinees < four.getNbrPizzasACuisiner())'),
        chk('Pizza décorée', /new\s+Fond\s*\([\s\S]*new\s+Garniture\s*\(/, 'p = new Fond(p, …); p = new Garniture(p, …);'),
        chk('Dépôt dans le four', /\.deposerPizza\s*\(/, 'this.four.deposerPizza(this.getNom(), p);'),
        chk('Compteur incrémenté', /\w+\s*\+\+|\+\+\s*\w+|\+=\s*1/, 'this.nbrPizzasCuisinees++;'),
        chk('InterruptedException traitée', /catch\s*\(\s*InterruptedException\s+\w+\s*\)/, 'run() ne peut pas déclarer throws : try / catch.'),
        chk('Démarrage par start()', /new\s+Thread\s*\(\s*this[\s\S]*\.start\s*\(\s*\)/, 'new Thread(this).start();'),
      ],
    },

    {
      id: 'borne', title: 'Alternance — la BorneRFID', src: 'A23 III.9',
      brief: "Les runners ont un tag RFID valant 1 ou 2. Un runner au tag 1 ne peut s'identifier auprès de la borne que si le runner précédent avait le tag 2, sinon il est mis en attente ; de même pour un runner au tag 2 qui attend un tag 1. Avec les principes d'exclusion mutuelle et de synchronisation conditionnelle, donne la classe BorneRFID avec l'attribut idRFID et la méthode identifier(Runner runner), qui met à jour idRFID.",
      key: ["Une seule condition suffit pour les deux cas : j'attends tant que le **dernier tag lu est le mien**.", "Au départ, `idRFID` vaut 0 : le premier runner passe, quel que soit son tag.", "`throws InterruptedException` ou `try/catch` : les deux sont corrects, puisque wait() lève une exception contrôlée."],
      solution: [
        seg(`
public class BorneRFID {`),
        seg(`
    private int idRFID = 0;`),
        seg(`
    public synchronized void identifier(Runner runner) throws InterruptedException {`),
        seg(`
        while (this.idRFID == runner.getTag()) {
            this.wait();
        }`),
        seg(`
        this.idRFID = runner.getTag();`),
        seg(`
        this.notifyAll();`),
        seg(`
    }
}`),
      ],
      distractors: ['        while (this.idRFID != runner.getTag()) {', '        if (this.idRFID == runner.getTag()) {', '    public void identifier(Runner runner) {'],
      checks: [
        chk('Attribut idRFID', /private\s+int\s+idRFID/, 'private int idRFID = 0;'),
        chk('Exclusion mutuelle : synchronized', /synchronized\s+void\s+identifier\s*\(\s*Runner\s+\w+\s*\)|void\s+identifier\s*\(\s*Runner\s+\w+\s*\)[\s\S]*synchronized\s*\(\s*this\s*\)/, 'public synchronized void identifier(Runner runner)'),
        chk("Condition d'attente dans un while", /while\s*\(\s*((this\.)?idRFID\s*==\s*\w+\.getTag\s*\(\s*\)|\w+\.getTag\s*\(\s*\)\s*==\s*(this\.)?idRFID)\s*\)/, "J'attends tant que le dernier tag lu est le même que le mien."),
        chk('wait() dans la boucle', /while\s*\([^{;]*\)\s*(\{[^{}]*(try\s*\{[^{}]*)?)?(this\.)?wait\s*\(/, 'while (…) wait(); : wait() libère le verrou de la borne.'),
        chk("InterruptedException propagée ou traitée", /throws\s+InterruptedException|catch\s*\(\s*InterruptedException/, 'wait() lève une exception contrôlée : Catch or Specify.'),
        chk('Mise à jour de idRFID', /idRFID\s*=\s*\w+\.getTag\s*\(\s*\)\s*;/, 'this.idRFID = runner.getTag();'),
        chk('Réveil des threads en attente', /notifyAll\s*\(\s*\)\s*;/, 'notifyAll() : on ne sait pas quel runner attend.'),
      ],
    },

    {
      id: 'jouet', title: "Ordre d'empilement — le Jouet", src: 'A21 III.3 à III.5',
      brief: "Un jouet est composé de 4 pièces empilées dans l'ordre (position 0 à 3). Cinq robots autonomes travaillent sur le même jouet. Écris la classe Jouet : une liste de pièces, le nombre de jouets produits (commun à tous), la constante du nombre maximal de jouets (500), un constructeur. deposerUnePiece(Piece piece, int position) attend que ce soit le tour de la position, fixe le coût de production de la pièce (5 € + une part aléatoire entre 0 et 10 €, avec setCoutProduction) et l'ajoute. emballerLeJouet() attend que le jouet soit complet, incrémente le nombre de jouets, réinitialise la liste et retourne le jouet terminé.",
      key: ["L'ordre compte et la position est un indice : `List<Piece>` (`ArrayList`).", "Compteur commun : `private static int` ; constante : `public static final int`.", "La position attendue est la **taille actuelle** de la liste : attendre tant que `pieces.size() != position`.", "`Math.random()` renvoie un double dans [0, 1[ : `5 + Math.random() * 10`.", "On rend un **nouveau** Jouet qui emporte la liste, puis on repart d'une liste neuve."],
      solution: [
        seg(`
public class Jouet {`),
        seg(`
    public static final int NB_MAX_JOUETS = 500;`, 'att'),
        seg(`
    private static final int NB_PIECES = 4;`, 'att'),
        seg(`
    private static int nbJouetsProduits = 0;`, 'att'),
        seg(`
    private List<Piece> pieces;`, 'att'),
        seg(`
    public Jouet() {
        this.pieces = new ArrayList<Piece>();
    }`),
        seg(`
    public synchronized void deposerUnePiece(Piece piece, int position) throws InterruptedException {
        while (this.pieces.size() != position) {
            this.wait();
        }
        piece.setCoutProduction(5 + Math.random() * 10);
        this.pieces.add(piece);
        this.notifyAll();
    }`, 'm'),
        seg(`
    public synchronized Jouet emballerLeJouet() throws InterruptedException {
        while (this.pieces.size() < NB_PIECES) {
            this.wait();
        }
        nbJouetsProduits++;
        Jouet termine = new Jouet();
        termine.pieces = this.pieces;
        this.pieces = new ArrayList<Piece>();
        this.notifyAll();
        return termine;
    }`, 'm'),
        seg(`
}`),
      ],
      distractors: ['    private int nbJouetsProduits = 0;', '        this.pieces.clear();', '    private Set<Piece> pieces;'],
      checks: [
        chk('Liste de pièces', /(List|ArrayList|LinkedList|Stack|Vector)\s*<\s*Pi[eè]ce\s*>/, "L'ordre et la position comptent : List<Piece>."),
        chk('Compteur statique', /static\s+int\s+\w+\s*(=\s*0\s*)?;/, 'private static int nbJouetsProduits = 0;'),
        chk('Constante : static final, 500', /(static\s+final|final\s+static)\s+int\s+\w+\s*=\s*500/, 'public static final int NB_MAX_JOUETS = 500;'),
        chk('deposerUnePiece synchronized', /synchronized\s+void\s+d[eé]poserUneP(i|I)[eè]ce\s*\(/, 'public synchronized void deposerUnePiece(Piece piece, int position)'),
        chk("Attente de l'ordre d'empilement", /while\s*\(\s*((this\.)?\w+\.size\s*\(\s*\)\s*!=\s*\w+|\w+\s*!=\s*(this\.)?\w+\.size\s*\(\s*\))\s*\)/, 'while (this.pieces.size() != position) wait();'),
        chk('Coût : 5 + aléatoire entre 0 et 10', /5\s*\+\s*(\(\s*)?(Math\.random\s*\(\s*\)\s*\*\s*10|10\s*\*\s*Math\.random\s*\(\s*\))|Math\.random\s*\(\s*\)\s*\*\s*10\s*\)?\s*\+\s*5/, '5 + Math.random() * 10'),
        chk('emballerLeJouet synchronized, renvoie Jouet', /synchronized\s+Jouet\s+emballerLeJouet\s*\(\s*\)/, 'public synchronized Jouet emballerLeJouet()'),
        chk('Attente du jouet complet', /while\s*\(\s*(this\.)?\w+\.size\s*\(\s*\)\s*(<|!=)\s*(\w+)\s*\)[\s\S]*while\s*\(\s*(this\.)?\w+\.size\s*\(\s*\)\s*(<|!=)\s*(\w+)\s*\)/, 'while (this.pieces.size() < 4) wait();'),
        chk('Deux notifyAll()', /notifyAll\s*\(\s*\)[\s\S]*notifyAll\s*\(\s*\)/, 'Chaque méthode réveille les robots en attente.'),
        chk('Liste réinitialisée et jouet retourné', /=\s*new\s+(ArrayList|LinkedList|Stack|Vector)\s*<\s*(Pi[eè]ce)?\s*>\s*\(\s*\)[\s\S]*return\s+\w+\s*;/, 'Nouvelle liste, puis return du jouet terminé.'),
      ],
    },

    {
      id: 'monitoring', title: 'Observateur — MonitoringCardio et la montre', src: 'A23 III.6 à III.8',
      brief: "Annexe : la classe Observable (addObserver, setChanged, notifyObservers) et l'interface Observer avec update(Observable o). Donne : la classe abstraite MonitoringPhysio, observable, avec ses attributs protégés (Runner r, List d'Integer mesures et seuil) et mesurerGrandeurPhysio() abstraite ; MonitoringCardio (attribut mesFreqCardio), dont mesurerGrandeurPhysio() prend la fréquence cardiaque du runner (getFreqCardio()), notifie les observateurs si elle a changé, puis stocke la mesure dans la liste ; et VueGrandeurPhysio, qui affiche la fréquence cardiaque quand la notification vient de MonitoringCardio.",
      key: ["Observable est une **classe** : `extends`. Observer est une **interface** : `implements`.", "Compare la nouvelle mesure à l'ancienne **avant** d'écraser l'ancienne.", "`setChanged();` puis `notifyObservers();`, toujours les deux.", "Dans `update` : `instanceof`, puis transtypage pour accéder au getter."],
      solution: [
        seg(`
public abstract class MonitoringPhysio extends Observable {
    protected Runner r;
    protected List<Integer> mesures = new ArrayList<Integer>();
    protected List<Integer> seuil = new ArrayList<Integer>();
    public abstract void mesurerGrandeurPhysio();
}`),
        seg(`
public class MonitoringCardio extends MonitoringPhysio {`),
        seg(`
    private int mesFreqCardio;`),
        seg(`
    public void mesurerGrandeurPhysio() {`),
        seg(`
        int nouvelleMesure = this.r.getFreqCardio();`),
        seg(`
        if (nouvelleMesure != this.mesFreqCardio) {
            this.mesFreqCardio = nouvelleMesure;
            this.setChanged();
            this.notifyObservers();
        }`),
        seg(`
        this.mesures.add(this.mesFreqCardio);
    }`),
        seg(`
    public int getMesFreqCardio() {
        return this.mesFreqCardio;
    }
}`),
        seg(`
public class VueGrandeurPhysio implements Observer {
    public void update(Observable o) {
        if (o instanceof MonitoringCardio) {
            MonitoringCardio m = (MonitoringCardio) o;
            System.out.println("Fréquence cardiaque : " + m.getMesFreqCardio());
        }
    }
}`),
      ],
      distractors: ['public class VueGrandeurPhysio extends Observer {', 'public abstract class MonitoringPhysio implements Observable {', '            this.notifyAll();'],
      checks: [
        chk('MonitoringPhysio extends Observable', /class\s+MonitoringPhysio\s+extends\s+Observable/, 'public abstract class MonitoringPhysio extends Observable'),
        chk('Attributs protégés', /protected\s+(List|ArrayList)\s*<\s*Integer\s*>/, 'protected List<Integer> mesures;'),
        chk('MonitoringCardio extends MonitoringPhysio', /class\s+MonitoringCardio\s+extends\s+MonitoringPhysio/, 'Elle hérite aussi, par transitivité, de Observable.'),
        chk('Mesure lue sur le runner', /\.getFreqCardio\s*\(\s*\)/, 'this.r.getFreqCardio()'),
        chk('Comparaison à la mesure précédente', /if\s*\(\s*(this\.)?\w+(\.\w+\s*\(\s*\))?\s*!=\s*(this\.)?\w+(\.\w+\s*\(\s*\))?\s*\)/, 'if (nouvelleMesure != this.mesFreqCardio)'),
        chk('setChanged() puis notifyObservers()', /setChanged\s*\(\s*\)\s*;[\s\S]*notifyObservers\s*\(\s*\)\s*;/, "Sans setChanged(), notifyObservers() ne fait rien."),
        chk('Mesure stockée dans la liste', /mesures\.add\s*\(/, 'this.mesures.add(this.mesFreqCardio);'),
        chk('Vue implements Observer', /class\s+VueGrandeurPhysio\s+implements\s+Observer/, 'Observer est une interface.'),
        chk('update(Observable o)', /public\s+void\s+update\s*\(\s*Observable\s+\w+\s*(,\s*Object\s+\w+\s*)?\)/, "Signature de l'annexe : public void update(Observable o)"),
        chk('Source testée et transtypée', /instanceof\s+MonitoringCardio[\s\S]*\(\s*MonitoringCardio\s*\)/, 'if (o instanceof MonitoringCardio) { … (MonitoringCardio) o … }'),
      ],
    },

    {
      id: 'pizza', title: 'Décorateur — la Pizza', src: 'A24 III.1 à III.3',
      brief: "Pizza est le composant abstrait du patron Décorateur : description (String), coût (double), temps de cuisson (double). Pate est le composant concret, PizzaDecorateur le décorateur abstrait (il possède une référence sur la pizza qu'il décore), Fond et Garniture les décorateurs concrets. Le coût s'additionne ; le temps de cuisson est le plus grand parmi les éléments (Math.max). Donne Pizza (constructeur, getters), Pate, PizzaDecorateur (constructeur, getters redéfinis), Fond et le main de Pizza : pâte américaine (6 €, 10 mn), fond tomate (1 €, 3 mn), poulet (2 €, 9 mn), curry (0,70 €, 1 mn). Garniture est symétrique de Fond.",
      key: ["Pizza et PizzaDecorateur sont **abstract**.", "Le décorateur **est** une Pizza et **contient** une Pizza : `super(...)` pour sa propre part, `this.pizza` pour celle qu'il décore.", "Chaque getter : résultat de la pizza décorée **combiné** à `super.getX()`.", "Dans le main, la même variable est réaffectée : `p = new Fond(p, …)`."],
      diagram: { title: 'Décorateur de pizza', classes: [
        { id: 'P', name: 'Pizza', kind: 'abstract', x: 230, y: 10, attrs: ['- description : String', '- cout : double', '- tempsCuisson : double'], methods: ['+ getDescription() : String', '+ getCout() : double', '+ getTempsCuisson() : double'] },
        { id: 'A', name: 'Pate', x: 30, y: 230, attrs: [], methods: [] },
        { id: 'D', name: 'PizzaDecorateur', kind: 'abstract', x: 330, y: 230, attrs: ['- pizza : Pizza'], methods: ['+ getDescription() : String', '+ getCout() : double', '+ getTempsCuisson() : double'] },
        { id: 'F', name: 'Fond', x: 300, y: 410, attrs: [], methods: [] },
        { id: 'G', name: 'Garniture', x: 480, y: 410, attrs: [], methods: [] }],
        edges: [{ from: 'A', to: 'P', kind: 'inherit' }, { from: 'D', to: 'P', kind: 'inherit', off: -35 }, { from: 'D', to: 'P', kind: 'navig', m2: '1', off: 35 }, { from: 'F', to: 'D', kind: 'inherit' }, { from: 'G', to: 'D', kind: 'inherit' }] },
      solution: [
        seg(`
public abstract class Pizza {
    private String description;
    private double cout;
    private double tempsCuisson;
    public Pizza(String description, double cout, double tempsCuisson) {
        this.description = description;
        this.cout = cout;
        this.tempsCuisson = tempsCuisson;
    }
    public String getDescription() { return this.description; }
    public double getCout() { return this.cout; }
    public double getTempsCuisson() { return this.tempsCuisson; }`),
        seg(`
    public static void main(String[] args) {
        Pizza p = new Pate("Pâte américaine", 6.00, 10);
        p = new Fond(p, "Fond tomate", 1.00, 3);
        p = new Garniture(p, "Poulet", 2.00, 9);
        p = new Garniture(p, "Curry", 0.70, 1);
        System.out.println(p.getDescription() + " : " + p.getCout() + " euros, " + p.getTempsCuisson() + " mn");
    }
}`),
        seg(`
public class Pate extends Pizza {
    public Pate(String description, double cout, double tempsCuisson) {
        super(description, cout, tempsCuisson);
    }
}`),
        seg(`
public abstract class PizzaDecorateur extends Pizza {
    private Pizza pizza;
    public PizzaDecorateur(Pizza pizza, String description, double cout, double tempsCuisson) {
        super(description, cout, tempsCuisson);
        this.pizza = pizza;
    }`),
        seg(`
    public String getDescription() {
        return this.pizza.getDescription() + ", " + super.getDescription();
    }`, 'g'),
        seg(`
    public double getCout() {
        return this.pizza.getCout() + super.getCout();
    }`, 'g'),
        seg(`
    public double getTempsCuisson() {
        return Math.max(this.pizza.getTempsCuisson(), super.getTempsCuisson());
    }`, 'g'),
        seg(`
}`),
        seg(`
public class Fond extends PizzaDecorateur {
    public Fond(Pizza pizza, String description, double cout, double tempsCuisson) {
        super(pizza, description, cout, tempsCuisson);
    }
}`),
      ],
      distractors: ['public abstract class PizzaDecorateur {', '        return this.getCout() + super.getCout();', '        Pizza p = new Pizza("Pâte américaine", 6.00, 10);'],
      checks: [
        chk('Pizza abstraite', /abstract\s+class\s+Pizza\b/, 'Composant abstrait : public abstract class Pizza'),
        chk('Constructeur de Pizza à trois paramètres', /Pizza\s*\(\s*String\s+\w+\s*,\s*double\s+\w+\s*,\s*double\s+\w+\s*\)/, 'public Pizza(String description, double cout, double tempsCuisson)'),
        chk('PizzaDecorateur extends Pizza', /abstract\s+class\s+PizzaDecorateur\s+extends\s+Pizza/, 'Une pizza décorée est une pizza.'),
        chk('Référence sur la pizza décorée', /class\s+PizzaDecorateur[\s\S]*?private\s+Pizza\s+\w+\s*;/, 'private Pizza pizza;'),
        chk('Constructeur du décorateur : super puis this.pizza', /super\s*\(\s*\w+\s*,\s*\w+\s*,\s*\w+\s*\)\s*;\s*this\.\w+\s*=\s*\w+/, 'super(...) en première ligne, puis this.pizza = pizza;'),
        chk('Coût : somme', /\w+\.getCout\s*\(\s*\)\s*\+\s*(super\.getCout\s*\(\s*\)|this\.\w+)|super\.getCout\s*\(\s*\)\s*\+\s*(this\.)?\w+\.getCout/, 'this.pizza.getCout() + super.getCout()'),
        chk('Temps de cuisson : maximum', /Math\.max\s*\([\s\S]*getTempsCuisson\s*\(\s*\)/, 'Math.max(this.pizza.getTempsCuisson(), super.getTempsCuisson())'),
        chk('Main : pâte puis décorations empilées', /Pizza\s+(\w+)\s*=\s*new\s+Pate\s*\([\s\S]*=\s*new\s+Fond\s*\([\s\S]*=\s*new\s+Garniture\s*\([\s\S]*=\s*new\s+Garniture\s*\(/, 'Pizza p = new Pate(…); p = new Fond(p, …); p = new Garniture(p, …);'),
      ],
    },

    {
      id: 'gestion-pizza', title: 'Observer et calculer — GestionPizza', src: 'A24 III.7 à III.9',
      brief: "Le four (observable) notifie chaque fois qu'une pizza est enfournée ou sortie. GestionPizza l'observe : attributs long debutCuisson (0 au départ) et ArrayList de Long dureeCuisson. update(Observable o) : si debutCuisson vaut 0, on retient l'heure (System.currentTimeMillis()), sinon on stocke la durée écoulée et on remet debutCuisson à 0. Puis tempsMoyenCuisson(Pizza p) renvoie la durée moyenne (long) et lève et propage TempsMoyenCuissonTropLong si elle dépasse le temps de cuisson prévu de la pizza (en minutes).",
      key: ["Une notification sur deux est un **début** de cuisson, l'autre une **fin** : debutCuisson sert d'interrupteur.", "Remets `debutCuisson` à 0 après avoir stocké la durée, sinon la pizza suivante est faussée.", "Moyenne : attention à la **division par zéro** si la liste est vide.", "Unités : millisecondes d'un côté, minutes de l'autre. Le sujet ne le précise pas : écris ta conversion en commentaire."],
      solution: [
        seg(`
public class GestionPizza implements Observer {`),
        seg(`
    private long debutCuisson;`, 'att'),
        seg(`
    private ArrayList<Long> dureeCuisson;`, 'att'),
        seg(`
    public GestionPizza() {
        this.debutCuisson = 0;
        this.dureeCuisson = new ArrayList<Long>();
    }`),
        seg(`
    public void update(Observable o) {
        if (this.debutCuisson == 0) {
            this.debutCuisson = System.currentTimeMillis();
        } else {
            this.dureeCuisson.add(System.currentTimeMillis() - this.debutCuisson);
            this.debutCuisson = 0;
        }
    }`, 'm'),
        seg(`
    public long tempsMoyenCuisson(Pizza p) throws TempsMoyenCuissonTropLong {
        if (this.dureeCuisson.isEmpty()) {
            return 0;
        }
        long somme = 0;
        for (Long duree : this.dureeCuisson) {
            somme += duree;
        }
        long moyenne = somme / this.dureeCuisson.size();
        if (moyenne > p.getTempsCuisson() * 60 * 1000) {
            throw new TempsMoyenCuissonTropLong("Cuisson trop longue : " + moyenne + " ms");
        }
        return moyenne;
    }`, 'm'),
        seg(`
}`),
      ],
      distractors: ['public class GestionPizza extends Observable {', '            throws new TempsMoyenCuissonTropLong();', '    public void notify(Observable o) {'],
      checks: [
        chk('implements Observer', /class\s+GestionPizza\s+implements\s+Observer/, 'public class GestionPizza implements Observer'),
        chk('Attributs initialisés', /debutCuisson\s*=\s*0[\s\S]*new\s+ArrayList\s*<\s*(Long)?\s*>|new\s+ArrayList\s*<\s*(Long)?\s*>[\s\S]*debutCuisson\s*=\s*0/, 'debutCuisson = 0; dureeCuisson = new ArrayList<Long>();'),
        chk('update(Observable o)', /public\s+void\s+update\s*\(\s*Observable\s+\w+\s*(,\s*Object\s+\w+\s*)?\)/, 'public void update(Observable o)'),
        chk('Début : heure retenue', /debutCuisson\s*==\s*0[\s\S]*debutCuisson\s*=\s*System\.currentTimeMillis\s*\(\s*\)/, 'if (debutCuisson == 0) debutCuisson = System.currentTimeMillis();'),
        chk('Fin : durée stockée', /\.add\s*\(\s*System\.currentTimeMillis\s*\(\s*\)\s*-\s*(this\.)?debutCuisson\s*\)|\.add\s*\(\s*\w+\s*\)/, 'dureeCuisson.add(System.currentTimeMillis() - debutCuisson);'),
        chk('Moyenne : somme / size()', /\/\s*(this\.)?dureeCuisson\.size\s*\(\s*\)/, 'somme / this.dureeCuisson.size()'),
        chk('throws dans la signature', /long\s+tempsMoyenCuisson\s*\(\s*Pizza\s+\w+\s*\)\s*throws\s+TempsMoyenCuissonTropLong/, 'public long tempsMoyenCuisson(Pizza p) throws TempsMoyenCuissonTropLong'),
        chk('Exception levée', /if\s*\([\s\S]*?getTempsCuisson\s*\(\s*\)[\s\S]*?throw\s+new\s+TempsMoyenCuissonTropLong\s*\(/, 'if (moyenne > p.getTempsCuisson() …) { throw new TempsMoyenCuissonTropLong(…); }'),
      ],
    },

    {
      id: 'agence', title: "Observateur — l'AgenceLocation", src: 'A22 III.6 à III.8',
      brief: "AgenceLocation est tenue informée de tout changement d'état d'un véhicule en service. Attributs : coût de maintenance de la flotte (double), véhicules en service, voitures hors service, utilitaires hors service. Quand elle est notifiée, elle rend le véhicule hors service (setEnService), le retire de la liste en service et l'ajoute dans la liste appropriée. Annexe : interface Observer avec update(Observable o, Object arg). Donne la classe AgenceLocation et, en commentaire, la première ligne de Vehicule et les lignes de notification à ajouter dans son run().",
      key: ["`update(Observable o, Object arg)` : l'annexe d'A22 a **deux** paramètres.", "`instanceof Voiture` pour choisir la liste.", "Vehicule : `extends Observable implements Runnable`, avec `setChanged(); notifyObservers();` quand le seuil critique est atteint.", "Plusieurs véhicules (threads) peuvent notifier en même temps : `synchronized` est un plus."],
      solution: [
        seg(`
public class AgenceLocation implements Observer {`),
        seg(`
    private double coutMaintenanceFlotte;
    private List<Vehicule> enService;
    private List<Voiture> voituresHorsService;
    private List<Utilitaire> utilitairesHorsService;`),
        seg(`
    public AgenceLocation() {
        this.coutMaintenanceFlotte = 0;
        this.enService = new ArrayList<Vehicule>();
        this.voituresHorsService = new ArrayList<Voiture>();
        this.utilitairesHorsService = new ArrayList<Utilitaire>();
    }`),
        seg(`
    public synchronized void update(Observable o, Object arg) {`),
        seg(`
        if (o instanceof Vehicule) {
            Vehicule v = (Vehicule) o;
            v.setEnService(false);
            this.enService.remove(v);`),
        seg(`
            if (v instanceof Voiture) {
                this.voituresHorsService.add((Voiture) v);
            } else {
                this.utilitairesHorsService.add((Utilitaire) v);
            }`),
        seg(`
        }
    }
}`),
        seg(`
/* Dans Vehicule :
public abstract class Vehicule extends Observable implements Runnable
et dans run(), après l'enregistrement du défaut :
    if (this.nbrCritiqueDefautsAtteint()) {
        this.setChanged();
        this.notifyObservers();
    }
*/`),
      ],
      distractors: ['public class AgenceLocation extends Observer {', '            this.enService.add(v);', 'public abstract class Vehicule implements Runnable extends Observable'],
      checks: [
        chk('AgenceLocation implements Observer', /class\s+AgenceLocation\s+implements\s+Observer/, 'Observer est une interface.'),
        chk('Trois listes', /(List|Set|Collection)\s*<\s*Vehicule\s*>[\s\S]*(List|Set|Collection)\s*<\s*\w+\s*>[\s\S]*(List|Set|Collection)\s*<\s*\w+\s*>/, 'En service, voitures hors service, utilitaires hors service.'),
        chk('update(Observable o, Object arg)', /void\s+update\s*\(\s*Observable\s+\w+\s*,\s*Object\s+\w+\s*\)/, "Signature de l'annexe B-4 : deux paramètres."),
        chk('Véhicule rendu hors service', /setEnService\s*\(\s*false\s*\)/, 'v.setEnService(false); : sa boucle run() s\'arrête.'),
        chk('Retiré de la liste en service', /\.remove\s*\(/, 'this.enService.remove(v);'),
        chk('Ajouté dans la bonne liste', /instanceof\s+(Voiture|Utilitaire)[\s\S]*\.add\s*\([\s\S]*\.add\s*\(/, 'if (v instanceof Voiture) … add … else … add …'),
        chk('Vehicule extends Observable implements Runnable', /class\s+Vehicule\s+extends\s+Observable\s+implements\s+Runnable/, 'extends avant implements.'),
        chk('Notification si le seuil critique est atteint', /nbrCritiqueDefautsAtteint\s*\(\s*\)[\s\S]*setChanged\s*\(\s*\)[\s\S]*notifyObservers\s*\(/, 'if (nbrCritiqueDefautsAtteint()) { setChanged(); notifyObservers(); }'),
      ],
    },

    {
      id: 'visiteur-vehicule', title: 'Visiteur — le contrat de maintenance', src: 'A22 III.9 à III.11',
      brief: "L'interface VisiteurVehicule a une seule méthode, public void visit(Vehicule v). VisiteurVoitureContratBasique calcule le coût de maintenance du véhicule en cumulant tous ses codes de défaut (getters getDefautsElectriques() et getDefautsMecaniques(), setter setCoutMaintenance). Donne l'interface, ce visiteur, la méthode accept de Vehicule, et la méthode setCoutMaintenanceFlotte() d'AgenceLocation, qui parcourt les deux listes hors service et met à jour coutMaintenanceFlotte (VisiteurUtilitaireContratBasique existe déjà).",
      key: ["Le visiteur porte l'algorithme ; le véhicule ne fait que l'accueillir : `visiteur.visit(this);`.", "Nouveau contrat = nouvelle classe, sans toucher à Voiture ni Utilitaire.", "Dans l'agence : `v.accept(visiteur)` **puis** `coût += v.getCoutMaintenance()`.", "Remets le total à 0 avant de recalculer."],
      solution: [
        seg(`
public interface VisiteurVehicule {
    public void visit(Vehicule v);
}`),
        seg(`
public class VisiteurVoitureContratBasique implements VisiteurVehicule {
    public void visit(Vehicule v) {
        double cout = 0;
        for (Integer defaut : v.getDefautsElectriques()) {
            cout += defaut;
        }
        for (Integer defaut : v.getDefautsMecaniques()) {
            cout += defaut;
        }
        v.setCoutMaintenance(cout);
    }
}`),
        seg(`
// dans Vehicule
    public void accept(VisiteurVehicule visiteur) {
        visiteur.visit(this);
    }`),
        seg(`
// dans AgenceLocation
    public void setCoutMaintenanceFlotte() {
        this.coutMaintenanceFlotte = 0;
        VisiteurVehicule contratVoiture = new VisiteurVoitureContratBasique();
        VisiteurVehicule contratUtilitaire = new VisiteurUtilitaireContratBasique();`),
        seg(`
        for (Voiture v : this.voituresHorsService) {
            v.accept(contratVoiture);
            this.coutMaintenanceFlotte += v.getCoutMaintenance();
        }`, 'b'),
        seg(`
        for (Utilitaire u : this.utilitairesHorsService) {
            u.accept(contratUtilitaire);
            this.coutMaintenanceFlotte += u.getCoutMaintenance();
        }`, 'b'),
        seg(`
    }`),
      ],
      distractors: ['        visiteur.accept(this);', '            contratVoiture.accept(v);', 'public class VisiteurVoitureContratBasique extends VisiteurVehicule {'],
      checks: [
        chk('Interface avec visit(Vehicule v)', /interface\s+VisiteurVehicule\s*\{[\s\S]*?void\s+visit\s*\(\s*Vehicule\s+\w+\s*\)\s*;/, 'public interface VisiteurVehicule { public void visit(Vehicule v); }'),
        chk('Le contrat implémente l\'interface', /class\s+VisiteurVoitureContratBasique\s+implements\s+VisiteurVehicule/, 'implements, pas extends.'),
        chk('Cumul des deux listes de défauts', /getDefautsElectriques\s*\(\s*\)[\s\S]*\+=[\s\S]*getDefautsMecaniques\s*\(\s*\)|getDefautsMecaniques\s*\(\s*\)[\s\S]*\+=[\s\S]*getDefautsElectriques\s*\(\s*\)/, 'Deux boucles : électriques et mécaniques.'),
        chk('Coût enregistré dans le véhicule', /\.setCoutMaintenance\s*\(/, 'v.setCoutMaintenance(cout);'),
        chk('accept(VisiteurVehicule)', /void\s+accept\s*\(\s*VisiteurVehicule\s+\w+\s*\)/, 'public void accept(VisiteurVehicule visiteur)'),
        chk('visit(this)', /\.visit\s*\(\s*this\s*\)/, "L'objet visité se passe lui-même."),
        chk('Flotte : accept sur chaque véhicule', /\.accept\s*\(\s*\w+[\s\S]*\.accept\s*\(\s*\w+/, 'v.accept(contratVoiture); et u.accept(contratUtilitaire);'),
        chk('Total cumulé', /coutMaintenanceFlotte\s*(\+=|=\s*(this\.)?coutMaintenanceFlotte\s*\+)[\s\S]*getCoutMaintenance|\+=\s*\w+\.getCoutMaintenance/, 'this.coutMaintenanceFlotte += v.getCoutMaintenance();'),
      ],
    },

    {
      id: 'serialisation', title: 'Sérialisation — sauvegarder une partie', src: 'TD Entrées/Sorties, ex. 1 et 2 (question de cours A21 à A23)',
      brief: "Rends la classe Partie sérialisable (attributs int tour, String joueur, et un attribut cache de type int qui ne doit pas être sauvegardé). Écris public void sauvegarder(String nomFichier) et public static Partie charger(String nomFichier), avec un try-with-resources, en propageant les exceptions.",
      key: ["`implements Serializable` : rien d'autre à écrire.", "`transient` sur ce qui ne doit pas être sauvegardé.", "Les flux s'emboîtent : `new ObjectOutputStream(new FileOutputStream(nom))`.", "`readObject()` renvoie un **Object** : transtypage, et `ClassNotFoundException` à déclarer."],
      solution: [
        seg(`
public class Partie implements Serializable {`),
        seg(`
    private static final long serialVersionUID = 1L;`, 'att'),
        seg(`
    private int tour;`, 'att'),
        seg(`
    private String joueur;`, 'att'),
        seg(`
    private transient int cache;`, 'att'),
        seg(`
    public void sauvegarder(String nomFichier) throws IOException {
        try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(nomFichier))) {
            oos.writeObject(this);
        }
    }`, 'm'),
        seg(`
    public static Partie charger(String nomFichier) throws IOException, ClassNotFoundException {
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(nomFichier))) {
            return (Partie) ois.readObject();
        }
    }`, 'm'),
        seg(`
}`),
      ],
      distractors: ['public class Partie extends Serializable {', '            return ois.readObject();', '            oos.write(this);'],
      checks: [
        chk('implements Serializable', /class\s+Partie\s+implements\s+Serializable/, 'Interface marqueur, sans méthode.'),
        chk('Attribut transient', /transient\s+int\s+\w+/, 'private transient int cache;'),
        chk('ObjectOutputStream sur un FileOutputStream', /new\s+ObjectOutputStream\s*\(\s*new\s+FileOutputStream\s*\(/, 'Un flux d\'objets décore un flux de fichier.'),
        chk('writeObject(this)', /\.writeObject\s*\(\s*this\s*\)/, 'oos.writeObject(this);'),
        chk('ObjectInputStream sur un FileInputStream', /new\s+ObjectInputStream\s*\(\s*new\s+FileInputStream\s*\(/, 'new ObjectInputStream(new FileInputStream(nomFichier))'),
        chk('readObject transtypé en Partie', /\(\s*Partie\s*\)\s*\w+\.readObject\s*\(\s*\)/, '(Partie) ois.readObject()'),
        chk('Fermeture : try-with-resources ou close()', /try\s*\(\s*Object|\.close\s*\(\s*\)/, 'try (ObjectOutputStream oos = …) { … }'),
        chk('Exceptions propagées', /throws\s+(IOException|Exception)[\s\S]*throws\s+[\w\s,]*(ClassNotFoundException|Exception)/, 'throws IOException, ClassNotFoundException'),
      ],
    },

    {
      id: 'mvc-lampe', title: 'MVC — la lampe et son bouton', src: 'TP 5 (MVC), question de cours A22 à A24',
      brief: "La Lampe (modèle) a un état allumee et une méthode basculer() qui l'inverse et prévient ses observateurs. VueLampe (vue) affiche l'état dans un JLabel à chaque notification, avec update(Observable o, Object arg). ControleurLampe (contrôleur) reçoit une Lampe et un JButton : un clic sur le bouton bascule la lampe. Donne les trois classes.",
      key: ["Le modèle ne connaît **ni** la vue **ni** le contrôleur.", "La vue ne fait qu'afficher : elle observe.", "Le contrôleur **traduit** : clic → appel de méthode sur le modèle. Il n'affiche rien.", "ActionListener a une seule méthode : classe anonyme ou lambda."],
      solution: [
        seg(`
public class Lampe extends Observable {
    private boolean allumee = false;
    public boolean isAllumee() { return this.allumee; }
    public void basculer() {
        this.allumee = !this.allumee;
        this.setChanged();
        this.notifyObservers();
    }
}`),
        seg(`
public class VueLampe implements Observer {
    private JLabel etat = new JLabel("éteinte");
    public void update(Observable o, Object arg) {
        if (o instanceof Lampe) {
            Lampe l = (Lampe) o;
            this.etat.setText(l.isAllumee() ? "allumée" : "éteinte");
        }
    }
}`),
        seg(`
public class ControleurLampe {
    public ControleurLampe(Lampe lampe, JButton bouton) {`),
        seg(`
        bouton.addActionListener(new ActionListener() {
            public void actionPerformed(ActionEvent e) {
                lampe.basculer();
            }
        });`),
        seg(`
    }
}`),
      ],
      distractors: ['public class Lampe implements Observable {', '        bouton.addObserver(new ActionListener() {', '                etat.setText("allumée");'],
      checks: [
        chk('Modèle observable', /class\s+Lampe\s+extends\s+Observable/, 'public class Lampe extends Observable'),
        chk('Le modèle notifie', /setChanged\s*\(\s*\)\s*;[\s\S]*notifyObservers\s*\(/, 'setChanged(); notifyObservers();'),
        chk('Vue observatrice', /class\s+VueLampe\s+(extends\s+\w+\s+)?implements\s+Observer/, 'public class VueLampe implements Observer'),
        chk('update met à jour le JLabel', /void\s+update\s*\([\s\S]*setText\s*\(/, 'update(…) { … etat.setText(…); }'),
        chk('Écouteur inscrit sur le bouton', /\.addActionListener\s*\(/, 'bouton.addActionListener(…)'),
        chk('Action : appel au modèle', /(actionPerformed\s*\(\s*ActionEvent\s+\w+\s*\)|->)[\s\S]*\.basculer\s*\(\s*\)/, 'actionPerformed(ActionEvent e) { lampe.basculer(); } ou e -> lampe.basculer()'),
      ],
    },

    {
      id: 'lambda-calculer', title: 'Interface fonctionnelle et lambda — Calculer', src: 'A23 I.6 et A24 I.5 (cours Lambdas)',
      brief: "Écris l'interface fonctionnelle Calculer dont la méthode operation reçoit deux int et renvoie un int. Dans le main d'une classe Test : crée une addition avec une classe anonyme, la même addition et une multiplication avec des lambdas, affiche le résultat de chacune pour 3 et 4, puis, avec un stream, affiche les éléments supérieurs à 10 d'une liste d'entiers.",
      key: ["Une seule méthode abstraite : interface fonctionnelle.", "`operation` renvoie un **int** : `(a, b) -> a + b` est alors correcte. Avec `void`, elle ne compilerait pas.", "Une lambda ne s'exécute qu'à l'**appel** de la méthode : `addition.operation(3, 4)`."],
      solution: [
        seg(`
public interface Calculer {
    public int operation(int x, int y);
}`),
        seg(`
public class Test {
    public static void main(String[] args) {`),
        seg(`
        Calculer addition = new Calculer() {
            public int operation(int x, int y) {
                return x + y;
            }
        };`),
        seg(`
        Calculer additionL = (a, b) -> a + b;
        Calculer multiplication = (a, b) -> a * b;`),
        seg(`
        System.out.println(addition.operation(3, 4));
        System.out.println(additionL.operation(3, 4));
        System.out.println(multiplication.operation(3, 4));`),
        seg(`
        List<Integer> nombres = Arrays.asList(4, 12, 9, 25);
        nombres.stream().filter(n -> n > 10).forEach(System.out::println);`),
        seg(`
    }
}`),
      ],
      distractors: ['    public void operation(int x, int y);', '        Calculer soustraction = (a, b) -> { a - b; };', '        Calculer addition = new Calculer(3, 4);'],
      checks: [
        chk('Interface avec une méthode qui renvoie int', /interface\s+Calculer\s*\{\s*(public\s+)?(abstract\s+)?int\s+operation\s*\(\s*int\s+\w+\s*,\s*int\s+\w+\s*\)\s*;/, 'public int operation(int x, int y);'),
        chk('Classe anonyme', /new\s+Calculer\s*\(\s*\)\s*\{[\s\S]*?return/, 'new Calculer() { public int operation(…) { return … } };'),
        chk("Lambda d'addition", /=\s*\(\s*(int\s+)?\w+\s*,\s*(int\s+)?\w+\s*\)\s*->\s*(\{\s*return\s+)?\w+\s*\+\s*\w+/, '(a, b) -> a + b'),
        chk('Lambda de multiplication', /->\s*(\{\s*return\s+)?\w+\s*\*\s*\w+/, '(a, b) -> a * b'),
        chk('Appel de la méthode fonctionnelle', /\.operation\s*\(\s*3\s*,\s*4\s*\)/, 'addition.operation(3, 4)'),
        chk('Stream : filter puis forEach', /\.stream\s*\(\s*\)[\s\S]*\.filter\s*\([\s\S]*\.forEach\s*\(/, 'nombres.stream().filter(n -> n > 10).forEach(System.out::println);'),
      ],
    },
  ];

  O.data.forge = (O.data.forge || []).concat(exercises.map((ex) => ({ ...ex, kind: 'final' })));
})(typeof window !== 'undefined' ? window : globalThis);
