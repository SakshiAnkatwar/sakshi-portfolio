# Sakshi Raju Ankatwar — Portfolio Website

A responsive, zero-dependency Data Scientist portfolio using a deep forest-obsidian (`#070E0D`) and electric-emerald (`#25E88A`) visual theme with a Mint-Ivory light theme toggle.

## Project Files

- `index.html` — Main portfolio: home, experience, projects & live Dual-Route Estimator, skills & category highlights, results & credentials, and contact form.
- `styles.css` — Responsive design system, dark/light themes, layouts, keyboard focus states, reduced-motion safeguards, and interaction styles.
- `script.js` — Theme persistence, kinetic emerald canvas, rotating badge, counters, marquee, Raah dual-route map & estimator, donut/category skill filters, skill provenance trace, `Ctrl+K` command palette, case-study modals, and validated `mailto:` contact form.
- `resume.html` — Print-optimized A4 resume page.
- `assets/sakshi-portrait.jpg` — Studio portrait (1254 × 1254).
- `assets/favicon.svg` — Emerald `SA` monogram favicon.

## Local Preview

```powershell
cd "d:\Antigravity Project\portfolio"
python -m http.server 8000
```

Open `http://localhost:8000/`.

## Before Publishing

1. Confirm all links, contact details, and resume copy are current.
2. Never commit API keys, passwords, access tokens, or private files.
3. Test on desktop and mobile viewports (dark and light themes).

## GitHub Upload & Pages Deployment

```powershell
cd "d:\Antigravity Project\portfolio"
git init -b main
git add .
git commit -m "Initial portfolio commit"
git remote add origin https://github.com/SakshiAnkatwar/<REPO_NAME>.git
git push -u origin main
```

If the repository already has a remote, skip `git remote add origin`.

To publish for free with **GitHub Pages**, go to **Settings → Pages**, select **Deploy from a branch**, pick **`main`** / **`/ (root)`**, and click **Save**. For a custom `.dev` domain, Netlify's Domain Management shows the exact DNS records to add at your registrar.
