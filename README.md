# seven_star_web

React + TypeScript frontend for **7 STAR** (Vite, Tailwind CSS, React Router).

Design system: [`tools/DESIGN_GUIDE.md`](../../tools/DESIGN_GUIDE.md).

## Setup

```bash
npm install
npm run dev
```

| Script | Purpose |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Oxlint |

## Layout

```
src/
  styles/         # tokens.css + Tailwind base
  components/ui/  # shared primitives (Button, Input, …)
  components/layout/
  features/       # role/feature screens
  pages/          # route-level pages
```

<!-- Force Update -->

