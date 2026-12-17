"use client";

import { useState, type FormEvent } from "react";

/** Hands the visitor's message to their own email app, or to LinkedIn if no address is set.
 *  Nothing is stored and no third party is involved. */
export default function MessageForm({ email, linkedin }: { email: string; linkedin: string }) {
  const [status, setStatus] = useState("");

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    const text = `${String(f.get("message")).trim()}\n\n${name}`;

    if (email) {
      const subject = encodeURIComponent(`Message from ${name}`);
      location.href = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(text)}`;
      setStatus("Your email app should be open with the message ready to send.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Message copied. Paste it into a LinkedIn message to send it.");
      open(linkedin, "_blank", "noopener");
    } catch {
      setStatus("Your browser blocked copying. Please copy your message and send it on LinkedIn.");
    }
  };

  return (
    <form className="note" onSubmit={send}>
      <label>Your name<input id="name" name="name" autoComplete="name" required /></label>
      <label>Your message<textarea id="message" name="message" required /></label>
      <button className="go">{email ? "Write it in my email app" : "Copy and open LinkedIn"}</button>
      <p role="status">{status}</p>
    </form>
  );
}
