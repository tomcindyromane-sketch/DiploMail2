# DiploMail — React/Vite + Netlify

Projet complet et corrigé pour Netlify.

## Déploiement recommandé

1. Crée un dépôt GitHub.
2. Upload tous les fichiers de ce dossier à la racine du dépôt.
3. Netlify → Add new site → Import from Git.
4. Paramètres :
   - Build command : `npm run build`
   - Publish directory : `dist`
   - Functions directory : `netlify/functions`
5. Ajoute la variable d'environnement :
   - `OPENAI_API_KEY = sk-proj-...`
6. Deploy.

## Connexion prototype

Mot de passe : `diplomail`

Tu peux le changer dans `src/App.jsx`, constante `ACCESS_PASSWORD`.

## Important

La clé OpenAI reste côté serveur dans `netlify/functions/rewrite.js`.
