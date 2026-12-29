/**
 * exams-final.js — Finals complets A21 à A24 pour le Simulateur de saut
 * (2 h, documents interdits). S'ajoute à O.data.exams, même format que
 * exams.js, avec `final: true` pour les lister à part.
 *
 * Choix non évidents :
 *  - les sujets sont distribués sans corrigé : les réponses et la répartition
 *    des points par question sont rédigées par VEGA à partir du cours ; seuls
 *    les totaux par partie viennent des sujets ;
 *  - une réponse est écrite ici seulement si aucun exercice de la Forge, plan
 *    ou carte ne la contient déjà (champs forge, plan, card).
 * Invariant : à charger après exams.js ; le Java est compilé avant publication.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  O.data = O.data || {};
  const J = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

  const CONSIGNE = "Le code des getters/setters n'est pas demandé. Si tu en as besoin, utilise un nom de méthode explicite en rapport avec l'attribut. L'importation de packages n'est pas demandée.";
  const OBS1 = "Annexe, patron Observateur : `class Observable` (addObserver, deleteObserver, setChanged, hasChanged, notifyObservers) et `interface Observer { public void update(Observable o); }`, où o est la source de la notification.";
  const Q_COLL = "Donnez la principale caractéristique des collections Set, List et Map.";
  const Q_CATCH = "Les exceptions Java sont régies selon le principe du « Catch or Specify ». Expliquez à quoi correspond chacun de ces deux termes et montrez la réalité de chacun d'eux dans le langage Java.";
  const Q_MVC = "Le patron de conception MVC est utilisé dans le cadre des interfaces graphiques. Donnez le nom ainsi que le rôle de chaque composant de ce modèle.";
  const Q_SYNC = "En programmation concurrente, qu'est-ce que l'exclusion mutuelle et la synchronisation conditionnelle ? En Java, quels sont les éléments du langage qui concrétisent ces deux notions ?";
  const Q_SERIAL = "Dans le cadre des entrées/sorties, il est possible de sauvegarder et de restaurer l'état d'un objet suite à une transformation. Rappelez le nom de cette transformation et ce que cela implique pour la déclaration de la classe de l'objet. Indiquez également la démarche à suivre si une partie de l'état n'est pas concernée par cette transformation.";
  const Q_LAMBDA = "Quelle est la raison pour laquelle l'expression Calculer calcul = (a, b) -> a + b échoue à la compilation, sachant que la méthode fonctionnelle de Calculer a comme prototype public void operation(int x, int y) ?";

  const finals = [
    {
      id: 'F-A24', title: 'Final A24 — Chez Francesco', duration: 120,
      parts: [
        {
          title: 'I. Questions de cours', pts: 5, minutes: 25,
          questions: [
            { n: 'I.1', q: Q_COLL, pts: 1, card: 'ff-collections' },
            { n: 'I.2', q: Q_CATCH, pts: 1, card: 'ff-catch' },
            { n: 'I.3', q: Q_MVC, pts: 1, card: 'ff-mvc' },
            { n: 'I.4', q: Q_SYNC, pts: 1, card: 'ff-sync' },
            { n: 'I.5', q: Q_LAMBDA, pts: 1, card: 'ff-lambda' },
          ],
        },
        {
          title: 'II. Conception UML — Chez Francesco', pts: 4, minutes: 25,
          questions: [
            { n: 'II.1', q: "Donnez le diagramme de classes Chez Francesco. Vous ne mettrez pas les getters/setters.", pts: 3, plan: 'p-francesco',
              keys: ["Pizzeria reliée à Pizza (*) et à Personne (*), une personne dans un seul restaurant (1)", "Cuisinier et Serveur héritent de Personne", "Cuisinier et Serveur associés au Four, Four associé à une Pizza (0..1)", "Décorateur : Pate et PizzaDecorateur héritent de Pizza, PizzaDecorateur référence une Pizza", "Fond et Garniture héritent de PizzaDecorateur", "Attributs typés, classes abstraites en italique"] },
            { n: 'II.2', q: "Quel type d'interface de collection allez-vous choisir pour modéliser l'ensemble des personnes, l'ensemble des pizzas ?", pts: 1,
              keys: ["Personnes : Set, car deux personnes portant le même nom sont interdites (pas de doublon)", "Pizzas : List, car la même pizza peut être préparée plusieurs fois et l'ordre compte"],
              answer: "Pour les personnes, un Set : deux personnes portant le même nom ne peuvent pas travailler dans le restaurant, il faut donc interdire les doublons (Personne redéfinit equals et hashCode à partir du nom ; une Map dont la clé est le nom convient aussi). Pour les pizzas, une List : plusieurs pizzas identiques peuvent être préparées, et l'ordre de préparation est conservé." },
          ],
        },
        {
          title: 'III. Production de code — Chez Francesco', pts: 11, minutes: 60,
          intro: [CONSIGNE,
            "Éléments (coût, cuisson) : pâte américaine 6,00 € / 10 mn ; fond tomate 1,00 € / 3 mn ; poulet 2,00 € / 9 mn ; curry 0,70 € / 1 mn.",
            "Le four ne permet de cuire qu'une pizza à la fois : la cuisson suit un modèle producteur/consommateur. Les cuisiniers mettent les pizzas au four dès qu'une place est disponible, les serveurs sortent les pizzas cuites.",
            OBS1],
          questions: [
            { n: 'III.1', q: "Donnez le code de la classe Pizza avec son constructeur qui initialise l'ensemble des attributs et ses getters.", pts: 1,
              keys: ["public abstract class Pizza", "Trois attributs privés typés", "Constructeur à trois paramètres", "Trois getters"],
              answer: J(`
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
    public double getTempsCuisson() { return this.tempsCuisson; }
}`) },
            { n: 'III.2', q: "Donnez le code de la classe PizzaDecorateur avec son constructeur qui initialise l'ensemble des attributs et la redéfinition de ses getters. Le temps de cuisson d'une pizza correspond au temps de cuisson le plus grand parmi les éléments qui la constituent (Math.max(a,b)).", pts: 1.5,
              keys: ["abstract class PizzaDecorateur extends Pizza", "Attribut private Pizza pizza", "Constructeur : super(…) puis this.pizza = pizza", "Coût : somme avec celui de la pizza décorée", "Cuisson : Math.max", "Description : celle de la pizza décorée, complétée"],
              answer: J(`
public abstract class PizzaDecorateur extends Pizza {
    private Pizza pizza;

    public PizzaDecorateur(Pizza pizza, String description, double cout, double tempsCuisson) {
        super(description, cout, tempsCuisson);
        this.pizza = pizza;
    }
    public String getDescription() {
        return this.pizza.getDescription() + ", " + super.getDescription();
    }
    public double getCout() {
        return this.pizza.getCout() + super.getCout();
    }
    public double getTempsCuisson() {
        return Math.max(this.pizza.getTempsCuisson(), super.getTempsCuisson());
    }
}`) },
            { n: 'III.3', q: "Donnez le code de la méthode main de Pizza qui permet d'instancier une pâte américaine sur laquelle sont ajoutés un fond tomate, du poulet et du curry.", pts: 1,
              keys: ["Variable de type Pizza", "new Pate(…) en premier", "Chaque décoration reçoit la pizza précédente", "Fond, puis deux Garniture"],
              answer: J(`
public static void main(String[] args) {
    Pizza p = new Pate("Pâte américaine", 6.00, 10);
    p = new Fond(p, "Fond tomate", 1.00, 3);
    p = new Garniture(p, "Poulet", 2.00, 9);
    p = new Garniture(p, "Curry", 0.70, 1);
    // coût total : 9,70 euros ; cuisson : 10 mn
}`) },
            { n: 'III.4', q: "Donnez le code de la classe Four avec son constructeur qui initialise l'ensemble des attributs. À la création, le nombre de pizzas qui doivent être cuisinées est 3, le four est vide. Four possède deux méthodes : deposerPizza(String cuisinier, Pizza pizzaACuire) et Pizza retirerPizza(String serveur).", pts: 2, forge: 'four',
              keys: ["Attributs et constructeur (null, 3, 0)", "Deux méthodes synchronized", "while (pizza != null) wait() pour déposer", "while (pizza == null) wait() pour retirer", "notifyAll() dans les deux", "Four vidé et pizza retournée"] },
            { n: 'III.5', q: "Donnez le code de la classe Cuisinier qui doit enfourner le nombre prévu de pizzas à cuisiner. Les pizzas à cuire sont celles de la question III.3.", pts: 1.5, forge: 'cuisinier',
              keys: ["extends Personne implements Runnable", "Attribut Four et compteur, constructeur avec super(…)", "run() avec une boucle jusqu'au nombre prévu", "Appel à four.deposerPizza(…) dans un try/catch", "Démarrage par new Thread(this).start()"] },
            { n: 'III.6', q: "Francesco veut connaître le temps moyen de cuisson. Il faut observer tout changement d'état du four, quand un cuisinier enfourne une pizza et quand un serveur en sort une. Modifiez la classe Four pour que cette observation soit possible, en ne donnant que les endroits du code à modifier.", pts: 1,
              keys: ["Four extends Observable", "setChanged() puis notifyObservers()", "Dans deposerPizza ET dans retirerPizza, après le changement d'état"],
              answer: J(`
public class Four extends Observable {
    // ...
    public synchronized void deposerPizza(String cuisinier, Pizza pizzaACuire) throws InterruptedException {
        // ... attente ...
        this.pizza = pizzaACuire;
        this.setChanged();          // ajouté
        this.notifyObservers();     // ajouté
        this.notifyAll();
    }
    public synchronized Pizza retirerPizza(String serveur) throws InterruptedException {
        // ... attente ...
        this.pizza = null;
        this.setChanged();          // ajouté
        this.notifyObservers();     // ajouté
        // ... notifyAll et return ...
    }
}`) },
            { n: 'III.7', q: "GestionPizza observe le four. Elle possède deux attributs : long debutCuisson (heure de début de cuisson, initialisée à 0) et ArrayList<Long> dureeCuisson. Donnez son code : attributs, constructeur, et la méthode qui gère la notification. Elle initialise l'heure de début si debutCuisson vaut 0, ou calcule la durée de cuisson dans le cas contraire et la stocke dans dureeCuisson. System.currentTimeMillis() retourne le temps écoulé en millisecondes.", pts: 1.5,
              keys: ["implements Observer", "Constructeur : 0 et new ArrayList<Long>()", "public void update(Observable o)", "Début : debutCuisson = System.currentTimeMillis()", "Fin : ajout de la différence, puis debutCuisson remis à 0"],
              answer: J(`
public class GestionPizza implements Observer {
    private long debutCuisson;
    private ArrayList<Long> dureeCuisson;

    public GestionPizza() {
        this.debutCuisson = 0;
        this.dureeCuisson = new ArrayList<Long>();
    }

    public void update(Observable o) {
        if (this.debutCuisson == 0) {                       // une pizza entre
            this.debutCuisson = System.currentTimeMillis();
        } else {                                            // une pizza sort
            this.dureeCuisson.add(System.currentTimeMillis() - this.debutCuisson);
            this.debutCuisson = 0;
        }
    }
}`) },
            { n: 'III.8', q: "Complétez GestionPizza avec la méthode long tempsMoyenCuisson(), qui calcule la durée moyenne de cuisson de l'ensemble dureeCuisson.", pts: 0.75,
              keys: ["Parcours de la liste et somme", "Division par size()", "Liste vide gérée"],
              answer: J(`
public long tempsMoyenCuisson() {
    if (this.dureeCuisson.isEmpty()) {
        return 0;                      // évite la division par zéro
    }
    long somme = 0;
    for (Long duree : this.dureeCuisson) {
        somme += duree;
    }
    return somme / this.dureeCuisson.size();
}`) },
            { n: 'III.9', q: "Si le temps moyen de cuisson est supérieur au temps de cuisson prévu pour une pizza passée en argument, la méthode lève et propage une exception TempsMoyenCuissonTropLong. Modifiez la méthode précédente uniquement aux endroits nécessaires. Il n'est pas demandé d'écrire la classe TempsMoyenCuissonTropLong.", pts: 0.75,
              keys: ["Paramètre Pizza ajouté", "throws TempsMoyenCuissonTropLong dans la signature", "if (moyenne > temps prévu) throw new TempsMoyenCuissonTropLong(…)", "Pas de try/catch"],
              answer: J(`
public long tempsMoyenCuisson(Pizza p) throws TempsMoyenCuissonTropLong {
    // ... calcul de la somme inchangé ...
    long moyenne = somme / this.dureeCuisson.size();
    // getTempsCuisson() est en minutes, moyenne en millisecondes
    if (moyenne > p.getTempsCuisson() * 60 * 1000) {
        throw new TempsMoyenCuissonTropLong("Cuisson moyenne : " + moyenne + " ms");
    }
    return moyenne;
}`) },
          ],
        },
      ],
    },

    {
      id: 'F-A23', title: 'Final A23 — RunningHealthy', duration: 120,
      parts: [
        {
          title: 'I. Questions de cours', pts: 6, minutes: 25,
          questions: [
            { n: 'I.1', q: Q_COLL, pts: 1, card: 'ff-collections' },
            { n: 'I.2', q: Q_CATCH, pts: 1, card: 'ff-catch' },
            { n: 'I.3', q: Q_MVC, pts: 1, card: 'ff-mvc' },
            { n: 'I.4', q: Q_SYNC, pts: 1, card: 'ff-sync' },
            { n: 'I.5', q: Q_SERIAL, pts: 1, card: 'ff-serial', keys: ["La sérialisation", "La classe implémente Serializable (interface marqueur)", "Attributs exclus déclarés transient"] },
            { n: 'I.6', q: Q_LAMBDA, pts: 1, card: 'ff-lambda' },
          ],
        },
        {
          title: 'II. Conception UML — RunningHealthy', pts: 4, minutes: 25,
          questions: [
            { n: 'II.1', q: "Donnez le diagramme de classes relatif à ce contexte en faisant attention à la visibilité des attributs, des méthodes ainsi qu'aux différentes relations entre les classes avec leurs cardinalités et navigabilités. Vous ne mettrez pas les getters/setters ni les constructeurs.", pts: 3, plan: 'p-running',
              keys: ["Equipe reliée à plusieurs Runner, un runner dans une seule équipe", "Runner relié à TypeDeCourse, MonitoringPhysio et BorneRFID", "TypeDeCourse interface, réalisée par Rapide et Lent (pointillés)", "MonitoringPhysio abstraite, attributs protégés (#), deux méthodes abstraites", "MonitoringCardio hérite de MonitoringPhysio et implémente ses méthodes", "Cardinalités et navigabilités présentes"] },
            { n: 'II.2', q: "Quel patron de conception est implémenté dans la relation entre Runner et TypeDeCourse ?", pts: 1, card: 'ff-strategie' },
          ],
        },
        {
          title: 'III. Production de code — RunningHealthy', pts: 10, minutes: 60,
          intro: [CONSIGNE, "Sauf cas contraire, la gestion de la levée des exceptions n'est pas demandée, et les méthodes et constructeurs sont sans paramètres.", OBS1],
          questions: [
            { n: 'III.1', q: "Quel type de liste envisageriez-vous pour stocker des références de Runner afin d'éviter des doublons dans listeRunners ?", pts: 0.5,
              keys: ["Un Set (HashSet)", "Car un Set interdit les doublons"],
              answer: "Un Set, par exemple new HashSet<Runner>() : cette collection interdit les doublons. L'attribut étant déclaré Collection<Runner>, on peut lui affecter un HashSet. Pour que deux runners identiques soient reconnus comme tels, Runner doit redéfinir equals et hashCode." },
            { n: 'III.2', q: "Donnez le code de l'interface TypeDeCourse. Est-ce une interface fonctionnelle ? Justifiez.", pts: 0.75,
              keys: ["public interface TypeDeCourse", "accelerer() et ralentir() sans corps", "Non : deux méthodes abstraites au lieu d'une"],
              answer: J(`
public interface TypeDeCourse {
    public void accelerer();
    public void ralentir();
}
// Non : une interface fonctionnelle n'a qu'UNE méthode abstraite, celle-ci en a deux.`) },
            { n: 'III.3', q: "Donnez le code de la classe Runner avec uniquement la définition de ses attributs et son constructeur public Runner(String nom, int tag, BorneRFID borne). Le monitoring est initialisé avec un objet MonitoringCardio, le type de course avec un objet Rapide. À la création : fréquence cardiaque 60, taux d'oxygène 96, distance parcourue 0.", pts: 1,
              keys: ["Attributs privés et typés", "Types généraux : TypeDeCourse et MonitoringPhysio", "Constructeur : nom, tag, borne reçus", "60, 96 et 0", "new MonitoringCardio(…) et new Rapide()"],
              answer: J(`
public class Runner {
    private String nom;
    private int freqCardio;
    private int tauxOxy;
    private double distance;
    private int tag;
    private TypeDeCourse type;
    private MonitoringPhysio monitor;
    private BorneRFID lecteur;

    public Runner(String nom, int tag, BorneRFID borne) {
        this.nom = nom;
        this.tag = tag;
        this.lecteur = borne;
        this.freqCardio = 60;
        this.tauxOxy = 96;
        this.distance = 0;
        this.type = new Rapide();
        this.monitor = new MonitoringCardio(this);   // le monitoring est associé à ce runner
    }
}`) },
            { n: 'III.4', q: "Une instance de Runner est aussi de type Runnable. La fréquence cardiaque est mesurée périodiquement (PERIODE = 1 seconde) tant que le runner n'a pas parcouru 41 kilomètres. À chaque itération, la distance augmente de 1. Le runner commence en accélérant, ralentit au kilomètre 30, et adopte un type de course Lent à partir du kilomètre 38. a) Redonnez la première ligne de Runner. b) Donnez la définition de la constante PERIODE, partagée par toutes les instances. c) Donnez le code du flot d'instructions autonomes.", pts: 1.75,
              keys: ["class Runner implements Runnable", "static final int PERIODE = 1000", "public void run() avec accelerer() au départ", "while (distance < 41), distance augmentée de 1", "ralentir() au kilomètre 30, new Lent() au kilomètre 38", "Mesure à chaque tour, Thread.sleep(PERIODE) dans un try/catch"],
              answer: J(`
// a)
public class Runner implements Runnable {

    // b)
    private static final int PERIODE = 1000;

    // c)
    public void run() {
        this.type.accelerer();
        while (this.distance < 41) {
            this.monitor.mesurerGrandeurPhysio();
            this.distance++;
            if (this.distance == 30) {
                this.type.ralentir();
            }
            if (this.distance == 38) {
                this.type = new Lent();      // changement de stratégie
            }
            try {
                Thread.sleep(PERIODE);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }
}`) },
            { n: 'III.5', q: "Le démarrage du flot d'instructions autonomes est réalisé à l'aide de la méthode public void courir(). Donnez le code de cette méthode.", pts: 0.5,
              keys: ["new Thread(this)", "start(), et non run()"],
              answer: J(`
public void courir() {
    Thread t = new Thread(this);
    t.start();
}`) },
            { n: 'III.6', q: "On souhaite observer la mesure d'une grandeur physiologique avec le patron Observateur. Donnez la première ligne de la classe MonitoringPhysio.", pts: 0.5,
              keys: ["abstract", "extends Observable"],
              answer: "public abstract class MonitoringPhysio extends Observable. La classe est abstraite, car ses deux méthodes ne sont implémentées que dans les classes dérivées ; elle est observable, donc elle hérite d'Observable." },
            { n: 'III.7', q: "MonitoringCardio dérive de MonitoringPhysio et implémente mesurerGrandeurPhysio() : i) on affecte la mesure avec la fréquence cardiaque du runner ; si elle est différente de la précédente, une notification est envoyée aux observateurs ; ii) la mesure est stockée dans la liste des mesures. Donnez le code de mesurerGrandeurPhysio.", pts: 1.25,
              keys: ["Mesure lue avec r.getFreqCardio()", "Comparaison à l'ancienne valeur", "setChanged() puis notifyObservers()", "mesures.add(…) dans tous les cas"],
              answer: J(`
public void mesurerGrandeurPhysio() {
    int nouvelleMesure = this.r.getFreqCardio();
    if (nouvelleMesure != this.mesFreqCardio) {
        this.mesFreqCardio = nouvelleMesure;
        this.setChanged();
        this.notifyObservers();
    }
    this.mesures.add(this.mesFreqCardio);
}`) },
            { n: 'III.8', q: "La classe VueGrandeurPhysio observe ces grandeurs. Donnez sa première ligne, puis le code de la méthode update qui, dans le cas d'une notification depuis MonitoringCardio, affiche à l'écran la fréquence cardiaque du runner.", pts: 1,
              keys: ["class VueGrandeurPhysio implements Observer", "public void update(Observable o)", "instanceof MonitoringCardio", "Transtypage puis affichage"],
              answer: J(`
public class VueGrandeurPhysio implements Observer {
    public void update(Observable o) {
        if (o instanceof MonitoringCardio) {
            MonitoringCardio m = (MonitoringCardio) o;
            System.out.println("Fréquence cardiaque : " + m.getMesFreqCardio());
        }
    }
}`) },
            { n: 'III.9', q: "Un runner avec un tag 1 ne pourra s'identifier auprès de la borne que si le précédent runner a été identifié avec un tag 2 ; dans le cas contraire, il est mis en attente. Il en est de même pour un runner au tag 2 attendant un tag 1. Avec les principes de l'exclusion mutuelle et de la synchronisation conditionnelle, donnez le code de identifier(Runner runner) de la classe BorneRFID, qui met à jour l'attribut IdRFID.", pts: 1.25, forge: 'borne',
              keys: ["synchronized", "while (idRFID == runner.getTag())", "wait()", "idRFID mis à jour", "notifyAll()"] },
            { n: 'III.10', q: "MonitoringCardio implémente public void analyserMesures(). La liste des mesures doit être affichée. Lors du parcours, comptabilisez le nombre de fois (int nbreEtatViolet) où le runner s'est retrouvé dans l'état violet, c'est-à-dire avec une fréquence supérieure au troisième seuil.", pts: 1,
              keys: ["Parcours avec Iterator ou foreach", "Affichage de chaque mesure", "Comparaison à seuil.get(2)", "Compteur initialisé à 0 et incrémenté"],
              answer: J(`
public void analyserMesures() {
    int nbreEtatViolet = 0;
    Iterator<Integer> it = this.mesures.iterator();
    while (it.hasNext()) {
        int mesure = it.next();
        System.out.println(mesure);
        if (mesure > this.seuil.get(2)) {     // troisième seuil : indice 2
            nbreEtatViolet++;
        }
    }
}`) },
            { n: 'III.11', q: "Donnez les modifications à apporter à la méthode précédente afin de lever et propager une exception CourseMalGereeException lorsque le compteur nbreEtatViolet est supérieur à 5.", pts: 0.5,
              keys: ["throws CourseMalGereeException dans la signature", "if (nbreEtatViolet > 5) après la boucle", "throw new CourseMalGereeException(…)"],
              answer: J(`
public void analyserMesures() throws CourseMalGereeException {
    // ... boucle inchangée ...
    if (nbreEtatViolet > 5) {
        throw new CourseMalGereeException("Trop de passages dans l'état violet");
    }
}`) },
          ],
        },
      ],
    },

    {
      id: 'F-A22', title: 'Final A22 — SimVehicleFleet', duration: 120,
      parts: [
        {
          title: 'I. Questions de cours', pts: 6, minutes: 25,
          questions: [
            { n: 'I.1', q: Q_COLL, pts: 1, card: 'ff-collections' },
            { n: 'I.2', q: Q_CATCH, pts: 1, card: 'ff-catch' },
            { n: 'I.3', q: Q_MVC, pts: 1, card: 'ff-mvc' },
            { n: 'I.4', q: Q_SYNC, pts: 1, card: 'ff-sync' },
            { n: 'I.5', q: "Rappelez les classes mères Java permettant de considérer les flux entrée/sortie selon le sens du flux et la nature des données.", pts: 1, card: 'ff-flux' },
            { n: 'I.6', q: Q_SERIAL, pts: 1, card: 'ff-serial', keys: ["La sérialisation", "La classe implémente Serializable (interface marqueur)", "Attributs exclus déclarés transient"] },
          ],
        },
        {
          title: "II. Conception UML — Cas d'utilisation", pts: 2, minutes: 15,
          questions: [
            { n: 'II.1', q: "Donnez le diagramme des cas d'utilisation de cette application.", pts: 2, plan: 'p-aviz',
              keys: ["Acteur Utilisateur, hors du système", "Cas principaux : composer la flotte, lancer une simulation, consulter les véhicules hors service, calculer le coût d'entretien", "Consulter la base nationale en «include» de Composer la flotte", "Ajouter le coût de lavage en «extend» (« éventuellement »)", "Généralisation : voitures / utilitaires hors service", "Enregistrer et charger une flotte"] },
          ],
        },
        {
          title: 'III. Production de code — SimVehicleFleet', pts: 12, minutes: 65,
          intro: [CONSIGNE,
            "Vehicule : une couleur et une immatriculation (String), un booléen enService, un coût de maintenance (double), une liste de défauts mécaniques et une liste de défauts électriques. Un défaut est remonté sous la forme d'un entier et est unique. La méthode nbrCritiqueDefautsAtteint renvoie un booléen et n'a pas d'implémentation à ce stade.",
            "Annexes : Random.nextInt(int n) renvoie un entier entre 0 (inclus) et n (exclu). `interface Observer { public void update(Observable o, Object arg); }` ; Observable propose notifyObservers() et notifyObservers(Object arg)."],
          questions: [
            { n: 'III.1', q: "Donnez le code de la classe Vehicule avec la définition de ses attributs, son constructeur ainsi que la méthode nbrCritiqueDefautsAtteint. Vous préciserez le choix du type de collection pour stocker les différents défauts.", pts: 1.5,
              keys: ["public abstract class Vehicule", "Attributs privés typés", "Set<Integer>, car un défaut est unique", "Constructeur qui instancie les HashSet", "public abstract boolean nbrCritiqueDefautsAtteint();"],
              answer: J(`
public abstract class Vehicule {
    private String couleur;
    private String immatriculation;
    private boolean enService;
    private double coutMaintenance;
    private Set<Integer> defautsMecaniques;     // Set : un défaut est unique, pas de doublon
    private Set<Integer> defautsElectriques;

    public Vehicule(String couleur, String immatriculation) {
        this.couleur = couleur;
        this.immatriculation = immatriculation;
        this.enService = false;
        this.coutMaintenance = 0;
        this.defautsMecaniques = new HashSet<Integer>();
        this.defautsElectriques = new HashSet<Integer>();
    }

    public abstract boolean nbrCritiqueDefautsAtteint();
}`) },
            { n: 'III.2', q: "Donnez le code de public int numDefaut(), qui simule la remontée d'un défaut sous la forme d'un entier issu d'un tirage aléatoire compris entre 0 et 20 (classe Random).", pts: 0.5,
              keys: ["new Random()", "nextInt(21) : borne exclue", "return"],
              answer: J(`
public int numDefaut() {
    Random random = new Random();
    return random.nextInt(21);      // 21 est exclu : de 0 à 20
}`) },
            { n: 'III.3', q: "Une instance de Vehicule est aussi de type Runnable. Un défaut est remonté périodiquement (PERIODE de 1 seconde) tant que le véhicule est en service. Entre 0 et 10, c'est un défaut électrique ; entre 11 et 20, un défaut mécanique. a) Donnez la déclaration de la classe Vehicule. b) Donnez la déclaration de la constante PERIODE, partagée par toutes les instances. c) Donnez le code du flot d'instructions autonomes.", pts: 2, 
              keys: ["abstract class Vehicule implements Runnable", "static final int PERIODE = 1000", "public void run()", "while (enService)", "Tri du défaut dans le bon ensemble", "Thread.sleep(PERIODE) dans un try/catch"],
              answer: J(`
// a)
public abstract class Vehicule implements Runnable {

    // b)
    public static final int PERIODE = 1000;

    // c)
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
    }
}`) },
            { n: 'III.4', q: "Le démarrage du flot d'instructions autonomes est réalisé à l'aide de la méthode public void miseEnService(), au sein de laquelle le véhicule passe dans l'état en service. Donnez son code.", pts: 0.5,
              keys: ["enService = true avant le démarrage", "new Thread(this).start()"],
              answer: J(`
public void miseEnService() {
    this.enService = true;          // avant start(), sinon run() peut s'arrêter aussitôt
    Thread t = new Thread(this);
    t.start();
}`) },
            { n: 'III.5', q: "Voiture et Utilitaire spécialisent Vehicule et implémentent nbrCritiqueDefautsAtteint(). Pour une voiture, elle retourne vrai si le nombre de défauts électriques est supérieur au seuil critique de 5. Donnez la déclaration de la classe Voiture et l'implémentation de cette méthode.", pts: 1,
              keys: ["class Voiture extends Vehicule", "Même signature que dans la mère, sans abstract", "Getter sur l'attribut privé hérité", "size() > 5"],
              answer: J(`
public class Voiture extends Vehicule {
    private static final int SEUIL_CRITIQUE = 5;

    public Voiture(String couleur, String immatriculation) {
        super(couleur, immatriculation);
    }

    public boolean nbrCritiqueDefautsAtteint() {
        return this.getDefautsElectriques().size() > SEUIL_CRITIQUE;
    }
}`) },
            { n: 'III.6', q: "AgenceLocation a pour attributs le coût de maintenance de la flotte (double), une liste des véhicules en service, une liste pour les voitures hors service et une liste pour les utilitaires hors service. Elle est tenue informée de tout changement d'état d'un véhicule en service (patron Observer). Donnez la déclaration de la classe AgenceLocation ainsi que les modifications apportées à celle de la classe Vehicule.", pts: 1,
              keys: ["class AgenceLocation implements Observer", "Quatre attributs", "Vehicule extends Observable implements Runnable, dans cet ordre"],
              answer: J(`
public class AgenceLocation implements Observer {
    private double coutMaintenanceFlotte;
    private List<Vehicule> enService;
    private List<Voiture> voituresHorsService;
    private List<Utilitaire> utilitairesHorsService;
    // ...
}

public abstract class Vehicule extends Observable implements Runnable { /* ... */ }`) },
            { n: 'III.7', q: "Lorsqu'elle est notifiée, la classe AgenceLocation rend le véhicule hors service, le retire de la liste des véhicules en service puis l'ajoute dans la liste appropriée. Donnez le code de la méthode appelée lors d'une notification.", pts: 1.25,
              keys: ["public void update(Observable o, Object arg)", "instanceof puis transtypage", "setEnService(false)", "Retrait de la liste en service", "Ajout dans la bonne liste selon le type"],
              answer: J(`
