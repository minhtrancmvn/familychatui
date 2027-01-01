"use client";

import { Check } from "lucide-react";
import { useMemo, useState } from "react";

import { ProfileAvatar } from "@/components/avatars";
import { Modal } from "@/components/ui";
import { track } from "@/lib/analytics";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";

/** Gives someone else in the family a copy of a chat, or of one answer (`messageId`). */
export function ShareDialog({ chatId, messageId, onClose }: { chatId: string; messageId?: string; onClose: () => void }) {
  const t = useT();
  const profiles = useAppStore((s) => s.profiles);
  const activeId = useAppStore((s) => s.activeProfileId);
  const others = useMemo(() => profiles.filter((p) => p.id !== activeId), [profiles, activeId]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);

  async function share(profileId: string) {
    setBusy(true);
    setFailed(false);
    try {
      await api(`/api/chats/${chatId}/share`, { body: { profileId, messageId } });
      track("chat_share", { part: messageId ? "answer" : "chat" });
      setSent((ids) => [...ids, profileId]);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={messageId ? t("share.answerTitle") : t("share.chatTitle")}>
      <p className="text-sm text-muted">{others.length ? t(messageId ? "share.answerHelp" : "share.chatHelp") : t("share.nobody")}</p>
      <ul className="mt-3 space-y-1">
        {others.map((p) => {
          const done = sent.includes(p.id);
          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={busy || done}
                onClick={() => void share(p.id)}
                className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-surface-2 disabled:cursor-default"
              >
                <ProfileAvatar profile={p} size={36} />
                <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                {done && (
                  <span role="status" className="inline-flex items-center gap-1 text-sm text-muted">
                    <Check className="size-4 text-accent-text" />
                    {t("share.sent")}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {failed && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {t("error.generic")}
        </p>
      )}
    </Modal>
  );
}
