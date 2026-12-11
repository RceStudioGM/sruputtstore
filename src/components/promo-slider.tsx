"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { PromoSlide } from "@/lib/home-content";

const AUTOPLAY_MS = 5000;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function PromoArt() {
  return (
    <div className="promo-art" aria-hidden="true">
      <div className="promo-disc" />
      <div className="cup cup-a">
        <span>SRU<br />PUTT</span>
      </div>
      <div className="cup cup-b">
        <span>SIP<br />HAPPY</span>
      </div>
    </div>
  );
}

export function PromoSlider({ slides }: { slides: PromoSlide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [active, setActive] = useState(0);

  const goTo = useCallback((index: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  const onScroll = useCallback(() => {
    const el = track.current;
    if (el && el.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
  }, []);

  useEffect(() => {
    if (slides.length < 2 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el || paused.current || document.hidden || !el.clientWidth) return;
      goTo((Math.round(el.scrollLeft / el.clientWidth) + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, goTo]);

  return (
    <div className="promo-wrap" aria-roledescription="carousel" aria-label="Promo SRUPUTT">
      <div
        className="promo-track"
        ref={track}
        onScroll={onScroll}
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
        onTouchStart={() => (paused.current = true)}
        onTouchEnd={() => (paused.current = false)}
      >
        {slides.map((slide, i) => (
          <article
            className={`promo-slide${slide.image_url ? " promo-slide-image" : ""}`}
            style={slide.image_url ? {
              backgroundImage: `linear-gradient(90deg, rgba(74,43,32,.94), rgba(74,43,32,.58) 58%, rgba(74,43,32,.12)), url("${slide.image_url}")`
            } : undefined}
            key={slide.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} dari ${slides.length}`}
          >
            <div className="promo-copy">
              <span className="promo-badge">{slide.badge}</span>
              <h2>
                {slide.title}
                {slide.accent && <>{" "}<em>{slide.accent}</em></>}
              </h2>
              <p>{slide.text}</p>
              <Link href={slide.href} className="promo-btn">
                {slide.cta} <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            {!slide.image_url && <PromoArt />}
          </article>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="promo-dots">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className="promo-dot"
              aria-label={`Ke slide ${i + 1}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
