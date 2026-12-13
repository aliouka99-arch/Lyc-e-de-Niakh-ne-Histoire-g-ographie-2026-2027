# BAC HG RÉUSSITE — Histoire-Géographie · Lycée de Niakhène

**Année scolaire : 2026–2027**  
**Responsable pédagogique : M. KA**

## Accès à l’application

- [Ouvrir BAC HG RÉUSSITE](https://aliouka99-arch.github.io/Lyc-e-de-Niakh-ne-Histoire-g-ographie-2026-2027/)
- [Ouvrir les fiches, cours et frises](https://aliouka99-arch.github.io/Lyc-e-de-Niakh-ne-Histoire-g-ographie-2026-2027/ressources.html)
- [Consulter le code source](https://github.com/aliouka99-arch/Lyc-e-de-Niakh-ne-Histoire-g-ographie-2026-2027)

## Contenu pédagogique

La banque principale comporte actuellement **226 questions** :
- 136 questions d’histoire ;
- 90 questions de géographie ;
- une explication pédagogique associée à chaque question.

L’espace ressources comprend 37 leçons et fiches, des séries de quiz et des frises chronologiques. Les contenus complémentaires sont distingués des leçons directement tirées des fascicules de référence.

## Utilisation par les élèves

1. Ouvrir le lien du quiz.
2. Choisir la matière et le thème.
3. Répondre aux questions et lire le retour explicatif après chaque réponse.
4. Pour conserver les résultats, créer un compte élève dans l’espace prévu à cet effet.
5. Conserver soigneusement le code personnel de huit caractères remis lors de l’inscription.

Le code élève doit rester personnel. Il ne faut pas le publier dans un groupe ou le transmettre à un autre élève.

## Utilisation sur téléphone Android

L’application est conçue comme une application web progressive (PWA). Après une première visite avec une connexion Internet, le navigateur compatible peut proposer son installation depuis son menu, par « Installer l’application » ou « Ajouter à l’écran d’accueil ».

Les cours et les quiz locaux peuvent être disponibles hors connexion après la mise en cache initiale. En revanche, la création de compte, la connexion, l’enregistrement des résultats et les fonctions administrateur nécessitent une connexion Internet.

## Espace administrateur

L’espace administrateur est protégé par l’authentification Supabase et une autorisation dédiée. Les identifiants administrateur ne doivent jamais être publiés dans ce dépôt ni communiqués aux élèves.

## Architecture technique

- Interface : HTML, CSS et JavaScript.
- Hébergement : GitHub Pages.
- Base de données et authentification : Supabase.
- Portail élève : fonction Supabase Edge Function `student-portal`.
- Fonctionnement hors connexion : manifeste PWA et service worker.
- Contrôles : workflow GitHub Actions de validation pédagogique et technique.

Aucune clé secrète de service Supabase ne doit être intégrée aux fichiers publics du dépôt.

## Limites de validation connues

Les contrôles automatisés vérifient la structure des cours, les questions, les choix, les réponses, les explications, la syntaxe JavaScript et les ressources PWA. Ils ne remplacent pas un essai réel sur téléphone avec un compte élève et un compte administrateur.

La protection Supabase contre les mots de passe compromis reste un réglage de sécurité à activer dans le tableau de bord du projet.

---
Projet pédagogique du Lycée de Niakhène — 2026/2027.
