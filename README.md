# Wardrobe

A phone-first wardrobe tracker. Add clothes, shoes, bags and accessories with photos, build outfits, log what you wear, and see cost-per-wear and never-worn items.

- Plain HTML/CSS/JS, no build step, no dependencies
- Data is stored on-device in the browser (IndexedDB). Use Insights > Export backup to keep a copy.
- Installable to your home screen (PWA) and works offline

## Deploy: GitHub then Vercel

1. Create a new empty repo on GitHub (e.g. `wardrobe`).
2. In this folder:
   ```
   git init && git add . && git commit -m "Wardrobe app"
   git branch -M main
   git remote add origin https://github.com/<you>/wardrobe.git
   git push -u origin main
   ```
3. On vercel.com: Add New > Project > import the repo. Framework preset: **Other**. Leave build command and output directory empty. Deploy.
4. Open the Vercel URL on your phone, then Share > Add to Home Screen (iPhone) or menu > Install app (Android).

Run locally: `python3 -m http.server 8000` and open http://localhost:8000
