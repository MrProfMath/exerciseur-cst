# Exerciseur de mathématiques CST : prototype autonome

## Démarrer

1. Décompresser le ZIP.
2. Ouvrir un terminal dans le dossier `exerciseur-cst`.
3. Lancer `python -m http.server 8000` (ou `python3 -m http.server 8000`).
4. Ouvrir `http://localhost:8000` dans le navigateur.

Pour GitHub Pages, déposer le contenu du dossier à la racine du dépôt, puis activer Pages dans les paramètres du dépôt (branche principale, dossier racine).

## Fonctionnement

- Banque de **75 questions de démonstration**, réparties sur 5 compétences de fonctions affines. Ce ne sont **pas** les questions de votre ancien prototype ni une banque validée pour l'examen ministériel.
- Évaluation complète de 15 questions, 3 par compétence.
- Entraînement ciblé de 3 questions par compétence non maîtrisée provisoirement.
- Priorité aux questions inédites, puis aux moins utilisées.
- Bilan et historique enregistrés localement dans `localStorage` pour chaque identifiant saisi.
- Les corrections sont montrées après chaque réponse.

## Personnalisation

Le fichier `data/chapitre-01.json` contient les champs `id`, `chapitre`, `competence`, `difficulte` (1 à 3), `question`, `choix` (4 propositions), `reponse` (index de 0 à 3), `explication`.
Pour remplacer la banque, exporter les données Excel vers ce format JSON en conservant les identifiants stables. L'application fournie ne convertit pas automatiquement Excel.

## Limites importantes

- Prototype **monochapitre**. Le moteur est séparé en `selection.js`, `diagnostic.js` et `progression.js` pour préparer l'ajout des autres chapitres.
- Les résultats sont propres à un navigateur et ne sont pas synchronisés. Un identifiant saisi n'est **pas** une authentification : ne pas utiliser pour stocker des données personnelles d'élèves en production.
- Les réponses correctes sont dans le JSON public, donc ce prototype convient à l'entraînement, **pas à une évaluation sécurisée**.
- Les règles de maîtrise sont indicatives; le diagnostic utilise les trois dernières réponses de chaque compétence. La confirmation nécessite deux groupes de trois bonnes réponses avec au moins une question de niveau 2 ou 3 dans chacun et six questions distinctes.
