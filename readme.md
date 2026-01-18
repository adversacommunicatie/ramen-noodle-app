# Ramen Noodle Recept Generator

Kleine webapp die op basis van 3 inputs een ramen-noodle recept uitrekent:
- Hydratatie (%)
- Aantal porties
- Portiegrootte (g verse noodles per portie)

Output: bloem, water, zout en sodium carbonate (Na2CO3) + korte werkwijze.

## Bestanden
- index.html
- styles.css
- app.js

## Lokaal draaien
Open `index.html` in je browser.

Tip (optioneel): draai een simpele lokale server:
- Python: `python -m http.server 8000`
- Ga naar: http://localhost:8000

## Publiceren via GitHub Pages
1. Maak een repo aan (bijv. `ramen-noodle-app`)
2. Upload de 3 bestanden (en deze README)
3. Ga naar **Settings → Pages**
4. Source: **Deploy from a branch**
5. Branch: `main` en folder: `/root`
6. Save

Je site komt live op:
https://adversacommunicatie.github.io/ramen-noodle-app/

## Publiceren via Netlify (sneller)
1. Ga naar Netlify
2. Add new site → Deploy manually
3. Sleep de map met bestanden in het uploadvlak

Klaar: je krijgt direct een `*.netlify.app` URL.
