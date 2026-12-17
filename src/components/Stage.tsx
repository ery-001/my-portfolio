"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { Field } from "@/lib/field";

/** The particle canvas, plus everything that listens to scroll. */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);
  const paused = useRef(false);
  const [label, setLabel] = useState("Pause motion");
  const [still, setStill] = useState(false);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduce);
    gsap.registerPlugin(ScrollTrigger);

    const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]");
    let boxes: { top: number; height: number }[] = [];
    const measure = () => {
      boxes = scenes.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + scrollY, height: r.height };
      });
      update();
    };

    // Each new scene forms while its section rises into view.
    const update = () => {
      const vh = innerHeight;
      let p = 0;
      let q = 0;
      boxes.forEach((b, i) => {
        if (i > 0) p += gsap.utils.clamp(0, 1, (scrollY - (b.top - vh * 0.95)) / (vh * 0.95));
        if (scrollY + vh / 2 >= b.top) q = gsap.utils.clamp(0, 1, (scrollY + vh / 2 - b.top) / b.height);
      });
      field.current?.set(p, q);
    };

    let dead = false;
    import("@/lib/field").then(({ createField }) => {
      if (dead || !canvas.current || !ground.current) return;
      field.current = createField(canvas.current, ground.current, { still: reduce });
      field.current?.pause(paused.current);
      update();
    });

    const launch = () => field.current?.launch();
    addEventListener("message-sent", launch);

    measure();
    addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    let lenis: Lenis | undefined;
    let ctx: gsap.Context | undefined;
    const raf = (t: number) => lenis?.raf(t * 1000);

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.11, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      ctx = gsap.context(() => {
        gsap.from(".hero h1 i", { fontStretch: "50%", opacity: 0, yPercent: 30, duration: 1.3, ease: "expo.out", stagger: 0.035 });
        gsap.from(".hero .intro", { opacity: 0, y: 24, duration: 1, delay: 0.6, ease: "power3.out" });
        gsap.to(".hero h1 span", {
          xPercent: (i) => (i ? 14 : -14), ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });

        gsap.utils.toArray<HTMLElement>(".panel").forEach((panel) => {
          gsap.from(panel.querySelectorAll("h2, .line, .body, .facts > div, .foot, .ways, .note"), {
            opacity: 0, y: 46, duration: 0.9, ease: "expo.out", stagger: 0.06,
            scrollTrigger: { trigger: panel, start: "top 72%", toggleActions: "play none none reverse" },
          });
        });

        // On wide screens the panel is pinned, so let it leave before the next scene forms.
        gsap.matchMedia().add("(min-width: 900px)", () => {
          gsap.utils.toArray<HTMLElement>(".chapter").forEach((ch) => {
            gsap.to(ch.querySelector(".panel"), {
              opacity: 0, y: -70, ease: "power1.in",
              scrollTrigger: { trigger: ch, start: "bottom 118%", end: "bottom 82%", scrub: true },
            });
          });
        });

        // The award cards are dealt onto the page.
        gsap.from(".cards li", {
          opacity: 0, y: 70, rotate: (i) => [-7, 4, 8][i % 3], duration: 1, ease: "expo.out", stagger: 0.12,
          scrollTrigger: { trigger: ".cards", start: "top 88%" },
        });

        gsap.from(".tools li", {
          opacity: 0, y: 30, duration: 0.7, ease: "expo.out", stagger: 0.04,
          scrollTrigger: { trigger: ".tools", start: "top 80%" },
        });
      });
    }

    return () => {
      dead = true;
      removeEventListener("message-sent", launch);
      removeEventListener("scroll", update);
      ro.disconnect();
      gsap.ticker.remove(raf);
      lenis?.destroy();
      ctx?.revert();
      field.current?.dispose();
      field.current = null;
    };
  }, []);

  const toggle = () => {
    paused.current = !paused.current;
    field.current?.pause(paused.current);
    setLabel(paused.current ? "Play motion" : "Pause motion");
  };

  return (
    <>
      <div ref={ground} className="ground" aria-hidden="true" />
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      {!still && <button className="motion" data-paused={label === "Play motion"} onClick={toggle}>{label}</button>}
    </>
  );
}
