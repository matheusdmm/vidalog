# Health Dashboard

A privacy-first health tracking app that runs entirely in your browser.

## Features

- **BMI** — real-time Body Mass Index with visual gauge and classification
- **Body Fat %** — U.S. Navy circumference method (waist, neck, hip)
- **Ideal Weight** — healthy range based on your height
- **Weight Tracker** — log entries over time, visualize progress on a chart, export/import JSON
- **Daily Habits** — create habits, track streaks, auto-resets at local midnight
- **FAQ / Help** — explains calculations, JSON format, and how to use an LLM to generate import data

## Tech stack

- [SvelteKit](https://kit.svelte.dev/) (Svelte 5 runes)
- [Tailwind CSS v4](https://tailwindcss.com/)
- TypeScript
- Vite
- All data stored in `localStorage` - no backend for now

## Getting started

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm run dev

# Build for production
pnpm run build

# Preview production build
pnpm run preview
```

## Routes

| Path       | Description                     |
| ---------- | ------------------------------- |
| `/`        | Main dashboard                  |
| `/privacy` | LGPD compliance & data deletion |
| `/faq`     | Help, JSON format, calculations |

## License

[CC BY-NC 4.0](./LICENSE) — free to use and adapt with attribution, not for commercial use.  
Copyright (c) 2026 Matheus da Fonseca Dummer