public synchronized void update(Observable o, Object arg) {
    if (o instanceof Vehicule) {
        Vehicule v = (Vehicule) o;
        v.setEnService(false);
        this.enService.remove(v);
        if (v instanceof Voiture) {
            this.voituresHorsService.add((Voiture) v);
        } else {
            this.utilitairesHorsService.add((Utilitaire) v);
        }
    }
}`) },
            { n: 'III.8', q: "Un véhicule change d'état lorsque le nombre de défauts a atteint le seuil critique. Donnez les lignes de code qui réalisent la notification et qui complètent le flot d'instructions autonomes de Vehicule (uniquement ces lignes).", pts: 0.75,
              keys: ["if (nbrCritiqueDefautsAtteint())", "setChanged()", "notifyObservers()"],
              answer: J(`
// dans run(), après l'enregistrement du défaut
if (this.nbrCritiqueDefautsAtteint()) {
    this.setChanged();
    this.notifyObservers();
}`) },
            { n: 'III.9', q: "Le calcul du coût de maintenance est délégué au patron Visitor, avec l'interface VisiteurVehicule et sa méthode public void visit(Vehicule v). VisiteurVoitureContratBasique calcule le coût du véhicule v en cumulant l'ensemble de ses codes de défaut. Donnez sa déclaration et le code de visit.", pts: 1.5,
              keys: ["class VisiteurVoitureContratBasique implements VisiteurVehicule", "public void visit(Vehicule v)", "Cumul des défauts électriques", "Cumul des défauts mécaniques", "Résultat rangé avec un setter de v"],
              answer: J(`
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
}`) },
            { n: 'III.10', q: "Une classe visitée met à disposition une méthode publique accept qui prend en paramètre une référence de type VisiteurVehicule et se limite à appeler sa méthode visit avec pour argument l'objet visité. Donnez le code de accept pour la classe Vehicule.", pts: 0.5,
              keys: ["public void accept(VisiteurVehicule visiteur)", "visiteur.visit(this)"],
              answer: J(`
