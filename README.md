# my-portfolio

One field of particles that becomes each project as you scroll. Next.js, three.js, GSAP and Lenis, exported as static files.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

- `src/content.ts`: all the words. Add your experience, education and certifications here; each section appears once it has an entry.
- `src/lib/shapes.ts`: the hills, patch, coach, hand, containers and paper plane, generated from maths.
- `src/lib/field.ts`: the shader, camera and colours.
- `src/components/Stage.tsx`: scroll handling and text animation.

Visitors who ask their system for reduced motion get still shapes and no scroll effects.
