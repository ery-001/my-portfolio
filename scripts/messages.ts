// npm run messages: prints everything sent through the contact form, newest first.
import { all, where } from "../src/lib/messages.ts";

// Strip control characters so a message can't send commands to the terminal.
const clean = (s: string) => s.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g, "");

const rows = await all();
console.log(`${rows.length} message${rows.length === 1 ? "" : "s"} in ${where}\n`);
for (const m of rows) {
  console.log(`#${m.id}  ${new Date(m.created_at).toLocaleString()}\n${clean(m.name)} <${clean(m.email)}>\n${clean(m.message)}\n`);
}