public void accept(VisiteurVehicule visiteur) {
    visiteur.visit(this);
}`) },
            { n: 'III.11', q: "public void setCoutMaintenanceFlotte() de la classe AgenceLocation parcourt les deux listes de véhicules hors service et fait appel au patron Visitor pour mettre à jour le coût de maintenance de la flotte. Donnez son code en supposant l'existence de VisiteurUtilitaireContratBasique.", pts: 1.5,
              keys: ["Deux visiteurs instanciés", "Parcours des deux listes", "v.accept(visiteur) sur chaque véhicule", "Cumul des coûts dans l'attribut"],
              answer: J(`
public void setCoutMaintenanceFlotte() {
    this.coutMaintenanceFlotte = 0;
    VisiteurVehicule contratVoiture = new VisiteurVoitureContratBasique();
    VisiteurVehicule contratUtilitaire = new VisiteurUtilitaireContratBasique();
    for (Voiture v : this.voituresHorsService) {
        v.accept(contratVoiture);
        this.coutMaintenanceFlotte += v.getCoutMaintenance();
    }
    for (Utilitaire u : this.utilitairesHorsService) {
        u.accept(contratUtilitaire);
        this.coutMaintenanceFlotte += u.getCoutMaintenance();
    }
}`) },
          ],
        },
      ],
    },

    {
      id: 'F-A21', title: 'Final A21 — Fabrication de jouets', duration: 120,
      parts: [
        {
          title: 'I. Questions de cours', pts: 4, minutes: 20,
          questions: [
            { n: 'I.1', q: "Donnez la principale caractéristique des interfaces de collections Set, List et Map.", pts: 1, card: 'ff-collections' },
            { n: 'I.2', q: Q_CATCH, pts: 1, card: 'ff-catch' },
            { n: 'I.3', q: "En Java, il est possible d'envoyer et de recevoir l'état d'un objet suite à une transformation. Rappelez le nom de cette transformation, ce que cela implique pour la classe de l'objet ainsi que les deux méthodes dédiées à l'envoi et à la réception. Indiquez également ce qu'il faut faire si une partie de l'état ne doit pas être concernée par cette transformation.", pts: 1, card: 'ff-serial' },
            { n: 'I.4', q: "Il existe des écouteurs (ex : MouseListener) pour lesquels on ne souhaite écouter qu'une partie des évènements et donc implémenter qu'une partie des méthodes. Expliquez la solution Java adaptée à ce type de situation.", pts: 1, card: 'ff-adaptateurs' },
          ],
        },
        {
          title: "II. Modélisation UML — Cas d'utilisation", pts: 6, minutes: 25,
          questions: [
            { n: 'II.1', q: "Donnez le diagramme des cas d'utilisation de cette application.", pts: 6, plan: 'p-jouets',
              keys: ["Acteur Technicien, Robots en acteur secondaire", "Dessiner le plan d'un jouet «include» Dessiner une pièce", "Colorier et Transformer en «extend» de Dessiner une pièce", "Rotation, translation, homothétie : généralisation de Transformer", "Sauvegarder et charger le plan", "Gérer la production «include» Transmettre le plan et Démarrer la production", "Nombre de jouets et coût en «extend» (« s'il le souhaite »)"] },
          ],
        },
        {
          title: 'III. Production de code — Fabrication de jouets', pts: 10, minutes: 65,
          intro: [CONSIGNE,
            "Un jouet est constitué de pièces. Une pièce est caractérisée par une forme, une couleur et un coût de production. On ne produit que des jouets composés de 3 anneaux (un grand, un moyen, un petit) et d'une boule. Couleurs possibles : rouge, blanc, bleu, vert, noir.",
            "Cinq robots autonomes travaillent sur le même jouet en cours de fabrication : un par anneau, un pour la boule, un pour l'emballage. L'anneau moyen est déposé à la position 1 du jouet, la boule à la position 3.",
            "Annexe : Math.random() renvoie un double supérieur ou égal à 0.0 et inférieur à 1.0. Observer et Observable ne sont pas en annexe : on utilise la version de java.util, update(Observable o, Object arg)."],
          questions: [
            { n: 'III.1', q: "La forme et la couleur sont modélisées à l'aide de deux énumérations. Donnez leur code ainsi que celui de la classe Piece.", pts: 1.25,
              keys: ["enum Forme avec quatre constantes", "enum Couleur avec cinq constantes", "Attributs forme, couleur, coutProduction", "Constructeur"],
              answer: J(`
