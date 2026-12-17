# my-portfolio

One field of particles that becomes each project as you scroll. Next.js, three.js, GSAP and Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run messages # read what people sent through the contact form
```

- `src/content.ts`: all the words. Add your experience, education and certifications here; each section appears once it has an entry.
- `src/lib/shapes.ts`: the hills, patch, coach, hand, containers and paper plane, generated from maths.
- `src/lib/field.ts`: the shader, camera and colours.
- `src/components/Stage.tsx`: scroll handling and text animation.

## Contact messages

The form posts to `src/app/api/contact/route.ts`, which saves to SQLite at `data/messages.db` (set `DATABASE_PATH` to move it). The file holds other people's details, so git ignores it. It needs Node 24+ and a host with a permanent disk: on serverless hosts such as Vercel, local files are not kept, so there the form opens the visitor's email app instead.

Visitors who ask their system for reduced motion get still shapes and no scroll effects.
