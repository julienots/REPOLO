# Service de Nuit 3D — vérifications Android

Le jeu utilise WebGL en perspective. Le fichier art/modeles.py produit une bibliothèque glTF 2.0 de 17 maillages. Le paquet embarque cette bibliothèque, les deux caméras, le quartier, les commandes tactiles et les sons synthétisés. La campagne se joue en solo, hors ligne et en paysage.

| Fonction | Preuve |
|---|---|
| Rendu en perspective et modèles | test_3d.py lance Chromium avec WebGL, vérifie les erreurs GPU et contrôle la variation des couleurs de la capture. Une capture réalisée sur Android montre le personnage, le chariot, le fourgon et le quartier. |
| Caméra et commandes | Le test déplace le joystick, vérifie le changement de position, fait pivoter la caméra et change de vue. |
| Progression et reprise | Le test exécute les trois contrats, choisit une amélioration, récupère le badge, retourne au fourgon et recharge la sauvegarde terminée. Les déplacements vers les points de mission sont simulés pour ce contrôle. |
| Poursuite et objets | Le système de capture renvoie le personnage au quai. Les objets perdus redeviennent disponibles en rayon. |
| Navigation | tests/service-de-nuit/campaign.cjs vérifie par parcours de grille les chemins entre le fourgon, chacun des 24 emplacements et le badge. |
| Distribution | build.sh compile le lanceur Android et le DEX, embarque les assets, aligne et signe l’APK. apksigner vérifie la signature. |

La touche Vue alterne la caméra à l’épaule et la première personne. Une aide facultative ralentit les créatures. Le jeu est en français. Le paquet ne demande aucune permission réseau.

Les performances sur téléphone physique, les longues sessions, l’équilibrage avec des joueurs et le confort au pouce restent à vérifier. Les versions de test utilisent une signature créée lors de la compilation.

Android 15 émulé, exécution GitHub Actions 47348479067 : installation du paquet signé, lancement, entrée en jeu, affichage du plan, reprise et pause par la touche Retour validés.