public enum Forme { GRAND_ANNEAU, ANNEAU_MOYEN, PETIT_ANNEAU, BOULE }

public enum Couleur { ROUGE, BLANC, BLEU, VERT, NOIR }

public class Piece {
    private Forme forme;
    private Couleur couleur;
    private double coutProduction;

    public Piece(Forme forme, Couleur couleur) {
        this.forme = forme;
        this.couleur = couleur;
        this.coutProduction = 0;      // calculé au moment de la dépose
    }
}`) },
            { n: 'III.2', q: "Les robots doivent impérativement respecter l'ordre afin de constituer le jouet. La composition de pièces est modélisée avec une Collection. Choisissez un type de collection et justifiez votre choix.", pts: 0.75,
              keys: ["List (ArrayList)", "L'ordre d'insertion est conservé", "La position est un indice"],
              answer: "Une List, concrètement une ArrayList<Piece> : elle conserve l'ordre d'insertion et chaque pièce est repérée par son indice, qui correspond à sa position dans le jouet (0 pour le grand anneau, 3 pour la boule). Un Set ne garantirait ni ordre ni position." },
            { n: 'III.3', q: "La classe Jouet a un attribut pour comptabiliser le nombre de jouets produits et une constante relative au nombre maximal de jouets à produire (ex : 500). Comment définir cet attribut et cette constante ? Justifiez. Donnez le code de la classe Jouet avec ses attributs et son constructeur.", pts: 1.25,
              keys: ["Compteur static : une seule valeur commune à tous les jouets", "Constante static final", "Liste de pièces", "Constructeur qui instancie la liste"],
              answer: J(`
