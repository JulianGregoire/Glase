# Glaise

Jeu d'horreur en pâte à modeler, en 3D vue de côté, dans le navigateur (three.js et Jolt Physics).
Clavier, manette (Switch 2 comprise, à choisir dans les réglages) ou écran tactile.

1. Le Dortoir
2. L'Atelier
3. Le Pétrissoir

## Organisation

- `public/` est le site, servi tel quel par Cloudflare Workers (`wrangler.jsonc`). Il n'y a pas d'étape de construction.
- Une fois le dépôt relié à Cloudflare, chaque envoi sur `main` lance `npx wrangler deploy` et met le site à jour.
- Dans le code, les numéros internes ne suivent pas l'ordre de l'histoire : `acte3` est le Dortoir, `acte1` l'Atelier, `acte2` le Pétrissoir.

Ce dépôt contient le jeu publié. Les outils qui fabriquent les modèles, la lumière et les sons n'y sont pas.

## Jouer en local

```
npx wrangler dev
```
