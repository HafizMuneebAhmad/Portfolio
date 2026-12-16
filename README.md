# Hafiz Muneeb Ahmad — Spatial Portfolio

A TypeScript and Vite portfolio with a procedural Three.js orchestration ring, stacked transformer attention grids, and spatial glass panels. The scene uses local geometry and lighting. A static illustration appears when WebGL2 is unavailable.

## Run and build

Requires Node.js 22.12 or later.

```sh
npm install
npm run dev
npm run typecheck
npm run build
```

## Update portfolio content

Edit [`src/data/portfolioData.ts`](./src/data/portfolioData.ts) for the name, biography, contact details, social links, skills, experience, education, FAQs, and project content. Project illustrations are generated in [`src/components/spatial/projectArt.ts`](./src/components/spatial/projectArt.ts); profile and downloadable CV assets are in `public/assets/`.

## Tune the visual system

- Edit color tokens, typography, and page spacing in `src/styles/base.css`.
- Adjust glass edge lighting and foreground depth in `src/styles/spatial.css`. Set the tilt angle and spring damping in `src/components/spatial/SpatialGlassCard.ts`.
- Change agent names, colors, orbit radius, and the number and spacing of attention layers in `src/components/3d/agentTopology.ts`.
- Tune orbit speed, particle density, and pixel ratio in `src/components/3d/settings.ts`. Adjust scene placement during scrolling in `src/components/3d/SceneRig.ts`.

## Architecture

- `src/main.ts` wires page rendering and interactive modules.
- `src/motion.ts` synchronizes Lenis scrolling, pointer damping, and the animation clock.
- `src/components/3d/` contains the persistent Three.js scene, agent ring, attention lattice, procedural studio lighting, and fallback illustration.
- `src/components/spatial/` contains the project shelf and dialog, shared glass surfaces, skills constellation, and floating dock.
- `src/styles/` contains the responsive glass and spatial UI styling.