public class Jouet {
    // static : une seule valeur, commune à tous les jouets ; final : non modifiable
    public static final int NB_MAX_JOUETS = 500;
    // static : le compteur appartient à la classe, pas à un jouet
    private static int nbJouetsProduits = 0;
    private static final int NB_PIECES = 4;

    private List<Piece> pieces;

    public Jouet() {
        this.pieces = new ArrayList<Piece>();
    }
}`) },
            { n: 'III.4', q: "deposerUnePiece dépose une pièce sur le jouet à une position donnée, en respectant l'ordre d'empilement ; sinon le robot est mis en attente. Lorsque la pièce est déposée, son coût de production est calculé : un coût fixe de 5 € et une partie aléatoire comprise entre 0 et 10 €. La collection de pièces est mise à jour. Donnez le code de cette méthode.", pts: 1.5,
              keys: ["synchronized", "while (pieces.size() != position) wait()", "5 + Math.random() * 10", "pieces.add(piece)", "notifyAll()"],
              answer: J(`
public synchronized void deposerUnePiece(Piece piece, int position) throws InterruptedException {
    while (this.pieces.size() != position) {      // ce n'est pas encore mon tour
        this.wait();
    }
    piece.setCoutProduction(5 + Math.random() * 10);
    this.pieces.add(piece);
    this.notifyAll();
}`) },
            { n: 'III.5', q: "emballerLeJouet emballe le jouet terminé. Si le nombre de pièces n'est pas atteint, le robot emballeur est mis en attente. Lorsque le jouet est complet, la méthode incrémente le nombre de jouets emballés, initialise la collection de pièces et retourne le jouet terminé. Donnez son code.", pts: 1.5,
              keys: ["synchronized, renvoie Jouet", "while (pieces.size() < 4) wait()", "Compteur incrémenté", "Jouet terminé qui garde ses pièces, nouvelle liste pour la suite", "notifyAll() avant le return"],
              answer: J(`
