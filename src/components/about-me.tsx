"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui";
import { track } from "@/lib/analytics";
import { api } from "@/lib/api";
import { MAX_ABOUT_CHARS } from "@/lib/config";
import { useT } from "@/lib/i18n";

/** Settings: a note about yourself that the model gets in every chat. */
export function AboutMe() {
  const t = useT();
  const [saved, setSaved] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");

  useEffect(() => {
    let gone = false;
    api<{ about: string }>("/api/profile/about").then(
      ({ about }) => {
        if (gone) return;
        setSaved(about);
        setText(about);
      },
      () => !gone && setState("failed"),
    );
    return () => {
      gone = true;
    };
  }, []);

  async function save() {
    setState("busy");
    try {
      const { about } = await api<{ about: string }>("/api/profile/about", { method: "PUT", body: { about: text } });
      setSaved(about);
      setText(about);
      setState("saved");
      track("about_save", { filled: about.length > 0 });
    } catch {
      setState("failed");
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <textarea
        rows={4}
        value={text}
        disabled={saved === null}
        maxLength={MAX_ABOUT_CHARS}
        aria-label={t("about.title")}
        placeholder={t("about.placeholder")}
        onChange={(e) => {
          setText(e.target.value);
          setState("idle");
        }}
        className="block w-full resize-y rounded-xl border border-border bg-surface px-3.5 py-3 text-[15px] leading-6 outline-none placeholder:text-muted focus:border-accent"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={saved === null || text.trim() === saved || state === "busy"}>
          {t("about.save")}
        </Button>
        {state === "saved" && (
          <p role="status" className="inline-flex items-center gap-1.5 text-sm">
            <Check className="size-4 text-accent-text" />
            {t("about.saved")}
          </p>
        )}
        {state === "failed" && (
          <p role="alert" className="text-sm text-danger">
            {t("error.generic")}
          </p>
        )}
      </div>
    </form>
  );
}
