# ASV Happing Vereinsshop

Online shop for ASV Happing e.V. (React + Vite + Tailwind).

## Local development
    npm ci
    npm run dev

## Deploy
Netlify builds automatically from this repo (`npm run build`, publish dir `dist`).

For a draft deploy from a local checkout with the Netlify CLI, run `npm ci --include=dev` first so the build can find Vite and its dependencies.
