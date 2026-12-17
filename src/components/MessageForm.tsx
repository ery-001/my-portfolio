"use client";

import { useState, type FormEvent } from "react";

export default function MessageForm({ email, saves }: { email: string; saves: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "drafted">("idle");
  const [error, setError] = useState("");

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!saves) {
      const f = new FormData(form);
      const subject = encodeURIComponent(`Message from ${f.get("name")}`);
      const body = encodeURIComponent(`${f.get("message")}\n\n${f.get("name")}\n${f.get("email")}`);
      location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      setState("drafted");
      dispatchEvent(new Event("message-sent"));
      return;
    }
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      form.reset();
      setState("sent");
      dispatchEvent(new Event("message-sent")); // the paper plane takes off
    } catch (err) {
      // What they typed stays in the form.
      const known = err instanceof Error && !(err instanceof TypeError) && err.message;
      setError(known || "Your message didn’t send. Please try again, or email me instead.");
      setState("idle");
    }
  };

  return (
    <form className="note" onSubmit={send} onInput={() => (state === "sent" || state === "drafted") && setState("idle")}>
      <div className="pair">
        <label>Your name<input id="name" name="name" autoComplete="name" maxLength={100} required /></label>
        <label>Your email<input id="email" name="email" type="email" autoComplete="email" maxLength={200} required /></label>
      </div>
      <label>Your message<textarea id="message" name="message" maxLength={5000} required /></label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button className="go" disabled={state === "sending"}>{state === "sending" ? "Sending…" : saves ? "Send message" : "Write it in my email app"}</button>
      <p role="status">
        {state === "sent" && "Sent. Thank you, I’ll reply by email."}
        {state === "drafted" && <>Your email app should be open, ready to send. If not, write to <a href={`mailto:${email}`}>{email}</a></>}
        {error && <>{error} <a href={`mailto:${email}`}>{email}</a></>}
      </p>
    </form>
  );
}
