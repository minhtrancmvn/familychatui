"use client";

import clsx from "clsx";
import { useMemo } from "react";

import { Markdown } from "@/components/markdown";
import { useT } from "@/lib/i18n";
import { isTitleSlide, parseSlides } from "@/lib/slides";

/** A presentation as a column of slides. The real layout is made for the download (src/lib/pptx.ts). */
export default function SlidesView({ text }: { text: string }) {
  const t = useT();
  const slides = useMemo(() => parseSlides(text), [text]);
  return (
    <ol className="h-full space-y-5 overflow-y-auto bg-surface-2 px-4 py-4">
      {slides.map((slide, i) => {
        const opening = isTitleSlide(slide, i);
        return (
          <li key={i} className="mx-auto max-w-2xl">
            <section
              aria-label={t("file.slideOf", { n: i + 1, total: slides.length })}
              className={clsx("flex min-h-52 flex-col rounded-lg border border-border bg-bg p-5 text-[15px] md:aspect-video md:h-auto md:p-8", opening && "justify-center")}
            >
              {slide.title && <h3 className={clsx("mb-3 font-bold", opening ? "text-2xl" : "text-lg text-accent-text")}>{slide.title}</h3>}
              <Markdown text={slide.body} />
            </section>
            {slide.notes && (
              <p className="mt-1.5 whitespace-pre-wrap px-1 text-sm text-muted">
                <span className="font-medium">{t("file.notes")}:</span> {slide.notes}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
