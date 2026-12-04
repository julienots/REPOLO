# Équipe de minuit • cahier des charges

## Intention
Une tournée solo de récupération dans un quartier industriel. Une bonne décision doit se lire à l’écran : prendre un objet de plus, détourner le surveillant ou rentrer. Le jeu reste jouable hors ligne, en paysage, à deux pouces.

| Priorité | Situation du joueur | Réalisation attendue | Recette |
|---|---|---|---|
| P0 | Je glisse à droite | Le regard pivote à droite. Les deux axes sont proportionnels à la hauteur de l’écran. | Mesurer le signe de rotation après un glissement. |
| P0 | Le mur se rapproche | La perche se raccourcit immédiatement devant le décor, puis se redéploie progressivement. | Comparer les distances devant un obstacle et en espace libre. |
| P0 | Je regarde en hauteur | Le regard est borné. Le changement de vue garde la direction horizontale. | Tester une rotation extrême et les deux vues. |
| P0 | Mon pouce quitte l’écran | Le joystick revient à zéro. Un autre doigt peut orienter la caméra en marchant. | Captures de pointeurs indépendantes, relâchement et perte de focus. |
| P1 | La rotation me gêne | Trois sensibilités, vue mémorisée et recentrage manuel en pause. | Changer le réglage, recharger, vérifier sa valeur. |
| P1 | Je découvre le quartier | Le fourgon est le refuge. Un indicateur donne le cap et la distance de la cible. | Vérifier les cibles après chargement, quota et badge. |
| P1 | Je termine ma première tournée | La nuit suivante demande une remise sous tension aux Archives. La dernière exige un passage au terminal et un retour vivant. | Tester le passage de contrat, les deux terminaux et la fin. |
| P1 | Un monstre arrive | Un mur bloque la détection visuelle. Un garde en poursuite peut contourner le bâtiment. | Tester une ligne de vue masquée et un détour sur la grille. |
| P1 | Je pose un leurre | Seuls les gardes à portée sont distraits. Le leurre laisse un délai pour s’éloigner. | Tester la capture avec un leurre éloigné. |
| P1 | Je sors des rues principales | Distinguer les Archives, la fonderie et le quai par des structures et des éclairages locaux. | Capturer une image du jeu compilé. |
| P1 | Je suis repéré | Alerte visuelle et battements espacés selon le danger. | Vérifier le retour au calme au fourgon. |
| P0 | Je ferme le jeu | Les livraisons, la remise sous tension et la progression survivent au rechargement. | Test de reprise et sauvegarde de fin. |
| P0 | Je l’installe sur Android | Application distincte de l’ancienne édition signée pour les tests. | Compiler, vérifier la signature, installer, ouvrir le plan et tester Retour sur Android 15 émulé. |

## Limites de validation
Les tests de campagne accélèrent les trajets. La prise en main à deux pouces, les performances sur un téléphone physique et l’équilibrage d’une tournée humaine demandent un essai sur appareil.
