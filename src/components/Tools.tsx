"use client";

import { useState } from "react";
import { tools } from "@/content";

/** Point at a tool to see which projects used it. */
export default function Tools() {
  const [on, setOn] = useState(0);
  return (
    <div className="tools">
      <ul>
        {tools.map((t, i) => (
          <li key={t.name}>
            <button aria-pressed={on === i} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
              {t.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="used" aria-live="polite">
        <span>{tools[on].name} is in</span>
        {tools[on].used.map((u) => <b key={u}>{u}</b>)}
      </p>
    </div>
  );
}
