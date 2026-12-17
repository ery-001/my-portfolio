# my-portfolio

One field of particles that becomes each project as you scroll. Next.js, three.js, GSAP and Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run messages      # read messages saved on this computer
npm run messages:live # read messages from the live site (needs Vercel sign-in)
```

- `src/content.ts`: all the words. Add your experience, education and certifications here; each section appears once it has an entry.
- `src/lib/shapes.ts`: the hills, patch, coach, hand, containers and paper plane, generated from maths.
- `src/lib/field.ts`: the shader, camera and colours.
- `src/components/Stage.tsx`: scroll handling and text animation.

## Contact messages

The form posts to `src/app/api/contact/route.ts`. With `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` set, messages are saved to that Turso database. Without them they go to a local SQLite file, `data/messages.db` (set `DATABASE_PATH` to move it), which git ignores because it holds other people's details.

Vercel keeps no local files, so a Vercel build without Turso opens the visitor's email app instead. Redeploy after adding the variables.

Visitors who ask their system for reduced motion get still shapes and no scroll effects.
