/**
 * codex-final.js — Chapitres 15 à 21 des Archives : le programme d'après-médian
 * (exceptions, threads, événements et MVC, entrées/sorties, lambdas, patrons,
 * méthode du final). S'ajoute à O.data.codex, même format que codex.js.
 *
 * Choix non évidents :
 *  - fichier séparé de codex.js : le final porte sur toute l'année, mais
 *    `final: true` permet au sommaire de distinguer les deux moitiés ;
 *  - les textes sont entre guillemets doubles (pas d'apostrophe à échapper),
 *    le Java dans des gabarits passés à `J`, qui retire les lignes de bord ;
 *  - l'ordre des chapitres suit le cours, sauf le 21, qui synthétise les finals.
 * Invariant : à charger après codex.js. Les programmes complets sont compilés
 * avec javac avant d'être publiés ici.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  O.data = O.data || {};
  const J = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

  const chapters = [
    {
      id: 'exceptions', num: '15', title: 'Exceptions : Catch or Specify', exam: 'question I.2 de tous les finals A21 à A24, et une question de code à chaque fois',
      blocks: [
        { t: 'vega', s: "Cadet, voici la question la plus sûre du final. « Catch or Specify » est tombé quatre années de suite, mot pour mot. À la fin de ce chapitre, tu dois pouvoir l'écrire sans réfléchir." },
        { t: 'p', s: "Une **exception** est un événement qui interrompt le déroulement normal du programme : division impossible, fichier absent, référence nulle. En Java, c'est un **objet**, créé à l'endroit du problème, qui remonte la **pile d'appels** de méthode en méthode jusqu'à un bloc capable de la traiter. Si personne ne la traite, elle sort du `main` et le programme s'arrête en affichant la pile." },
        { t: 'h', s: "Catch or Specify" },
        { t: 'copy', s: "Toute méthode susceptible de lever une exception contrôlée doit choisir. **Catch** : elle la capture et la traite sur place, avec un bloc `try { … } catch (MonException e) { … }`. **Specify** : elle ne la traite pas et déclare dans sa signature qu'elle la propage à la méthode appelante, avec `throws MonException`. Si elle ne fait ni l'un ni l'autre, le programme ne compile pas." },
        { t: 'table', head: ['Mot-clé', 'Où ?', 'Rôle'], rows: [
          ['`try`', 'dans une méthode', "entoure les instructions qui peuvent lever une exception"],
          ['`catch`', 'après le `try`', "traite un type d'exception"],
          ['`finally`', 'après les `catch`', "s'exécute **toujours**, exception ou non (libérer une ressource)"],
          ['`throw`', 'dans le corps', "**lève** l'exception : `throw new MonException(\"…\");`"],
          ['`throws`', 'dans la **signature**', "**déclare** la propagation : `void f() throws MonException`"],
        ] },
        { t: 'trap', s: "`throw` et `throws` : sans s, on lance un objet ; avec s, on prévient l'appelant. L'énoncé dit « lever **et** propager » : il faut les deux." },
        { t: 'h', s: "La hiérarchie des exceptions" },
        { t: 'uml', d: { title: "Hiérarchie des exceptions", classes: [
          { id: 'T', name: 'Throwable', x: 230, y: 10, attrs: [], methods: ['+ getMessage() : String', '+ getCause() : Throwable', '+ printStackTrace() : void'] },
          { id: 'E', name: 'Error', x: 30, y: 170, attrs: [], methods: [] },
          { id: 'X', name: 'Exception', x: 330, y: 170, attrs: [], methods: [] },
          { id: 'R', name: 'RuntimeException', x: 160, y: 270, attrs: [], methods: [] },
          { id: 'I', name: 'IOException', x: 360, y: 270, attrs: [], methods: [] },
          { id: 'M', name: 'MonException', x: 520, y: 270, attrs: [], methods: [] },
          { id: 'N', name: 'NullPointerException', x: 20, y: 370, attrs: [], methods: [] },
          { id: 'C', name: 'ClassCastException', x: 250, y: 370, attrs: [], methods: [] }],
          edges: [{ from: 'E', to: 'T', kind: 'inherit' }, { from: 'X', to: 'T', kind: 'inherit' }, { from: 'R', to: 'X', kind: 'inherit' }, { from: 'I', to: 'X', kind: 'inherit' }, { from: 'M', to: 'X', kind: 'inherit' }, { from: 'N', to: 'R', kind: 'inherit' }, { from: 'C', to: 'R', kind: 'inherit' }] } },
        { t: 'list', items: [
          "**Contrôlées** (*checked*) : `Exception` et ses filles, sauf `RuntimeException`. Le compilateur impose Catch or Specify. Exemples : `IOException`, `InterruptedException`, `ClassNotFoundException`, les tiennes.",
          "**Non contrôlées** (*unchecked*) : `RuntimeException` et ses filles. Ce sont en général des bogues : `NullPointerException`, `ClassCastException`, `ArrayIndexOutOfBoundsException`, `ArithmeticException`. Rien n'est imposé.",
          "**Erreurs** : `Error` et ses filles, problèmes graves de la JVM (`OutOfMemoryError`). On ne les traite pas.",
        ] },
        { t: 'h', s: "Créer, lever, propager, traiter" },
        { t: 'code', s: J(`
// 1. Créer sa propre exception : une classe qui hérite d'Exception
public class MaxUsingException extends Exception {
    public MaxUsingException(String message) {
        super(message);              // le message sera rendu par getMessage()
    }
}

public class Lampe {
    private int nbAllumages = 0;

    // 2. Lever (throw) et propager (throws)
    public void allumer() throws MaxUsingException {
        if (this.nbAllumages >= 100) {
            throw new MaxUsingException("La lampe est usée");
        }
        this.nbAllumages++;          // pas exécuté si l'exception est levée
    }

    // 3. Traiter
    public static void main(String[] args) {
        Lampe l = new Lampe();
        try {
            l.allumer();
        } catch (MaxUsingException e) {
            System.out.println(e.getMessage());
        } finally {
            System.out.println("Toujours affiché");
        }
    }
}`) },
        { t: 'trap', s: "Dans une méthode qui doit **propager**, n'écris pas de `try/catch` autour du `throw` : l'exception serait capturée sur place et l'appelant ne saurait rien. Les finals demandent « lever puis propager » : `throw` dans un `if`, `throws` dans la signature, rien d'autre." },
        { t: 'h', s: "Suivre la pile d'appels" },
        { t: 'p', s: "Exemple du cours : `main` appelle methode_1, qui appelle methode_2, qui appelle methode_3. Chaque méthode affiche « Entrée », puis « Sortie ». Si methode_3 lève une exception que personne ne traite avant `main`, on voit les **trois entrées et aucune sortie** : chaque méthode est abandonnée à l'endroit de l'appel. Le programme reprend **après** le `catch` du `main`, pas à l'endroit de l'erreur." },
        { t: 'h', s: "Compléments du cours" },
        { t: 'list', items: [
          "**Du spécifique au général** : les `catch` sont testés dans l'ordre. `catch (Exception e)` placé avant `catch (IOException e)` est une **erreur de compilation** : le second bloc est inaccessible.",
          "**Multi-catch** : `catch (IOException | ClassNotFoundException e)` traite plusieurs types de la même façon.",
          "**Plusieurs `throws`** : `void f() throws IOException, ClassNotFoundException`.",
          "**try-with-resources** : `try (BufferedReader br = new BufferedReader(new FileReader(\"f.txt\"))) { … }` ferme automatiquement la ressource, à condition que sa classe implémente `AutoCloseable`.",
          "**Chaînage** : `e2.initCause(e); throw e2;` ou `super(message, cause)`. On garde l'exception d'origine, relue avec `getCause()` (« Caused by » dans la pile).",
        ] },
      ],
      quiz: [
        { q: "Que signifie « Specify » dans « Catch or Specify » ?", c: ['Traiter l\'exception dans un bloc catch, sur place', 'Déclarer avec throws que la méthode la propage', 'Créer sa propre classe, qui hérite d\'Exception', 'Afficher la pile d\'appels avant de continuer'], a: 1, why: "Specify : la signature annonce `throws MonException`, et c'est l'appelant qui devra traiter." },
        { q: "Quelle ligne LÈVE une exception ?", c: ["`public void f() throws BadException`", "`throw new BadException(\"…\");`", "`catch (BadException e)`", "`throws new BadException();`"], a: 1, why: "`throw` (sans s) lance un objet. `throws` ne s'écrit que dans la signature." },
        { q: "Laquelle est contrôlée (le compilateur impose de la traiter ou de la déclarer) ?", c: ['NullPointerException', 'ClassCastException', 'InterruptedException', 'ArithmeticException'], a: 2, why: "Les trois autres héritent de RuntimeException : non contrôlées." },
        { q: "`try { … } catch (Exception e) { … } catch (IOException e) { … }`", c: ['Compile : le second bloc traite les IOException', 'Ne compile pas : le premier catch les traite déjà', 'Compile, mais lève une ClassCastException à l\'exécution', 'Ne compile pas : un seul catch est autorisé par try'], a: 1, why: "Il faut aller du plus spécifique au plus général." },
        { q: "methode_1 appelle methode_2, qui lève une exception propagée. L'instruction qui suit l'appel dans methode_1…", c: ["s'exécute normalement", "s'exécute après le catch", "n'est pas exécutée", "s'exécute avant l'exception"], a: 2, why: "Sans catch dans methode_1, elle est abandonnée à l'endroit de l'appel." },
        { q: "Quand le bloc `finally` s'exécute-t-il ?", c: ["Seulement si une exception est levée", "Seulement si aucune exception n'est levée", "Dans tous les cas", "Seulement si le catch échoue"], a: 2, why: "C'est l'endroit pour libérer une ressource, exception ou non." },
        { q: "Comment créer une exception contrôlée CourseMalGereeException ?", c: ["`class CourseMalGereeException implements Exception`", "`class CourseMalGereeException extends Exception`", "`class CourseMalGereeException extends Error`", "`exception CourseMalGereeException { }`"], a: 1, why: "Exception est une classe : on en hérite, et le constructeur appelle `super(message)`." },
        { q: "Quelle condition une classe doit-elle remplir pour être utilisée dans un try-with-resources ?", c: ["Implémenter Serializable", "Implémenter AutoCloseable", "Hériter d'Exception", "Être final"], a: 1, why: "La ressource est fermée automatiquement par sa méthode close()." },
      ],
    },

    {
      id: 'threads', num: '16', title: 'Programmation concurrente', exam: 'question I.4 des finals A22 à A24, et le cœur de la partie code (Runnable, producteur / consommateur)',
      blocks: [
        { t: 'vega', s: "C'est le chapitre qui rapporte le plus de points : une question de cours **et** plusieurs questions de code à chaque final. Le vocabulaire change (vélo, four à pizza, borne RFID, jouet), mais c'est toujours le même programme." },
        { t: 'p', s: "Un **thread** (processus léger) est un flot d'instructions qui s'exécute de façon autonome dans la JVM, en partageant la mémoire avec les autres. Un **processus lourd** a sa propre mémoire. Au lancement, un premier thread exécute le `main`." },
        { t: 'h', s: "Rendre un objet autonome" },
        { t: 'code', s: J(`
public class Vehicule implements Runnable {
    private static final int PERIODE = 1000;     // constante partagée, en ms
    private boolean enService = false;

    public void miseEnService() {                // démarre le flot autonome
        this.enService = true;
        Thread t = new Thread(this);             // this est le Runnable
        t.start();                               // la JVM appellera run()
    }

    public void run() {                          // le flot d'instructions autonome
        while (this.enService) {
            System.out.println("Je roule");
            try {
                Thread.sleep(PERIODE);           // pause d'une seconde
            } catch (InterruptedException e) {   // exception contrôlée : Catch
                e.printStackTrace();
            }
        }
    }
}`) },
        { t: 'table', head: ['', '`implements Runnable`', '`extends Thread`'], rows: [
          ['Démarrage', '`new Thread(this).start();`', '`this.start();`'],
          ['Héritage', "la classe peut encore hériter d'une autre", "plus d'autre héritage possible"],
          ['Aux finals', "**toujours celle-ci**", 'rarement'],
        ] },
        { t: 'trap', s: "`t.run()` n'est pas `t.start()` ! Appeler `run()` directement exécute la méthode **dans le thread courant**, comme un appel ordinaire : aucun nouveau thread. On appelle `start()`, et c'est la JVM qui appelle `run()`." },
        { t: 'trap', s: "`run()` est imposée par l'interface Runnable sans `throws` : tu ne peux pas y ajouter `throws InterruptedException`. Dans `run()`, le `try/catch` est obligatoire autour de `sleep` et `wait`." },
        { t: 'h', s: "Les états d'un thread" },
        { t: 'list', items: [
          "**Initial** : créé par `new Thread(…)`, pas encore démarré.",
          "**Runnable** : après `start()`, prêt ou en cours. L'ordonnanceur (préemptif) choisit qui a le processeur : l'ordre d'exécution n'est **pas prévisible**.",
          "**Bloqué / en attente** : `sleep`, `wait`, `join` ou attente d'un verrou.",
          "**Terminé** : `run()` est finie. On ne redémarre pas un thread terminé.",
        ] },
        { t: 'p', s: "`Thread.sleep(ms)` endort le thread courant. `t.join()` attend la fin de `t`. `Thread.currentThread().getName()` donne le nom du thread courant." },
        { t: 'h', s: "Exclusion mutuelle et synchronisation conditionnelle" },
        { t: 'copy', s: "**L'exclusion mutuelle** garantit qu'un seul thread à la fois exécute les instructions qui accèdent à une ressource partagée. En Java : le mot-clé `synchronized` sur une méthode ou un bloc ; le thread prend le verrou (moniteur) de l'objet, les autres attendent. **La synchronisation conditionnelle** permet aux threads de coopérer : un thread qui a le verrou mais dont la condition n'est pas remplie se met en attente et libère le verrou, jusqu'à ce qu'un autre thread le réveille. En Java : `wait()`, `notify()` et `notifyAll()`, appelées sur l'objet verrouillé, donc dans du code `synchronized`." },
        { t: 'h', s: "Le modèle à connaître par cœur : producteur / consommateur" },
        { t: 'code', s: J(`
public class Four {
    private Pizza pizza = null;                  // la ressource partagée

    public synchronized void deposerPizza(Pizza p) throws InterruptedException {
        while (this.pizza != null) {             // condition d'ATTENTE : four plein
            this.wait();                         // libère le verrou et s'endort
        }
        this.pizza = p;                          // l'action
        this.notifyAll();                        // réveille les serveurs
    }

    public synchronized Pizza retirerPizza() throws InterruptedException {
        while (this.pizza == null) {             // condition d'ATTENTE : four vide
            this.wait();
        }
        Pizza sortie = this.pizza;
        this.pizza = null;
        this.notifyAll();                        // réveille les cuisiniers
        return sortie;
    }
}`) },
        { t: 'copy', s: "Méthode en cinq étapes, valable pour tous les sujets : 1) `synchronized` sur la méthode ; 2) `while (l'action est impossible) wait();` ; 3) l'action, qui met à jour l'état ; 4) `notifyAll();` ; 5) `return` si besoin. Et `throws InterruptedException` dans la signature." },
        { t: 'trap', s: "`while`, pas `if` : quand un thread est réveillé, un autre a pu passer avant lui et la condition peut être redevenue fausse. Il faut la **retester**." },
        { t: 'list', items: [
          "`wait()` **libère le verrou** ; `sleep()` **le garde**.",
          "`notify()` réveille un seul thread, choisi par la JVM ; `notifyAll()` les réveille tous. Avec plusieurs producteurs et consommateurs, utilise `notifyAll()`.",
          "`notify()` ne libère pas le verrou immédiatement : il est libéré à la fin de la méthode synchronized.",
          "Appeler `wait()` ou `notify()` sans détenir le verrou compile, mais lève une `IllegalMonitorStateException`.",
        ] },
        { t: 'h', s: "Traduire un énoncé en condition d'attente" },
        { t: 'table', head: ['Énoncé', 'Condition du `while`', 'Sujet'], rows: [
          ["Le four ne cuit qu'une pizza : le cuisinier attend une place", '`this.pizza != null`', 'A24'],
          ["Un runner au tag 1 attend que le précédent ait le tag 2", '`this.idRFID == runner.getTag()`', 'A23'],
          ["Le robot doit respecter l'ordre d'empilement", '`this.pieces.size() != position`', 'A21'],
          ["Le robot emballeur attend que le jouet soit complet", '`this.pieces.size() < NB_PIECES`', 'A21'],
        ] },
      ],
      quiz: [
        { q: "Quel mot-clé concrétise l'exclusion mutuelle ?", c: ['wait', 'synchronized', 'static', 'notifyAll'], a: 1, why: "synchronized : un seul thread à la fois détient le verrou de l'objet." },
        { q: "Quelles méthodes concrétisent la synchronisation conditionnelle ?", c: ['start(), run() et interrupt()', 'sleep(), join() et yield()', 'wait(), notify(), notifyAll()', 'lock(), unlock() et tryLock()'], a: 2, why: "Elles s'appellent sur l'objet verrouillé, dans du code synchronized." },
        { q: "`Thread t = new Thread(vehicule); t.run();`", c: ['Démarre un nouveau thread qui exécute run()', 'Exécute run() dans le thread courant', 'Ne compile pas : run() est protégée', 'Lève une IllegalMonitorStateException'], a: 1, why: "Il faut appeler start(), qui crée le thread et provoque l'appel de run()." },
        { q: "Pourquoi `while (pizza != null) wait();` et non `if` ?", c: ['Parce que wait() ne compile pas dans un if', 'Parce qu\'au réveil, la condition est à retester', 'Pour que le thread se réveille plus rapidement', 'Pour éviter d\'avoir à déclarer la méthode synchronized'], a: 1, why: "Un autre cuisinier réveillé en même temps a pu remplir le four." },
        { q: "Quelle différence entre wait() et sleep() ?", c: ['Aucune : wait() est l\'ancien nom de sleep()', 'wait() libère le verrou, sleep() le garde', 'sleep() libère le verrou, wait() le garde', 'wait() est statique, sleep() ne l\'est pas'], a: 1, why: "C'est ce qui permet à un autre thread d'entrer et de changer la condition." },
        { q: "Une classe hérite déjà de Personne et doit devenir autonome. Que faire ?", c: ['extends Personne, Thread', 'extends Personne implements Runnable', 'implements Personne, Runnable', 'Impossible'], a: 1, why: "Pas d'héritage multiple en Java : c'est l'intérêt de l'interface Runnable." },
        { q: "Dans `run()`, `Thread.sleep(1000)` sans try/catch :", c: ['compile, et l\'exception est ignorée', 'ne compile pas : run() ne peut pas déclarer throws', 'ne compile pas : sleep() exige un objet Thread', 'compile, mais lève une exception à chaque appel'], a: 1, why: "run() est définie sans throws dans Runnable : Catch est la seule possibilité." },
        { q: "Un runner au tag t ne s'identifie que si le tag précédent est différent. Condition du while :", c: ['`idRFID != runner.getTag()`', '`idRFID == runner.getTag()`', '`runner.getTag() == 1`', '`idRFID == 0`'], a: 1, why: "On écrit la condition d'ATTENTE : même tag que le précédent, donc on attend." },
      ],
    },

    {
      id: 'evenements', num: '17', title: 'Événements, Observateur et MVC', exam: 'question I.3 (MVC) des finals A22 à A24 ; Observateur dans tous les codes de final',
      blocks: [
        { t: 'vega', s: "Deux façons de savoir si la lampe est allumée : la regarder toutes les secondes, ou lui demander de te prévenir. Toute la programmation événementielle tient dans la seconde." },
        { t: 'p', s: "**Scrutation** (*polling*) : on interroge l'objet en boucle, ce qui gaspille le processeur. **Notification** : l'objet prévient ses abonnés quand il change. C'est le patron **Observateur**." },
        { t: 'h', s: "Observateur, version des finals" },
        { t: 'p', s: "Les sujets donnent en annexe `Observable` (classe) et `Observer` (interface). Tu n'écris pas ces deux types : tu les **utilises**." },
        { t: 'code', s: J(`
public class Four extends Observable {               // le sujet observé
    public void changerEtat() {
        // ... l'état change ...
        this.setChanged();                           // 1. je signale un changement
        this.notifyObservers();                      // 2. je préviens les abonnés
    }
}

public class VueFour implements Observer {           // l'observateur
    public void update(Observable o) {               // appelée automatiquement
        if (o instanceof Four) {                     // qui m'a prévenu ?
            System.out.println("Le four a changé");
        }
    }
}

// abonnement, dans le main ou un constructeur :
four.addObserver(new VueFour());`) },
        { t: 'trap', s: "Oublier `setChanged()` : `notifyObservers()` ne fait alors **rien**. Les deux lignes vont toujours ensemble, dans cet ordre, **après** la modification de l'état." },
        { t: 'trap', s: "Lis l'annexe : `update(Observable o)` en A23 et A24, `update(Observable o, Object arg)` en A22 (la version de java.util). Recopie la signature de **ton** sujet." },
        { t: 'p', s: "`java.util.Observable` est dépréciée depuis Java 9. Le cours et le TD utilisent aussi `java.beans` : un attribut `PropertyChangeSupport`, la méthode `firePropertyChange(\"kilometres\", ancien, nouveau)`, et des abonnés `PropertyChangeListener` avec `propertyChange(PropertyChangeEvent evt)`. Avantage : la classe observée garde son héritage libre, et on peut s'abonner à une seule propriété." },
        { t: 'h', s: "Les écouteurs graphiques" },
        { t: 'p', s: "Un composant graphique (la **source**) émet des **événements** vers les **écouteurs** (*listeners*) abonnés. Un écouteur est un objet dont la classe implémente l'interface correspondante." },
        { t: 'table', head: ['Événement', 'Source', 'Interface', 'Méthodes'], rows: [
          ['ActionEvent', 'bouton, menu, champ de texte', '`ActionListener`', '`actionPerformed` (une seule)'],
          ['MouseEvent', 'tout composant', '`MouseListener`', '`mouseClicked`, `mousePressed`, `mouseReleased`, `mouseEntered`, `mouseExited`'],
          ['KeyEvent', 'composant qui a le focus', '`KeyListener`', '`keyPressed`, `keyReleased`, `keyTyped`'],
          ['WindowEvent', 'fenêtre', '`WindowListener`', 'sept méthodes, dont `windowClosing`'],
        ] },
        { t: 'code', s: J(`
JButton bouton = new JButton("Allumer");

// 1. classe anonyme
bouton.addActionListener(new ActionListener() {
    public void actionPerformed(ActionEvent e) {
        lampe.allumer();
    }
});

// 2. la même chose en lambda (ActionListener est fonctionnelle)
bouton.addActionListener(e -> lampe.allumer());`) },
        { t: 'copy', s: "**Les adaptateurs (A21, I.4)** : implémenter `MouseListener` oblige à écrire ses cinq méthodes, même inutiles. Java fournit pour chaque écouteur à plusieurs méthodes une classe abstraite, l'**adaptateur** (`MouseAdapter`, `KeyAdapter`, `WindowAdapter`), qui implémente l'interface avec des méthodes **vides**. Il suffit d'en hériter et de ne redéfinir que les méthodes utiles. Si la classe hérite déjà d'une autre, on utilise une classe interne ou anonyme : `composant.addMouseListener(new MouseAdapter() { public void mouseClicked(MouseEvent e) { … } });`" },
        { t: 'h', s: "Le patron MVC" },
        { t: 'copy', s: "MVC sépare une application graphique en trois composants. Le **Modèle** contient les données et la logique de l'application ; il ne connaît pas l'affichage et prévient ses observateurs quand il change. La **Vue** présente le modèle à l'utilisateur ; elle observe le modèle et se met à jour quand elle est notifiée. Le **Contrôleur** reçoit les actions de l'utilisateur (clics, clavier) et les traduit en appels de méthodes sur le modèle. Intérêt : on peut changer l'interface, ou avoir plusieurs vues, sans toucher au modèle." },
        { t: 'uml', d: { title: 'MVC de la lampe', classes: [
          { id: 'O', name: 'Observable', x: 10, y: 10, attrs: [], methods: ['+ addObserver(o : Observer) : void', '+ notifyObservers() : void'] },
          { id: 'I', name: 'Observer', kind: 'interface', x: 420, y: 10, attrs: [], methods: ['+ update(o : Observable) : void'] },
          { id: 'M', name: 'Lampe', x: 60, y: 170, attrs: ['- allumee : boolean'], methods: ['+ allumer() : void', '+ eteindre() : void'] },
          { id: 'V', name: 'VueLampe', x: 450, y: 170, attrs: ['- image : JLabel'], methods: ['+ update(o : Observable) : void'] },
          { id: 'C', name: 'ControleurLampe', x: 230, y: 330, attrs: ['- lampe : Lampe', '- bouton : JButton'], methods: [] }],
          edges: [{ from: 'M', to: 'O', kind: 'inherit' }, { from: 'V', to: 'I', kind: 'realize' }, { from: 'C', to: 'M', kind: 'navig', label: 'modifie' }, { from: 'O', to: 'I', kind: 'navig', m2: '*' }] } },
        { t: 'h', s: "Swing en bref" },
        { t: 'list', items: [
          "`JFrame` est la fenêtre, `JPanel` un conteneur, puis viennent les composants : `JButton`, `JLabel`, `JTextField`…",
          "Le **gestionnaire de disposition** place les composants : `BorderLayout` (nord, sud, est, ouest, centre), `FlowLayout` (à la suite), `GridLayout` (grille), `BoxLayout` (pile).",
          "On finit par `fenetre.pack()` ou `setSize`, puis `setVisible(true)`.",
        ] },
      ],
      quiz: [
        { q: "Dans MVC, qui traduit les actions de l'utilisateur en appels sur les données ?", c: ['Le Modèle', 'La Vue', 'Le Contrôleur', "L'Observable"], a: 2, why: "Le contrôleur écoute l'utilisateur et appelle les méthodes du modèle." },
        { q: "Dans MVC, comment la Vue apprend-elle que le Modèle a changé ?", c: ['Elle l\'interroge en boucle, à intervalle régulier', 'Elle l\'observe, et il la notifie', 'Le contrôleur la redessine lui-même', 'Elle est recréée à chaque changement'], a: 1, why: "Patron Observateur : le modèle est Observable, la vue est Observer." },
        { q: "`this.pizza = p; this.notifyObservers();` : que se passe-t-il ?", c: ["Les observateurs sont prévenus", "Rien : il manque setChanged()", "Erreur de compilation", "Une exception est levée"], a: 1, why: "notifyObservers() n'appelle update que si un changement a été signalé." },
        { q: "Première ligne d'un observateur :", c: ['`class VueGrandeurPhysio extends Observer`', '`class VueGrandeurPhysio implements Observer`', '`class VueGrandeurPhysio extends Observable`', '`class VueGrandeurPhysio implements Observable`'], a: 1, why: "Observer est une interface (implements), Observable une classe (extends)." },
        { q: "On veut réagir seulement à mouseClicked. La solution Java adaptée :", c: ['Implémenter MouseListener avec une seule méthode', 'Hériter de MouseAdapter et redéfinir mouseClicked', 'Implémenter ActionListener et tester le type de clic', 'Déclarer la classe abstract pour omettre les autres méthodes'], a: 1, why: "L'adaptateur fournit une implémentation vide de toutes les méthodes." },
        { q: "Pourquoi ActionListener n'a-t-il pas d'adaptateur ?", c: ['C\'est une classe, on en hérite directement', 'Il n\'a qu\'une méthode : rien à éviter', 'Il est déprécié depuis les lambdas de Java 8', 'Il est final, donc impossible à adapter'], a: 1, why: "C'est aussi pour cela qu'on peut l'écrire en lambda : interface fonctionnelle." },
      ],
    },

    {
      id: 'flux', num: '18', title: 'Entrées / sorties et sérialisation', exam: 'sérialisation en A21, A22 et A23 ; classes mères des flux en A22',
      blocks: [
        { t: 'p', s: "Un **flux** est un canal ordonné de données entre le programme et une source ou une destination (fichier, clavier, réseau). On l'ouvre, on lit ou on écrit, on le ferme. Le paquetage est `java.io`." },
        { t: 'h', s: "Les quatre classes mères" },
        { t: 'copy', s: "Les flux se classent selon le **sens** (lecture ou écriture) et la **nature** des données (octets ou caractères). Octets : `InputStream` (lecture) et `OutputStream` (écriture). Caractères : `Reader` (lecture) et `Writer` (écriture). Ce sont quatre classes abstraites." },
        { t: 'table', head: ['', 'Lecture (entrée)', 'Écriture (sortie)'], rows: [
          ['**Octets**', '`InputStream` : FileInputStream, ObjectInputStream, DataInputStream', '`OutputStream` : FileOutputStream, ObjectOutputStream, DataOutputStream, PrintStream'],
          ['**Caractères**', '`Reader` : FileReader, BufferedReader, InputStreamReader', '`Writer` : FileWriter, BufferedWriter, PrintWriter'],
        ] },
        { t: 'p', s: "Moyen de s'y retrouver : *Stream* = octets, *Reader / Writer* = caractères. `InputStreamReader` fait le pont : il lit des octets et rend des caractères (utile pour le clavier, `System.in`)." },
        { t: 'h', s: "Les flux s'emboîtent : c'est un Décorateur" },
        { t: 'code', s: J(`
// Lire un fichier texte ligne par ligne
try (BufferedReader br = new BufferedReader(new FileReader("voitures.txt"))) {
    String ligne = br.readLine();
    while (ligne != null) {              // null : fin du fichier
        System.out.println(ligne);
        ligne = br.readLine();
    }
} catch (IOException e) {
    e.printStackTrace();
}

// Lire au clavier
BufferedReader clavier = new BufferedReader(new InputStreamReader(System.in));`) },
        { t: 'p', s: "`FileReader` sait lire dans un fichier ; `BufferedReader` l'**enveloppe** et ajoute une mémoire tampon et `readLine()`. Chaque filtre ajoute une fonctionnalité au flux qu'il décore." },
        { t: 'h', s: "La sérialisation" },
        { t: 'copy', s: "**La sérialisation** transforme l'état d'un objet en une suite d'octets, pour le sauvegarder ou le transmettre ; la **désérialisation** fait l'inverse. La classe de l'objet doit implémenter l'interface `Serializable`, une interface **marqueur**, sans méthode ; les objets qu'elle référence doivent l'être aussi. On envoie avec `writeObject(objet)` d'un `ObjectOutputStream`, on reçoit avec `readObject()` d'un `ObjectInputStream`. Un attribut qui ne doit pas être sauvegardé est déclaré `transient`." },
        { t: 'code', s: J(`
public class Partie implements Serializable {
    private static final long serialVersionUID = 1L;
    private int tour;
    private transient int cache;          // non sauvegardé : vaudra 0 au chargement

    public void sauvegarder(String nom) throws IOException {
        try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(nom))) {
            oos.writeObject(this);
        }
    }

    public static Partie charger(String nom) throws IOException, ClassNotFoundException {
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(nom))) {
            return (Partie) ois.readObject();     // readObject renvoie un Object
        }
    }
}`) },
        { t: 'list', items: [
          "`transient` : à la lecture, l'attribut prend sa **valeur par défaut** (0, false, null).",
          "Les attributs `static` ne sont pas sérialisés : ils appartiennent à la classe, pas à l'objet.",
          "`serialVersionUID` numérote la version de la classe. S'il a changé depuis la sauvegarde, la lecture lève une `InvalidClassException` (question du TD).",
          "Si un objet référencé n'est pas `Serializable`, l'écriture lève une `NotSerializableException`.",
        ] },
        { t: 'trap', s: "`Serializable` s'écrit après `implements`, et la classe n'a **aucune méthode à écrire**. Ne confonds pas `Serializable` (l'interface), `serialVersionUID` (la version) et `transient` (le mot-clé qui exclut)." },
        { t: 'p', s: "La classe `File` représente un **chemin**, pas un contenu : `exists()`, `isDirectory()`, `length()`, `listFiles()`, `delete()`." },
      ],
      quiz: [
        { q: "Classe mère pour LIRE des CARACTÈRES :", c: ['InputStream', 'Reader', 'Writer', 'OutputStream'], a: 1, why: "Reader / Writer pour les caractères, Input / OutputStream pour les octets." },
        { q: "Que doit faire une classe pour que ses objets soient sérialisables ?", c: ['Redéfinir writeObject() et readObject()', 'Implémenter Serializable, sans rien écrire de plus', 'Hériter de ObjectOutputStream ou de ObjectInputStream', 'Déclarer tous ses attributs transient ou static'], a: 1, why: "Serializable est une interface marqueur." },
        { q: "Un attribut ne doit pas être sauvegardé lors de la sérialisation. On le déclare…", c: ['`final`', '`transient`', '`static`', '`private`'], a: 1, why: "Au chargement, il prend la valeur par défaut de son type." },
        { q: "`Partie p = ois.readObject();`", c: ['Compile : le type est retrouvé dans le fichier', 'Ne compile pas : il manque un transtypage', 'Compile, mais lève une NotSerializableException', 'Ne compile pas : la méthode s\'appelle read()'], a: 1, why: "`(Partie) ois.readObject()`, et il faut aussi gérer ClassNotFoundException." },
        { q: "`new BufferedReader(new FileReader(\"f.txt\"))` illustre quel patron ?", c: ['Singleton', 'Composite', 'Décorateur', 'Visiteur'], a: 2, why: "BufferedReader est un Reader qui enveloppe un Reader et lui ajoute une fonctionnalité." },
        { q: "Que renvoie `readLine()` à la fin du fichier ?", c: ['""', '-1', 'null', 'Une exception'], a: 2, why: "D'où la boucle `while (ligne != null)`." },
      ],
    },

    {
      id: 'lambdas', num: '19', title: 'Interfaces fonctionnelles, lambdas et streams', exam: 'dernière question de cours des finals A23 et A24 ; « Est-ce une interface fonctionnelle ? » en A23 III.2',
      blocks: [
        { t: 'h', s: "Ce qu'une interface peut contenir" },
        { t: 'table', head: ['Méthode', 'Depuis', 'Corps ?', 'Usage'], rows: [
          ['abstraite (par défaut)', 'toujours', 'non', "à implémenter par la classe"],
          ['`default`', 'Java 8', 'oui', "héritée telle quelle, redéfinissable"],
          ['`static`', 'Java 8', 'oui', "appelée sur l'interface : `Orientable.lister()`"],
          ['`private`', 'Java 9', 'oui', "outil interne des méthodes default"],
        ] },
        { t: 'copy', s: "Une **interface fonctionnelle** contient **une seule méthode abstraite**, appelée méthode fonctionnelle (les méthodes `default` et `static` ne comptent pas). Exemples : `Runnable` (run), `ActionListener` (actionPerformed), `Comparator` (compare). `TypeDeCourse`, avec `accelerer()` et `ralentir()`, n'en est pas une : elle a deux méthodes abstraites." },
        { t: 'h', s: "Une lambda, c'est une classe anonyme en plus court" },
        { t: 'code', s: J(`
public interface DistanceStat {
    public double distance(Point p1, Point p2);       // une seule méthode abstraite
}

// classe anonyme
DistanceStat manhattan = new DistanceStat() {
    public double distance(Point p1, Point p2) {
        return Math.abs(p1.getX() - p2.getX()) + Math.abs(p1.getY() - p2.getY());
    }
};

// lambda équivalente : le compilateur connaît déjà les types
DistanceStat manhattanL = (a, b) -> Math.abs(a.getX() - b.getX()) + Math.abs(a.getY() - b.getY());

double d = manhattanL.distance(new Point(1, 2), new Point(1, 3));`) },
        { t: 'list', items: [
          "Aucun paramètre : `() -> System.out.println(\"Bonjour\")`",
          "Un seul : parenthèses facultatives, `e -> lampe.allumer()`",
          "Plusieurs : `(a, b) -> a + b`. L'expression **est** la valeur renvoyée, sans `return`.",
          "Bloc : `(a, b) -> { int s = a + b; return s; }`. Avec des accolades, le `return` est obligatoire si la méthode renvoie une valeur.",
        ] },
        { t: 'h', s: "La question qui revient (A23 I.6, A24 I.5)" },
        { t: 'p', s: "« Pourquoi `Calculer calcul = (a, b) -> a + b` échoue-t-elle à la compilation, sachant que la méthode fonctionnelle de Calculer est `public void operation(int x, int y)` ? »" },
        { t: 'copy', s: "Le corps d'une lambda doit être compatible avec la méthode fonctionnelle. Ici, `a + b` est une expression qui **produit un int**, alors que `operation` est déclarée **void** : elle ne renvoie rien. Le compilateur refuse. Correction : changer le prototype en `public int operation(int x, int y)`, ou écrire un corps qui agit sans rien renvoyer : `(a, b) -> System.out.println(a + b)`." },
        { t: 'h', s: "Références de méthodes" },
        { t: 'table', head: ['Forme', 'Exemple', 'Équivalent'], rows: [
          ['Méthode statique', '`Math::abs`', '`x -> Math.abs(x)`'],
          ["Méthode d'un objet précis", '`System.out::println`', '`x -> System.out.println(x)`'],
          ["Méthode de l'argument", '`String::length`', '`s -> s.length()`'],
          ['Constructeur', '`ArrayList::new`', '`() -> new ArrayList()`'],
        ] },
        { t: 'h', s: "Les streams" },
        { t: 'p', s: "Un **stream** traite les éléments d'une collection en trois étapes : une **source**, des opérations **intermédiaires** (chacune rend un stream), une opération **terminale** qui déclenche tout." },
        { t: 'code', s: J(`
List<Integer> mesures = Arrays.asList(120, 185, 140, 192);

mesures.stream()                      // 1. source
       .filter(m -> m > 180)          // 2. intermédiaire : garde 185 et 192
       .map(m -> "Violet : " + m)     //    intermédiaire : transforme
       .forEach(System.out::println); // 3. terminale

boolean danger = mesures.stream().anyMatch(m -> m > 190);   // true`) },
        { t: 'trap', s: "Sans opération terminale, **rien ne s'exécute** : `mesures.stream().filter(…)` seul ne fait rien. Et la collection d'origine n'est jamais modifiée." },
      ],
      quiz: [
        { q: "Une interface fonctionnelle contient exactement…", c: ["une méthode default", "une méthode abstraite", "une méthode au total", "aucune méthode"], a: 1, why: "Les méthodes default et static ne comptent pas." },
        { q: "`operation` est `void operation(int x, int y)`. Laquelle compile ?", c: ['`(a, b) -> a + b`', '`(a, b) -> System.out.println(a + b)`', '`(a, b) -> { return a + b; }`', '`a, b -> a * b`'], a: 1, why: "La méthode est void : la lambda ne doit pas produire de valeur." },
        { q: "TypeDeCourse déclare accelerer() et ralentir(). Est-elle fonctionnelle ?", c: ['Oui, puisque les deux méthodes sont void', 'Non, elle a deux méthodes abstraites', 'Oui, si on ajoute l\'annotation @Override', 'Non, il lui manque un attribut constant'], a: 1, why: "Réponse attendue en A23 III.2." },
        { q: "`(a, b) -> { a + b; }` pour `int operation(int, int)` :", c: ['Compile et renvoie la somme de a et b', 'Ne compile pas : il manque un return', 'Compile, mais renvoie toujours la valeur 0', 'Ne compile pas : il manque les types de a et b'], a: 1, why: "Écris `(a, b) -> a + b` ou `(a, b) -> { return a + b; }`." },
        { q: "`liste.stream().filter(x -> x > 3);`", c: ['Affiche les éléments supérieurs à 3', 'Rien : aucune opération terminale', 'Retire de la liste les éléments jusqu\'à 3', 'Ne compile pas : filter exige un collect'], a: 1, why: "Les opérations intermédiaires attendent une opération terminale." },
        { q: "`System.out::println` équivaut à…", c: ['`() -> System.out.println()`', '`x -> System.out.println(x)`', '`System.out.println`', '`x -> x.println()`'], a: 1, why: "Référence à la méthode d'un objet précis, System.out." },
      ],
    },

    {
      id: 'patrons-final', num: '20', title: 'Les patrons au final', exam: 'II.2 (reconnaître un patron) et partie III : Observateur, Stratégie, Décorateur, Visiteur',
      blocks: [
        { t: 'p', s: "Les finals combinent deux ou trois patrons dans une même application. Tu les connais déjà par la Forge ; voici comment ils s'y présentent, et les deux patrons du cours que le médian ne couvrait pas." },
        { t: 'table', head: ['Final', 'Patrons utilisés', "Où"], rows: [
          ['A24 Chez Francesco', 'Décorateur, producteur / consommateur, Observateur', 'Pizza, Four, GestionPizza'],
          ['A23 RunningHealthy', 'Stratégie, Observateur', 'TypeDeCourse, MonitoringPhysio'],
          ['A22 SimVehicleFleet', 'Observateur, Visiteur', 'AgenceLocation, VisiteurVehicule'],
          ['A21 Jouets', 'producteur / consommateur, Observateur', 'Jouet, RobotEmballeur'],
        ] },
        { t: 'h', s: "Stratégie : A23 II.2" },
        { t: 'copy', s: "La relation entre Runner et TypeDeCourse implémente le patron **Stratégie** (*Strategy*). Le runner possède une référence de type interface TypeDeCourse et lui **délègue** le comportement accélérer / ralentir. Les classes Rapide et Lent sont des stratégies interchangeables : on peut changer de type de course **pendant l'exécution**, sans modifier Runner." },
        { t: 'h', s: "Décorateur avec un décorateur abstrait : A24" },
        { t: 'p', s: "Quatre rôles : composant abstrait (Pizza), composant concret (Pate), décorateur abstrait (PizzaDecorateur : **est** une Pizza et **contient** une Pizza), décorateurs concrets (Fond, Garniture). Chaque getter redéfini **délègue** à la pizza décorée puis **ajoute** sa part." },
        { t: 'code', s: J(`
public double getCout() {
    return this.pizza.getCout() + super.getCout();   // la pizza décorée + ma part
}`) },
        { t: 'h', s: "Le patron État" },
        { t: 'p', s: "**Problème** : une voiture à boîte automatique réagit différemment à `drive()` selon qu'elle est à l'arrêt moteur éteint, à l'arrêt moteur allumé, en marche avant ou en marche arrière. Un `switch` sur un entier dans chaque méthode devient impossible à maintenir dès qu'on ajoute un état." },
        { t: 'p', s: "**Solution** : une classe abstraite `Etat` avec une méthode par action, une sous-classe par état. L'objet délègue à son état courant, et c'est l'état qui décide de la transition." },
        { t: 'uml', d: { title: 'Patron État', classes: [
          { id: 'V', name: 'Voiture', x: 10, y: 20, attrs: ['- etatCourant : Etat'], methods: ['+ drive() : void', '+ stop() : void', '+ setEtatCourant(e : Etat) : void'] },
          { id: 'E', name: 'Etat', kind: 'abstract', x: 420, y: 20, attrs: ['# voiture : Voiture'], methods: ['*+ drive() : void', '*+ stop() : void'] },
          { id: 'A', name: 'ArretMoteurON', x: 330, y: 210, attrs: [], methods: ['+ drive() : void', '+ stop() : void'] },
          { id: 'M', name: 'EnMarcheAvant', x: 560, y: 210, attrs: [], methods: ['+ drive() : void', '+ stop() : void'] }],
          edges: [{ from: 'V', to: 'E', kind: 'navig', m1: '1', m2: '1' }, { from: 'A', to: 'E', kind: 'inherit' }, { from: 'M', to: 'E', kind: 'inherit' }] } },
        { t: 'code', s: J(`
public class Voiture {
    private Etat etatCourant = new ArretMoteurON(this);
    public void drive() { this.etatCourant.drive(); }          // délègue
    public void setEtatCourant(Etat e) { this.etatCourant = e; }
}

public class ArretMoteurON extends Etat {
    public ArretMoteurON(Voiture v) { super(v); }
    public void drive() {
        System.out.println("La voiture avance");
        this.voiture.setEtatCourant(new EnMarcheAvant(this.voiture));   // transition
    }
}`) },
        { t: 'copy', s: "**État ou Stratégie ?** Même structure (un attribut vers une abstraction, à qui l'on délègue). Dans Stratégie, c'est le **client** qui choisit l'algorithme. Dans État, ce sont les **états eux-mêmes** qui font changer l'objet d'état, selon des transitions définies." },
        { t: 'h', s: "La Fabrique abstraite" },
        { t: 'p', s: "**Problème** : un catalogue doit créer des **familles** d'objets cohérentes (voiture, train et avion à hydrogène, ou les mêmes à énergie fossile) sans connaître leurs classes concrètes. **Solution** : une interface `FabriqueAbstraite` avec une méthode de création par produit, et une fabrique concrète par famille. Le client ne voit que l'interface." },
        { t: 'code', s: J(`
public interface FabriqueVehicule {
    public Voiture creerVoiture();
    public Train creerTrain();
}

public class FabriqueH2 implements FabriqueVehicule {
    public Voiture creerVoiture() { return new VoitureH2(); }
    public Train creerTrain() { return new TrainH2(); }
}`) },
        { t: 'p', s: "À retenir pour situer un patron : **création** (Singleton, Fabrique, Fabrique abstraite), **structure** (Décorateur, Composite, Adaptateur), **comportement** (Stratégie, État, Observateur, Visiteur, Template Method)." },
        { t: 'link', href: '#forge--apprendre', s: 'Revoir les leçons des 9 patrons du médian' },
      ],
      quiz: [
        { q: "Runner a un attribut `TypeDeCourse type` et peut en changer pendant la course. Quel patron ?", c: ['Décorateur', 'Stratégie', 'Singleton', 'Composite'], a: 1, why: "Comportement délégué à un objet interchangeable (A23 II.2)." },
        { q: "PizzaDecorateur hérite de Pizza et contient une Pizza. Pourquoi hériter ?", c: ['Pour réutiliser la méthode main de Pizza sans la recopier', 'Pour rester une Pizza, et pouvoir être décorée à son tour', 'Parce que Java oblige à hériter d\'une classe qu\'on contient', 'Pour empêcher qu\'on instancie Pizza directement dans le code'], a: 1, why: "C'est ce qui permet d'empiler les décorations." },
        { q: "Quelle différence entre État et Stratégie ?", c: ['Aucune : ce sont deux noms du même patron de comportement', 'Dans État, les états se relaient ; en Stratégie, le client choisit', 'État crée des objets, alors que Stratégie les assemble entre eux', 'Stratégie repose sur un switch, État sur une cascade de if et else'], a: 1, why: "La structure est la même, l'intention diffère." },
        { q: "Une fabrique qui crée des familles d'objets cohérentes (H2, fossile), c'est…", c: ['un Singleton', 'une Fabrique abstraite', 'un Visiteur', 'un Adaptateur'], a: 1, why: "Une méthode par produit, une fabrique concrète par famille." },
        { q: "`public void accept(VisiteurVehicule v) { … }` : que mettre dedans ?", c: ['`v.accept(this);`', '`v.visit(this);`', '`this.visit(v);`', '`return v;`'], a: 1, why: "L'objet visité se passe lui-même au visiteur (A22 III.10)." },
      ],
    },

    {
      id: 'methode-final', num: '21', title: 'Le final : ce qui tombe à chaque fois', exam: 'final de 2 h, documents interdits, 40 % de la note, éliminatoire sous 6/20',
      blocks: [
        { t: 'vega', s: "J'ai comparé les finals A21 à A24. Les questions de cours sont presque les mêmes chaque année, et la partie code suit toujours le même plan. Ce n'est pas une garantie pour cette année, mais c'est le meilleur endroit où mettre ton temps." },
        { t: 'h', s: "Répartition des points et du temps" },
        { t: 'table', head: ['Partie', 'Points', 'Temps conseillé (2 h)'], rows: [
          ['I. Questions de cours', '4 à 6', '25 min'],
          ['II. UML (classes ou cas d\'utilisation)', '2 à 6', '20 à 25 min'],
          ['III. Production de code', '10 à 12', '60 min'],
          ['Relecture', '—', '10 min'],
        ] },
        { t: 'h', s: "Les questions de cours, par fréquence" },
        { t: 'table', head: ['Question', 'A21', 'A22', 'A23', 'A24'], rows: [
          ['Caractéristique de Set, List, Map', '✓', '✓', '✓', '✓'],
          ['Catch or Specify', '✓', '✓', '✓', '✓'],
          ['MVC : rôle de chaque composant', '', '✓', '✓', '✓'],
          ['Exclusion mutuelle et synchronisation conditionnelle', '', '✓', '✓', '✓'],
          ['Sérialisation', '✓', '✓', '✓', ''],
          ['Lambda qui ne compile pas', '', '', '✓', '✓'],
          ['Classes mères des flux', '', '✓', '', ''],
          ['Écouteurs et adaptateurs', '✓', '', '', ''],
        ] },
        { t: 'copy', s: "**Set, List, Map** : `Set` est un ensemble **sans doublon** (et sans ordre garanti pour HashSet). `List` est une suite **ordonnée**, accessible par **indice**, qui accepte les doublons. `Map` associe une **clé unique** à une **valeur**." },
        { t: 'h', s: "Choisir une collection et le justifier" },
        { t: 'table', head: ["L'énoncé dit…", 'Choix', 'Justification à écrire'], rows: [
          ["« un défaut est unique », « éviter des doublons », « les personnes portant le même nom ne peuvent… »", '`Set` / `HashSet`', "interdit les doublons (si `equals` et `hashCode` sont bien définies)"],
          ["« respecter l'ordre », « à la position 1 »", '`List` / `ArrayList`', "conserve l'ordre d'insertion, accès par indice"],
          ["« retrouver par son nom / son numéro »", '`Map` / `HashMap`', "accès direct à la valeur par sa clé"],
        ] },
        { t: 'h', s: "La partie code : reconnaître la question" },
        { t: 'table', head: ['Formulation', 'Ce qu\'il faut écrire'], rows: [
          ["« n'a pas d'implémentation à ce stade »", 'méthode `abstract`, donc classe `abstract`'],
          ["« constante partagée par l'ensemble des instances »", '`public static final int PERIODE = 1000;`'],
          ["« comptabiliser le nombre de… produits »", "attribut `private static int`, incrémenté"],
          ["« flot d'instructions autonome »", '`implements Runnable`, méthode `run()` avec une boucle, `Thread.sleep` et `try/catch`'],
          ["« le démarrage du flot est réalisé par la méthode courir() »", '`new Thread(this).start();`'],
          ["« est mis en attente », « exclusion mutuelle et synchronisation conditionnelle »", '`synchronized`, `while (…) wait();`, action, `notifyAll();`'],
          ["« observer », « être informé de tout changement »", '`extends Observable` + `setChanged(); notifyObservers();` d\'un côté, `implements Observer` + `update` de l\'autre'],
          ["« lever puis propager une exception »", '`throws` dans la signature, `if (…) throw new …("message");`'],
          ["« tirage aléatoire entre 0 et 20 »", '`new Random().nextInt(21)` : la borne est **exclue**'],
          ["« parcourt la liste »", "`for (Piece p : pieces)` ou `Iterator` avec `hasNext()` et `next()`"],
          ["« donnez la première ligne de la classe »", 'la déclaration complète : `public class X extends Y implements Z`, dans cet ordre'],
        ] },
        { t: 'trap', s: "`extends` vient toujours **avant** `implements`, avec une seule classe mère : `public abstract class Vehicule extends Observable implements Runnable`." },
        { t: 'trap', s: "Entre 0 et 20 **inclus**, il y a 21 valeurs : `nextInt(21)`. L'annexe précise « exclusive » : c'est un piège posé exprès." },
        { t: 'h', s: "Méthode le jour J" },
        { t: 'list', items: [
          "Lis tout le sujet une fois (5 min). Les annexes contiennent les signatures à recopier.",
          "Commence par le cours : ce sont les points les plus sûrs.",
          "Les questions de code sont **indépendantes** : si tu bloques, suppose que la méthode précédente existe et continue.",
          "Quand on te demande « uniquement les modifications », n'écris pas toute la classe : la signature, `…`, puis les lignes ajoutées.",
          "Utilise des getters sans écrire leur code, avec des noms explicites : c'est écrit dans la consigne.",
          "Garde dix minutes pour relire : points-virgules, accolades, `synchronized`, `throws`, `setChanged()`.",
        ] },
      ],
      quiz: [
        { q: "« Un défaut est remonté sous la forme d'un entier et est unique. » Quelle collection ?", c: ['`ArrayList<Integer>`', '`HashSet<Integer>`', '`HashMap<Integer, Integer>`', '`int[]`'], a: 1, why: "« Unique » : pas de doublon, donc un Set (A22 III.1)." },
        { q: "Tirage aléatoire entre 0 et 20 inclus :", c: ['`new Random().nextInt(20)`', '`new Random().nextInt(21)`', '`new Random().nextInt(0, 20)`', '`Math.random(20)`'], a: 1, why: "nextInt(n) renvoie une valeur entre 0 inclus et n exclu." },
        { q: "Vehicule est abstraite, observable et autonome. Sa première ligne :", c: ['`public abstract class Vehicule implements Runnable extends Observable`', '`public abstract class Vehicule extends Observable implements Runnable`', '`public abstract class Vehicule extends Observable, Runnable`', '`public class abstract Vehicule implements Observable, Runnable`'], a: 1, why: "extends avant implements ; Observable est une classe, Runnable une interface (A22 III.6)." },
        { q: "« PERIODE est une constante partagée par l'ensemble des instances » :", c: ['`private int PERIODE = 1000;`', '`private static final int PERIODE = 1000;`', '`private final int PERIODE = 1000;`', '`static PERIODE = 1000;`'], a: 1, why: "Partagée : static. Constante : final." },
        { q: "Principale caractéristique d'une Map :", c: ['Elle interdit les valeurs en double', 'Elle associe une clé unique à une valeur', 'Elle range ses éléments par indice croissant', 'Elle trie ses éléments au fil des ajouts'], a: 1, why: "Les clés sont uniques, les valeurs peuvent se répéter." },
        { q: "La question demande « uniquement les modifications ». Tu écris…", c: ['Toute la classe, pour être sûr de ne rien oublier dans la copie', 'La signature et les lignes ajoutées, avec … pour le reste', 'Une phrase qui explique ce que tu changerais dans la classe', 'Seulement les lignes nouvelles, sans dire dans quelle méthode'], a: 1, why: "Recopier la classe coûte cinq minutes et ne rapporte rien." },
      ],
    },
  ];

  O.data.codex = (O.data.codex || []).concat(chapters.map((c) => ({ ...c, final: true })));
})(typeof window !== 'undefined' ? window : globalThis);
