/**
 * uml-final.js — Plans UML des finals A21 à A24 (deux diagrammes de classes,
 * deux diagrammes de cas d'utilisation) et un exemple de cas d'utilisation
 * dessiné pour le chapitre 13. S'ajoute à O.data.uml.plans, même format que uml.js.
 *
 * Choix : les énoncés reprennent le contexte des sujets, abrégé là où il ne
 * sert pas au diagramme ; les corrigés sont rédigés (sujets sans corrigé).
 * Invariant : à charger après uml.js et codex.js. Un plan dont le diagramme a
 * `cases` est dessiné par usecase-render.js.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  O.data = O.data || {};

  const box = (id, name, x, y, attrs, methods, kind) => ({ id, name, x, y, attrs: attrs || [], methods: methods || [], kind });
  const e = (from, to, kind, o) => ({ from, to, kind, ...(o || {}) });

  const plans = [
    {
      id: 'p-francesco', src: 'Final A24 II.1 (4 pts avec II.2)', title: 'Chez Francesco',
      context: [
        "Francesco possède une pizzeria. Des pizzas sont cuisinées par des cuisiniers et servies en salle par des serveurs. Le four ancestral ne peut cuire qu'une seule pizza.",
        "Cette pizzeria est caractérisée par son nom, l'ensemble des pizzas qui y sont préparées et l'ensemble des personnes employées. Les personnes portant le même nom ne peuvent travailler dans ce restaurant. Chaque personne ne peut travailler que dans un seul restaurant.",
        "Une personne est caractérisée par son nom, son adresse, son relevé d'identité bancaire. Un cuisinier est une personne, au même titre qu'un serveur.",
        "Pour pouvoir cuisiner ou servir, chaque cuisinier et serveur doit avoir accès au four (`Four`). Un cuisinier est également caractérisé par le nombre de pizzas cuisinées (int), le serveur par le nombre de pizzas servies (int).",
        "Le four est caractérisé par la pizza (`Pizza`) qu'il contient, le nombre de pizzas qui doivent être cuisinées (int) et le nombre de pizzas qui sortent du four prêtes à être servies (int).",
        "La modélisation d'une pizza repose sur le patron Décorateur. `Pizza` est le composant abstrait : description (String), coût (double), temps de cuisson (double). `Pate` est le composant concret. `PizzaDecorateur` est le décorateur abstrait : elle possède une référence sur une pizza qu'elle décore ; une pizza décorée est une pizza. `Fond` et `Garniture` sont les décorateurs concrets.",
        "Donnez le diagramme de classes, sans les getters/setters.",
      ],
      steps: [
        { t: 'Classes', items: ['Pizzeria, Personne, Cuisinier, Serveur, Four', 'Pizza (abstraite), Pate, PizzaDecorateur (abstraite), Fond, Garniture'] },
        { t: 'Héritages', items: ['Cuisinier, Serveur → Personne (« est une personne »)', 'Pate, PizzaDecorateur → Pizza', 'Fond, Garniture → PizzaDecorateur'] },
        { t: 'Le Décorateur', items: ['PizzaDecorateur → Pizza **deux fois** : un héritage (« est une pizza ») et une association de multiplicité 1 (« possède une référence »)'] },
        { t: 'Le reste des relations', items: ['Pizzeria — Personne : 1 — * (« un seul restaurant »), Pizzeria — Pizza : 1 — *', 'Cuisinier — Four et Serveur — Four : * — 1 (« avoir accès au four »)', 'Four — Pizza : 0..1 (vide ou une seule pizza)'] },
        { t: 'Attributs et méthodes', items: ['Tous les attributs typés et privés', 'Four : deposerPizza(…), retirerPizza(…) ; Cuisinier : cuisiner() ; Serveur : servir()'] },
      ],
      rubric: ['Héritages Cuisinier et Serveur → Personne', 'Pizzeria reliée à Personne (1 — *) et à Pizza (*)', 'Cuisinier et Serveur associés au Four', 'Four associé à Pizza avec 0..1', 'Décorateur : héritage ET association entre PizzaDecorateur et Pizza', 'Pate → Pizza, Fond et Garniture → PizzaDecorateur', 'Pizza et PizzaDecorateur abstraites', 'Attributs typés et privés'],
      diagram: { title: 'Chez Francesco', classes: [
        box('R', 'Pizzeria', 400, 150, ['- nom : String']),
        box('P', 'Personne', 90, 130, ['- nom : String', '- adresse : String', '- rib : String']),
        box('C', 'Cuisinier', 10, 330, ['- nbrPizzasCuisinees : int'], ['+ cuisiner() : void']),
        box('S', 'Serveur', 250, 330, ['- nbrPizzasServies : int'], ['+ servir() : void']),
        box('F', 'Four', 90, 520, ['- nbrPizzasACuisiner : int', '- nbrPizzasPretes : int'], ['+ deposerPizza(cuisinier : String, p : Pizza) : void', '+ retirerPizza(serveur : String) : Pizza']),
        box('Z', 'Pizza', 740, 310, ['- description : String', '- cout : double', '- tempsCuisson : double'], [], 'abstract'),
        box('A', 'Pate', 960, 520),
        box('D', 'PizzaDecorateur', 774, 520, [], [], 'abstract'),
        box('O', 'Fond', 710, 670),
        box('G', 'Garniture', 880, 670)],
        edges: [e('R', 'P', 'navig', { m1: '1', m2: '*' }), e('R', 'Z', 'navig', { m1: '1', m2: '*' }), e('C', 'P', 'inherit'), e('S', 'P', 'inherit'),
          e('C', 'F', 'navig', { m1: '*', m2: '1' }), e('S', 'F', 'navig', { m1: '*', m2: '1' }), e('F', 'Z', 'navig', { m1: '1', m2: '0..1' }),
          e('A', 'Z', 'inherit'), e('D', 'Z', 'inherit', { off: -28 }), e('D', 'Z', 'navig', { m2: '1', off: 28 }), e('O', 'D', 'inherit'), e('G', 'D', 'inherit')] },
    },
    {
      id: 'p-running', src: 'Final A23 II.1 (4 pts avec II.2)', title: 'RunningHealthy : la montre connectée',
      context: [
        "Une montre connectée mesure des grandeurs physiologiques. Son bracelet est équipé d'un tag RFID qui permet au runner de s'identifier auprès d'une borne. On simule la course d'une équipe.",
        "Une `Equipe` est composée de plusieurs runners sous la forme d'une liste (`Collection<Runner> listeRunners`). Elle est identifiée par un nom.",
        "Un `Runner` ne peut appartenir à plusieurs équipes. Propriétés : nom (String), fréquence cardiaque (int freqCardio), taux d'oxygène (int tauxOxy), distance parcourue (double distance), tag (int). Il est associé à un type de course (`TypeDeCourse type`), au monitoring d'une grandeur physiologique (`MonitoringPhysio monitor`) et à une borne RFID (`BorneRFID lecteur`). Il a la méthode courir.",
        "`TypeDeCourse` n'a pas d'attribut et a deux fonctionnalités, accélérer et ralentir. L'objectif de cette interface est de pouvoir changer le type de course pendant la simulation. `Rapide` et `Lent` l'implémentent.",
        "`MonitoringPhysio` est associée à un runner (Runner r), possède une liste de mesures (`List<Integer> mesures`) et une liste de trois seuils (`List<Integer> seuil`). Les attributs ont une visibilité protégée. Ses deux fonctionnalités, mesurerGrandeurPhysio et analyserMesures, sont concrètement implémentées dans les classes dérivées telles que `MonitoringCardio`, qui a comme propriété la mesure de la fréquence cardiaque (int mesFreqCardio).",
        "`BorneRFID` a comme attribut l'identifiant lu (int IdRFID) et comme méthode identifier(Runner runner).",
        "Donnez le diagramme de classes : visibilités, relations, cardinalités et navigabilités. Ni getters/setters, ni constructeurs.",
      ],
      steps: [
        { t: 'Classes et interface', items: ['Equipe, Runner, BorneRFID, MonitoringCardio, Rapide, Lent', 'MonitoringPhysio : **abstraite** (méthodes implémentées dans les dérivées)', 'TypeDeCourse : **interface**'] },
        { t: 'Héritage et réalisations', items: ['MonitoringCardio → MonitoringPhysio (héritage)', 'Rapide, Lent ⇢ TypeDeCourse (réalisation, en pointillés)'] },
        { t: 'Relations', items: ['Equipe — Runner : 1 — * (« ne peut appartenir à plusieurs équipes »), agrégation', 'Runner → TypeDeCourse : 1', 'Runner ↔ MonitoringPhysio : 1 — 1, navigable dans les deux sens (monitor, r)', 'Runner → BorneRFID : * — 1'] },
        { t: 'Dépendance', items: ['BorneRFID utilise Runner en paramètre de identifier : dépendance, facultative ici'] },
        { t: 'Visibilités', items: ['MonitoringPhysio : attributs protégés (#)', 'mesurerGrandeurPhysio() et analyserMesures() en italique dans la mère, redéfinies dans MonitoringCardio'] },
      ],
      rubric: ['Equipe — Runner avec 1 et *', 'Runner → TypeDeCourse', 'Runner — MonitoringPhysio (1 — 1)', 'Runner → BorneRFID', 'TypeDeCourse en interface, deux réalisations en pointillés', 'MonitoringPhysio abstraite, attributs #', 'MonitoringCardio hérite et implémente les deux méthodes', 'Attributs typés, méthodes courir et identifier'],
      diagram: { title: 'RunningHealthy', classes: [
        box('E', 'Equipe', 10, 60, ['- nom : String']),
        box('R', 'Runner', 270, 10, ['- nom : String', '- freqCardio : int', '- tauxOxy : int', '- distance : double', '- tag : int'], ['+ courir() : void']),
        box('T', 'TypeDeCourse', 620, 20, [], ['+ accelerer() : void', '+ ralentir() : void'], 'interface'),
        box('A', 'Rapide', 560, 220, [], ['+ accelerer() : void', '+ ralentir() : void']),
        box('L', 'Lent', 790, 220, [], ['+ accelerer() : void', '+ ralentir() : void']),
        box('B', 'BorneRFID', 10, 280, ['- idRFID : int'], ['+ identifier(runner : Runner) : void']),
        box('M', 'MonitoringPhysio', 270, 400, ['# mesures : List<Integer>', '# seuil : List<Integer>'], ['*+ mesurerGrandeurPhysio() : void', '*+ analyserMesures() : void'], 'abstract'),
        box('C', 'MonitoringCardio', 640, 400, ['- mesFreqCardio : int'], ['+ mesurerGrandeurPhysio() : void', '+ analyserMesures() : void'])],
        edges: [e('E', 'R', 'aggr', { m1: '1', m2: '*' }), e('R', 'T', 'navig', { m1: '*', m2: '1' }), e('A', 'T', 'realize'), e('L', 'T', 'realize'),
          e('R', 'B', 'navig', { m1: '*', m2: '1' }), e('R', 'M', 'navig', { m1: '1', m2: '1', off: -14 }), e('M', 'R', 'navig', { off: -14 }), e('C', 'M', 'inherit')] },
    },
    {
      id: 'p-aviz', src: 'Final A22 II.1 (2 pts)', title: "SimVehicleFleet : cas d'utilisation",
      context: [
        "L'agence de location Aviz veut une application qui simule la gestion de sa flotte de voitures et d'utilitaires, afin d'étudier sa rentabilité.",
        "L'utilisateur doit consulter une base de données nationale de véhicules d'occasion afin de composer sa flotte. La flotte constituée, il peut lancer une simulation du fonctionnement de l'ensemble des véhicules qui sont alors en service. Lorsqu'un véhicule totalise un certain nombre de défauts, il est déclaré hors service. L'utilisateur peut consulter l'ensemble des véhicules hors service, l'ensemble des voitures hors service ainsi que l'ensemble des utilitaires hors service.",
        "L'utilisateur peut choisir pour chaque catégorie de véhicule un contrat de maintenance. Il peut donc calculer le coût total de l'entretien de sa flotte, auquel il peut éventuellement ajouter un coût additionnel relatif au lavage des véhicules. Afin de comparer différentes configurations, il est également possible d'enregistrer / de charger la composition d'une flotte.",
        "Donnez le diagramme des cas d'utilisation.",
      ],
      steps: [
        { t: 'Acteurs', items: ['Utilisateur (principal)', "Base nationale des véhicules : système externe, acteur secondaire"] },
        { t: 'Cas principaux', items: ['Composer la flotte, Lancer une simulation, Consulter les véhicules hors service, Calculer le coût d\'entretien, Enregistrer une flotte, Charger une flotte'] },
        { t: '«include»', items: ['« **doit** consulter une base » : Composer la flotte → Consulter la base nationale', '« choisir un contrat… il peut **donc** calculer » : Calculer le coût → Choisir un contrat'] },
        { t: '«extend»', items: ['« peut **éventuellement** ajouter » : Ajouter le coût de lavage → Calculer le coût'] },
        { t: 'Généralisation', items: ['Consulter les voitures / les utilitaires hors service spécialisent Consulter les véhicules hors service'] },
      ],
      rubric: ['Utilisateur hors du rectangle, relié aux cas principaux', 'Rectangle avec le nom du système', 'Cas nommés par des verbes à l\'infinitif', 'include : Composer → Consulter la base', 'include : Calculer le coût → Choisir un contrat', 'extend : Ajouter le lavage → Calculer le coût (bon sens)', 'Généralisation des consultations hors service'],
      diagram: { system: 'SimVehicleFleet',
        actors: [{ id: 'U', name: 'Utilisateur', x: -90, y: 330 }, { id: 'B', name: 'Base\nnationale', x: 860, y: 70 }],
        cases: [
          { id: 'comp', name: 'Composer la flotte', x: 290, y: 70 }, { id: 'base', name: 'Consulter la base\nnationale', x: 640, y: 70 },
          { id: 'enr', name: 'Enregistrer une flotte', x: 290, y: 150 }, { id: 'cha', name: 'Charger une flotte', x: 290, y: 220 },
          { id: 'sim', name: 'Lancer une simulation', x: 290, y: 290 },
          { id: 'hs', name: 'Consulter les véhicules\nhors service', x: 290, y: 380 }, { id: 'hv', name: 'Consulter les voitures\nhors service', x: 650, y: 320 }, { id: 'hu', name: 'Consulter les utilitaires\nhors service', x: 650, y: 410 },
          { id: 'cout', name: "Calculer le coût\nd'entretien", x: 290, y: 530 }, { id: 'ctr', name: 'Choisir un contrat\nde maintenance', x: 650, y: 510 }, { id: 'lav', name: 'Ajouter le coût\nde lavage', x: 650, y: 600 }],
        edges: ['comp', 'enr', 'cha', 'sim', 'hs', 'cout'].map((k) => e('U', k, 'assoc')).concat([e('B', 'base', 'assoc'), e('comp', 'base', 'include'), e('hv', 'hs', 'gener'), e('hu', 'hs', 'gener'), e('cout', 'ctr', 'include'), e('lav', 'cout', 'extend')]) },
    },
    {
      id: 'p-jouets', src: 'Final A21 II.1 (~6 pts)', title: "Fabrication de jouets : cas d'utilisation",
      context: [
        "Une société fabrique des jouets en bois. Des robots découpent les pièces, les déposent sur une chaîne d'assemblage, où un dernier robot emballe le jouet fini. Le technicien souhaite une application qui lui permette de dessiner le plan d'un jouet pour ensuite le transmettre aux robots.",
        "Il doit pouvoir dessiner une pièce et éventuellement la colorier et opérer différentes transformations telles que la rotation, la translation, l'homothétie.",
        "Pour dessiner le plan d'un nouveau jouet, il faut dessiner ses pièces. Le technicien doit également pouvoir sauvegarder en mémoire le plan du jouet, le charger pour le compléter.",
        "L'application permet au technicien de gérer la production, qui implique de transmettre le plan aux robots, de démarrer la production. De plus, s'il le souhaite, il peut être tenu informé du nombre de jouets produits, connaître le coût de la production terminée.",
        "Donnez le diagramme des cas d'utilisation.",
      ],
      steps: [
        { t: 'Acteurs', items: ['Technicien (principal)', 'Robots : ils reçoivent le plan, acteur secondaire'] },
        { t: '«include»', items: ['« il **faut** dessiner ses pièces » : Dessiner le plan → Dessiner une pièce', '« gérer la production, qui **implique** de… » : → Transmettre le plan, → Démarrer la production'] },
        { t: '«extend»', items: ['« **éventuellement** la colorier et opérer des transformations » : Colorier, Transformer → Dessiner une pièce', "« **s'il le souhaite** » : Suivre le nombre de jouets, Connaître le coût → Gérer la production"] },
        { t: 'Généralisation', items: ['Rotation, Translation, Homothétie spécialisent Transformer une pièce (« telles que »)'] },
        { t: 'Autres cas', items: ['Sauvegarder le plan, Charger le plan'] },
      ],
      rubric: ['Technicien relié aux cas principaux', 'Robots en acteur secondaire', 'include : Dessiner le plan → Dessiner une pièce', 'include : Gérer la production → Transmettre et Démarrer', 'extend : Colorier et Transformer → Dessiner une pièce', 'Généralisation : rotation, translation, homothétie', 'extend : nombre de jouets et coût → Gérer la production', 'Sauvegarder et Charger le plan'],
      diagram: { system: 'Fabrication de jouets',
        actors: [{ id: 'T', name: 'Technicien', x: 50, y: 310 }, { id: 'R', name: 'Robots', x: 1130, y: 420 }],
        cases: [
          { id: 'piece', name: 'Dessiner une pièce', x: 290, y: 80 }, { id: 'col', name: 'Colorier la pièce', x: 620, y: 60 }, { id: 'tra', name: 'Transformer la pièce', x: 620, y: 150 },
          { id: 'rot', name: 'Rotation', x: 930, y: 80 }, { id: 'tsl', name: 'Translation', x: 930, y: 150 }, { id: 'hom', name: 'Homothétie', x: 930, y: 220 },
          { id: 'plan', name: "Dessiner le plan\nd'un jouet", x: 290, y: 210 }, { id: 'sau', name: 'Sauvegarder le plan', x: 290, y: 300 }, { id: 'cha', name: 'Charger le plan', x: 290, y: 370 },
          { id: 'prod', name: 'Gérer la production', x: 290, y: 510 }, { id: 'trm', name: 'Transmettre le plan', x: 680, y: 420 }, { id: 'dem', name: 'Démarrer la production', x: 680, y: 490 },
          { id: 'nb', name: 'Suivre le nombre\nde jouets produits', x: 680, y: 570 }, { id: 'cout', name: 'Connaître le coût\nde production', x: 680, y: 660 }],
        edges: ['piece', 'plan', 'sau', 'cha', 'prod'].map((k) => e('T', k, 'assoc')).concat([e('R', 'trm', 'assoc'), e('plan', 'piece', 'include'), e('col', 'piece', 'extend'), e('tra', 'piece', 'extend'),
          e('rot', 'tra', 'gener'), e('tsl', 'tra', 'gener'), e('hom', 'tra', 'gener'), e('prod', 'trm', 'include'), e('prod', 'dem', 'include'), e('nb', 'prod', 'extend'), e('cout', 'prod', 'extend')]) },
    },
  ];

  O.data.uml.plans = plans.concat(O.data.uml.plans);

  // Chapitre 13 : le même vocabulaire, dessiné (les finals A21 et A22 demandent ce diagramme).
  const example = { system: 'Bibliothèque',
    actors: [{ id: 'B', name: 'Bibliothécaire', x: 70, y: 130 }],
    cases: [{ id: 'p', name: 'Gérer les prêts', x: 320, y: 60 }, { id: 'i', name: "S'identifier", x: 640, y: 60 }, { id: 'r', name: 'Gérer un retard', x: 320, y: 190 }, { id: 'c', name: 'Envoyer un courriel', x: 640, y: 190 }],
    edges: [e('B', 'p', 'assoc'), e('B', 'r', 'assoc'), e('p', 'i', 'include'), e('c', 'r', 'extend')] };
  O.data.codex = (O.data.codex || []).map((c) => (c.id !== 'uml-cas' ? c : { ...c, blocks: c.blocks.concat([
    { t: 'h', s: 'À quoi cela ressemble' }, { t: 'uml', d: example },
    { t: 'link', href: '#plans--p-jouets', s: "S'entraîner sur le final A21 (cas d'utilisation, ~6 points)" }]) }));
})(typeof window !== 'undefined' ? window : globalThis);