public synchronized Jouet emballerLeJouet() throws InterruptedException {
    while (this.pieces.size() < NB_PIECES) {
        this.wait();
    }
    nbJouetsProduits++;
    Jouet termine = new Jouet();
    termine.pieces = this.pieces;                 // le jouet terminé emporte les pièces
    this.pieces = new ArrayList<Piece>();         // on repart d'un jouet vide
    this.notifyAll();                             // le premier robot peut reprendre
    return termine;
}`) },
            { n: 'III.6', q: "Le robot emballeur est un thread, caractérisé par un nom et une référence sur le jouet en cours de fabrication. Chaque seconde, il emballe des jouets, et s'arrête quand le nombre maximal est atteint. Donnez le code de la classe RobotEmballeur.", pts: 1.25,
              keys: ["implements Runnable (ou extends Thread)", "Attributs nom et jouet, constructeur", "while (nombre produit < maximum)", "jouet.emballerLeJouet()", "Thread.sleep(1000) et try/catch"],
              answer: J(`
public class RobotEmballeur implements Runnable {
    private String nom;
    private Jouet jouet;

    public RobotEmballeur(String nom, Jouet jouet) {
        this.nom = nom;
        this.jouet = jouet;
    }

    public void run() {
        while (Jouet.getNbJouetsProduits() < Jouet.NB_MAX_JOUETS) {
            try {
                this.jouet.emballerLeJouet();
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }
}`) },
            { n: 'III.7', q: "VueRobotEmballeur affiche à l'écran le nombre de jouets emballés à chaque fois que le robot emballe un nouveau jouet. En suivant le patron Observer/Observable, donnez le code de VueRobotEmballeur ainsi que les modifications à apporter à RobotEmballeur (sans réécrire la classe).", pts: 1.25,
              keys: ["VueRobotEmballeur implements Observer", "update affiche le nombre de jouets", "RobotEmballeur extends Observable implements Runnable", "setChanged() et notifyObservers() après l'emballage"],
              answer: J(`
public class VueRobotEmballeur implements Observer {
    public void update(Observable o, Object arg) {
        System.out.println("Jouets emballés : " + Jouet.getNbJouetsProduits());
    }
}

// Modifications de RobotEmballeur
public class RobotEmballeur extends Observable implements Runnable {
    // ... dans run(), après l'emballage :
    //     this.jouet.emballerLeJouet();
    //     this.setChanged();
    //     this.notifyObservers();
}`) },
            { n: 'III.8', q: "GestionProduction a comme attributs coutTotalProduction, une référence listeJouets sur la liste des jouets emballés, et une méthode calculCoutTotalProduction qui récupère les coûts de production des pièces de chaque jouet et calcule le coût total. Si ce coût dépasse 150 €, une exception CoutProductionTropEleveException doit être levée puis propagée. Donnez le code de calculCoutTotalProduction.", pts: 1.25,
              keys: ["throws CoutProductionTropEleveException", "Double parcours : jouets, puis pièces", "Cumul des coûts", "if (total > 150) throw new …"],
              answer: J(`
public double calculCoutTotalProduction() throws CoutProductionTropEleveException {
    this.coutTotalProduction = 0;
    for (Jouet jouet : this.listeJouets) {
        for (Piece piece : jouet.getPieces()) {
            this.coutTotalProduction += piece.getCoutProduction();
        }
    }
    if (this.coutTotalProduction > 150) {
        throw new CoutProductionTropEleveException("Coût total : " + this.coutTotalProduction);
    }
    return this.coutTotalProduction;
}`) },
          ],
        },
      ],
    },
  ];

  O.data.exams = finals.map((x) => ({ ...x, final: true })).concat(O.data.exams || []);
})(typeof window !== 'undefined' ? window : globalThis);
