# Commandes disponibles

> Node.js n'est pas dans le PATH système. Toujours patcher le PATH avant d'exécuter des commandes :
> ```powershell
> $env:PATH = "C:\Program Files\nodejs;" + $env:PATH
> cd "C:\Users\User\Desktop\claude\Tax-calculator"
> ```

## Commandes npm

| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur de développement → http://localhost:5173 |
| `npm run build` | Vérification TypeScript + build production Vite |
| `npm run preview` | Prévisualise le build de production |

## Fichier source

Ces commandes sont définies dans `package.json` à la racine du projet.
La configuration Node.js et les prérequis sont documentés dans `CLAUDE.md`.
