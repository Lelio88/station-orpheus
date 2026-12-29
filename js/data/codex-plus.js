/**
 * codex-plus.js — Questions ajoutées aux tests de mémoire de la première moitié du cours.
 *
 * Trois questions ne suffisent pas à vérifier un chapitre : une seule erreur faisait déjà tomber
 * sous le seuil de réussite (70 %), et refaire le test revenait à réciter trois réponses.
 * Chaque chapitre cité ici passe à six questions ou plus. Même format que dans codex.js :
 * { q, c: quatre choix, a: rang du bon, why }. L'écran mélange questions et choix.
 * À charger après codex.js.
 */
(function (root) {
  'use strict';
  const O = root.ORPHEUS;

  const AJOUTS = {
    concepts: [
      { q: 'Une `Classe` et un `objet`, c\'est comme…', c: ['un plan de maison et une maison construite', 'une maison et ses habitants', 'deux maisons identiques côte à côte', 'une maison et la rue où elle se trouve'], a: 0, why: 'La classe décrit ; l\'objet est une instance, avec son propre état.' },
      { q: 'Deux objets Cheval ont exactement les mêmes valeurs d\'attributs. Sont-ils le même objet ?', c: ['Oui, puisque leur état est identique', 'Non, chacun garde sa propre identité', 'Oui, si la classe Cheval est final', 'Seulement après un appel à equals'], a: 1, why: 'Même état ne veut pas dire même identité : `==` renvoie false, et equals ne compare le contenu que si tu l\'as redéfinie.' },
      { q: 'Quel principe permet à `animal.crier()` de produire un cri différent selon l\'objet ?', c: ['L\'encapsulation', 'La surcharge', 'Le polymorphisme', 'L\'agrégation'], a: 2, why: 'Un même appel, plusieurs comportements : la version exécutée dépend du type réel de l\'objet.' },
    ],
    objets: [
      { q: 'La classe Point n\'a qu\'un constructeur, `Point(int x, int y)`. Que donne `new Point()` ?', c: ['Un Point avec x et y à 0', 'Une NullPointerException à l\'exécution', 'Une erreur de compilation', 'Un Point dont les attributs valent null'], a: 2, why: 'Le constructeur par défaut n\'est fourni que si la classe n\'en déclare aucun.' },
      { q: '`Point a = new Point(3, 5); Point b = a; b.setX(9);` Que vaut `a.getX()` ?', c: ['3', '9', '0', 'null'], a: 1, why: 'a et b contiennent la même référence : il n\'y a qu\'un seul Point.' },
      { q: 'Dans un constructeur, à quoi sert `this.nom = nom;` ?', c: ['À appeler un autre constructeur de la classe', 'À copier l\'attribut dans le paramètre', 'À créer un nouvel attribut nom', 'À distinguer l\'attribut du paramètre de même nom'], a: 3, why: '`this.nom` est l\'attribut, `nom` tout court est le paramètre, qui le masque.' },
    ],
    static: [
      { q: '`final int[] t = {1, 2, 3};` Quelle ligne ne compile pas ?', c: ['`t[0] = 9;`', '`t = new int[5];`', '`int n = t.length;`', '`t[1] = t[2];`'], a: 1, why: 'final fige la référence, pas le contenu du tableau.' },
      { q: 'Une méthode déclarée `final`…', c: ['ne peut pas être redéfinie dans une sous-classe', 'ne peut pas être surchargée', 'ne peut être appelée qu\'une fois', 'ne peut pas être héritée'], a: 0, why: 'Elle est bien héritée et peut être surchargée, mais plus redéfinie.' },
      { q: 'Où incrémenter `nombreAnimaux` pour compter les objets créés ?', c: ['Dans une méthode static appelée par le main', 'Dans le getter du compteur', 'Dans le constructeur', 'Dans la déclaration de l\'attribut'], a: 2, why: 'Le constructeur s\'exécute une fois par objet créé.' },
    ],
    enum: [
      { q: 'Comment comparer deux valeurs d\'une même énumération ?', c: ['Avec `==`, c\'est sûr : chaque constante est unique', 'Seulement avec `equals`, comme pour un String', 'Avec `ordinal()`, obligatoirement', 'C\'est impossible'], a: 0, why: 'Il n\'existe qu\'une seule instance par constante : `==` suffit.' },
      { q: 'Peut-on écrire `new Couleur()` si Couleur est une énumération ?', c: ['Oui, si le constructeur est public', 'Oui, mais seulement dans le main', 'Non, ses seules instances sont les constantes déclarées', 'Non, sauf si Couleur est abstraite'], a: 2, why: 'La liste des instances est fermée : c\'est tout l\'intérêt d\'une énumération.' },
      { q: 'Une énumération peut-elle avoir des attributs et des méthodes ?', c: ['Non, seulement une liste de noms', 'Oui, comme une classe', 'Des attributs oui, des méthodes non', 'Seulement des méthodes static'], a: 1, why: 'Par exemple `Valeur` peut porter ses points, avec un constructeur privé et un getter.' },
    ],
    heritage: [
      { q: 'Animal n\'a qu\'un constructeur `Animal(String nom)`. Le constructeur de Cheval n\'appelle pas super. Résultat ?', c: ['nom vaut null', 'Erreur de compilation', 'Exception à l\'exécution', 'Java appelle Animal("")'], a: 1, why: 'Java insère `super();`, et ce constructeur sans paramètre n\'existe pas.' },
      { q: 'À quoi sert `@Override` ?', c: ['À rendre la méthode plus rapide', 'À autoriser la redéfinition, interdite sans elle', 'À appeler la version de la classe mère', 'À faire vérifier par le compilateur que la méthode en redéfinit bien une'], a: 3, why: 'L\'annotation est facultative, mais elle transforme une faute de frappe en erreur de compilation.' },
      { q: 'Dans Cheval, comment réutiliser la version d\'Animal de `decrire()` ?', c: ['`super.decrire();`', '`Animal.decrire();`', '`this.decrire();`', '`(Animal) decrire();`'], a: 0, why: '`this.decrire()` rappellerait la méthode de Cheval elle-même, à l\'infini.' },
    ],
    polymorphisme: [
      { q: '`Animal a = new Cheval(); a.galoper();` où galoper() n\'existe que dans Cheval :', c: ['Compile et galope', 'Compile, puis ClassCastException', 'Ne compile pas', 'Compile, mais ne fait rien'], a: 2, why: 'Le compilateur cherche galoper() dans le type déclaré, Animal.' },
      { q: 'Quelle vérification rend le transtypage `(Cheval) a` sans risque ?', c: ['`a != null`', '`a instanceof Cheval`', '`a.equals(Cheval)`', '`a == new Cheval()`'], a: 1, why: 'instanceof teste le type réel, et renvoie false pour null.' },
      { q: 'Le compilateur et la JVM regardent chacun un type. Lesquels ?', c: ['Compilateur : le type réel ; JVM : le type déclaré', 'Tous les deux le type déclaré', 'Tous les deux le type réel', 'Compilateur : le type déclaré ; JVM : le type réel'], a: 3, why: 'C\'est la clé de tous les « compile ? exécute ? affiche ? ».' },
    ],
    abstrait: [
      { q: 'Une classe abstraite peut-elle avoir un constructeur ?', c: ['Non, puisqu\'on ne peut pas l\'instancier', 'Oui, appelé par les sous-classes avec super', 'Oui, et on peut alors écrire new', 'Seulement s\'il est private'], a: 1, why: 'Il sert à initialiser la partie héritée.' },
      { q: 'Laquelle de ces déclarations est correcte ?', c: ['`class Avion extends Volable, Pilotable`', '`class Avion implements Vehicule extends Volable`', '`class Avion extends Vehicule implements Volable, Pilotable`', '`class Avion extends Vehicule, implements Volable`'], a: 2, why: 'Une seule classe mère, puis autant d\'interfaces que voulu, séparées par des virgules.' },
      { q: 'Depuis Java 8, une interface peut contenir…', c: ['une méthode avec un corps, si elle est `default` ou `static`', 'des attributs d\'instance', 'un constructeur', 'n\'importe quelle méthode concrète'], a: 0, why: 'Ce qu\'elle n\'aura jamais : un état propre à chaque objet et un constructeur. C\'est la différence à écrire sur la copie.' },
      { q: 'Une classe qui contient une seule méthode abstraite…', c: ['doit être une interface', 'peut être instanciée si elle a d\'autres méthodes', 'doit être déclarée final', 'doit être déclarée abstract'], a: 3, why: 'Une méthode sans corps rend la classe incomplète.' },
    ],
    imbriquees: [
      { q: 'Une classe imbriquée `static`…', c: ['accède à tous les attributs de l\'objet englobant', 's\'instancie sans objet de la classe englobante', 'ne peut pas avoir de méthode', 'est forcément anonyme'], a: 1, why: '`new Cercle.Outil()` suffit : elle n\'est rattachée à aucun Cercle.' },
      { q: 'Dans une classe anonyme, une variable locale de la méthode peut être lue si elle est…', c: ['déclarée static', 'déclarée public', 'jamais modifiée après son initialisation', 'de type primitif'], a: 2, why: 'Elle doit être final, ou « effectivement final ».' },
      { q: 'Combien d\'interfaces une classe anonyme peut-elle implémenter directement ?', c: ['Une seule', 'Autant qu\'elle veut', 'Aucune', 'Deux, séparées par une virgule'], a: 0, why: '`new Pilotable() { … }` ne cite qu\'un seul type, classe ou interface.' },
    ],
    collections: [
      { q: 'Quelle structure sert les éléments dans l\'ordre d\'arrivée ?', c: ['Un `HashSet`', 'Une `Stack`', 'Une `Queue`', 'Une `HashMap`'], a: 2, why: 'File : premier arrivé, premier servi. La pile fait l\'inverse.' },
      { q: 'Pour qu\'un `HashSet<Point>` repère deux points égaux, Point doit redéfinir…', c: ['`toString()`', '`equals()` et `hashCode()`', '`compareTo()` seulement', '`clone()`'], a: 1, why: 'Sans hashCode cohérent avec equals, deux points égaux tombent dans des cases différentes.' },
      { q: 'Retirer un élément de la liste pendant un `for (Carte c : main)`…', c: ['est la façon normale de faire', 'ne compile pas', 'vide la liste entière', 'lève en général une ConcurrentModificationException'], a: 3, why: 'On passe par un Iterator et sa méthode remove().' },
    ],
    'uml-classes': [
      { q: 'Que signifie le signe `#` devant un attribut ?', c: ['privé', 'protégé', 'public', 'statique'], a: 1, why: '`-` privé, `#` protégé, `+` public, `~` package.' },
      { q: 'Une classe abstraite se reconnaît à…', c: ['son nom souligné', 'son cadre en pointillés', 'son nom en italique', 'l\'absence d\'attributs'], a: 2, why: 'Italique, ou la mention {abstract}. Le souligné, lui, marque un membre static.' },
      { q: '« Une Commande contient de 1 à 10 Lignes. » Multiplicité côté Ligne ?', c: ['`1..10`', '`10..1`', '`0..10`', '`1,10`'], a: 0, why: 'Minimum, deux points, maximum, du côté de la classe comptée.' },
      { q: 'Une méthode de A reçoit un B en paramètre et ne le garde pas. Quelle relation ?', c: ['Composition', 'Association navigable', 'Héritage', 'Dépendance'], a: 3, why: 'Usage ponctuel, sans attribut : flèche ouverte en pointillés.' },
    ],
    'uml-sequence': [
      { q: 'Quel fragment dessine une boucle `while` ?', c: ['`opt`', '`loop`', '`alt`', '`ref`'], a: 1, why: 'loop, avec la condition entre crochets.' },
      { q: 'Quel fragment dessine un `if` sans `else` ?', c: ['`alt`', '`loop`', '`opt`', '`par`'], a: 2, why: 'opt : le bloc a lieu ou non. alt demande au moins deux branches.' },
      { q: 'Comment dessine-t-on le retour d\'un appel ?', c: ['Une flèche en pointillés vers l\'appelant', 'Une flèche pleine vers l\'appelé', 'Une croix en bas de la ligne de vie', 'Un losange plein'], a: 0, why: 'La croix, elle, marque la destruction de l\'objet.' },
      { q: 'Une flèche qui arrive sur la boîte d\'un objet, et non sur sa ligne de vie, représente…', c: ['un appel récursif', 'une exception', 'un message asynchrone', 'sa création, donc un `new`'], a: 3, why: 'L\'objet n\'existe qu\'à partir de ce message : sa boîte est dessinée à cette hauteur.' },
    ],
    'uml-cas': [
      { q: '« Lors du paiement, le client peut éventuellement saisir un code promo. »', c: ['Payer «include» Saisir un code promo', 'Saisir un code promo «extend» Payer', 'Payer hérite de Saisir un code promo', 'Client hérite de Payer'], a: 1, why: 'Optionnel : extend, et la flèche part du cas optionnel vers le cas de base.' },
      { q: 'Où dessine-t-on les acteurs ?', c: ['Dans le rectangle du système', 'Sur la bordure du rectangle', 'Hors du rectangle du système', 'Dans l\'ovale de leur cas principal'], a: 2, why: 'Un acteur est extérieur au système.' },
      { q: 'Quel nom convient à un cas d\'utilisation ?', c: ['« Emprunter un livre »', '« Livre »', '« emprunter() »', '« Base de données »'], a: 0, why: 'Un verbe à l\'infinitif : ce que l\'acteur cherche à faire.' },
      { q: 'Un bibliothécaire fait tout ce que fait un abonné, et plus. Relation entre les acteurs ?', c: ['«include»', '«extend»', 'Association simple', 'Généralisation de Bibliothécaire vers Abonné'], a: 3, why: 'Triangle vide vers l\'acteur général, comme un héritage.' },
    ],
    patrons: [
      { q: 'Pourquoi le constructeur d\'un Singleton est-il `private` ?', c: ['Pour qu\'aucune autre classe ne puisse faire new', 'Pour accélérer la création', 'Pour interdire la redéfinition de ses méthodes', 'Pour que la classe soit abstraite'], a: 0, why: 'Le seul accès passe par getInstance().' },
      { q: 'Une FormeComplexe contient des Forme et est elle-même une Forme. Quel patron ?', c: ['Décorateur', 'Adaptateur', 'Fabrique', 'Composite'], a: 3, why: 'Un ensemble se manipule comme un élément seul. Le Décorateur, lui, n\'enveloppe qu\'un seul objet.' },
    ],
  };

  Object.keys(AJOUTS).forEach((id) => { const c = O.data.codex.find((x) => x.id === id); c.quiz = c.quiz.concat(AJOUTS[id]); });
})(typeof window !== 'undefined' ? window : globalThis);
