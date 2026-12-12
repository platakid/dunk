# Skyjam pour iPhone

Jeu de basket hors ligne en mode portrait pour iOS 16 ou une version plus récente. Le projet utilise SwiftUI et WebKit. Le jeu, les illustrations et les animations sont intégrés à l’application. Les pièces et les objets sont virtuels. La progression est enregistrée sur l’appareil.

## Générer le fichier IPA

1. Décompresse l’archive et mets son contenu dans un dépôt GitHub. Vérifie que `codemagic.yaml`, `Skyjam.xcodeproj`, `Skyjam` et `scripts` sont directement à la racine du dépôt.
2. Sur [Codemagic](https://codemagic.io/apps), choisis **Add application** et connecte le dépôt. Utilise la configuration YAML du dépôt.
3. Lance **Skyjam - Unsigned IPA** sur la branche contenant le jeu. Le workflow vérifie le projet, exécute les tests et compile la version Release pour un iPhone physique.
4. Une fois la compilation terminée, ouvre **Artifacts** et télécharge `Skyjam-unsigned.ipa`. Signe le fichier avant de l’installer.

Aucune configuration de signature n’est nécessaire dans Codemagic. L’identifiant du paquet est `com.plata.skyjam`. Aucun compte de jeu ni service distant n’est requis.

## Jouer

Pose le doigt où tu veux sur le terrain et tire dans le sens opposé au tir. Tu peux viser sur 360°. Ramène ton doigt à son point de départ pour annuler. Les points indiquent la trajectoire. Relâche pour tirer. Tu peux commencer ton geste n’importe où sur le terrain.

Un panier avec contact vaut un point et interrompt la série. Les paniers parfaits valent de 2 à 10 points. Au troisième panier parfait consécutif, le ballon s’enflamme. Chaque panier rapporte 10 pièces, plus 5 fois le multiplicateur si le tir est parfait.

Les boutons **Balls**, **Spin** et **Worlds** ouvrent la collection, la roue et les mondes animés. Un tour coûte 200 pièces. Quatre ballons sont exclusifs à la case mystère. L’icône des pièces donne accès au bonus quotidien.

## Vérifications

Les tests JavaScript de `scripts/test.cjs` simulent les gestes, les collisions, les récompenses et le déblocage dans un environnement sans écran. Le fichier `scripts/check.sh` lance aussi les vérifications du projet sur macOS. Ouvre `Skyjam/Game/index.html` dans un navigateur de bureau pour essayer le jeu sans compiler. Les sauvegardes du navigateur et de l’application sont indépendantes.
