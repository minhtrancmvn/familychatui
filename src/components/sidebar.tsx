"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import { Compass, GripVertical, MoreHorizontal, PanelLeftClose, Pencil, Pin, PinOff, Plus, Search, Settings, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ModelAvatar, ProfileAvatar } from "@/components/avatars";
import { Logo } from "@/components/logo";
import { MenuItem } from "@/components/popover";
import { ConfirmDialog, IconButton, PRESS } from "@/components/ui";
import { api } from "@/lib/api";
import { APP_NAME } from "@/lib/config";
import { useDismiss, useNow } from "@/lib/hooks";
import { useT } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { getModel } from "@/lib/models";
import { useActiveProfile, useAppStore } from "@/lib/store";
import type { Chat, SearchHit } from "@/lib/types";
import { foldText, groupByRecency } from "@/lib/util";

/** `hide`: the button that puts the sidebar away (desktop) or closes the drawer (phone). */
export function Sidebar({
  onNavigate,
  hide,
}: {
  onNavigate?: () => void;
  hide?: { id?: string; label: string; onClick: () => void };
}) {
  const t = useT();
  const profile = useActiveProfile();
  const chats = useAppStore((s) => s.chats);
  const leaveProfile = useAppStore((s) => s.leaveProfile);
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow();
  const [query, setQuery] = useState("");

  const { pinned, groups } = useMemo(() => {
    if (!profile) return { pinned: [], groups: [] };
    const q = foldText(query.trim());
    const mine = chats.filter((c) => c.profileId === profile.id && (!q || foldText(c.title).includes(q)));
    return {
      // Pinned chats on top, in the order people dragged them to; everything else by recency.
      pinned: mine.filter((c) => c.pinned).sort((a, b) => (a.pinOrder ?? 0) - (b.pinOrder ?? 0)),
      groups: groupByRecency(
        mine.filter((c) => !c.pinned).sort((a, b) => b.updatedAt - a.updatedAt),
        now,
      ),
    };
  }, [chats, profile, query, now]);
  const hits = useMessageSearch(query.trim());

  if (!profile) return null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* On a short screen (a phone on its side) the top scrolls away with the chats, so the list gets the room. */}
      <div className="flex min-h-0 flex-1 flex-col short:overflow-y-auto">
        <div className="flex items-center gap-2.5 pb-3 pl-4 pr-2 pt-[max(1rem,env(safe-area-inset-top))]">
          <Logo size={30} />
          <span className="min-w-0 flex-1 truncate font-semibold tracking-tight">{APP_NAME}</span>
          {hide && (
            <IconButton id={hide.id} label={hide.label} onClick={hide.onClick} className="-my-1.5">
              <PanelLeftClose className="size-5" />
            </IconButton>
          )}
        </div>

        <div className="space-y-1 px-3">
          <Link
            href="/"
            onClick={onNavigate}
            className={clsx("flex h-11 items-center gap-2 rounded-xl bg-accent-strong px-3 text-sm font-medium text-accent-fg hover:bg-accent-strong-hover md:h-10", PRESS)}
          >
            <Plus className="size-4" />
            {t("nav.newChat")}
          </Link>
          <Link
            href="/models"
            onClick={onNavigate}
            className={clsx(
              "flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors md:h-10",
              pathname === "/models" ? "bg-surface-3" : "hover:bg-surface-2",
            )}
          >
            <Compass className="size-4" />
            {t("nav.explore")}
          </Link>
        </div>

        <div className="px-3 pt-3">
          <label className="flex h-11 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 focus-within:border-accent md:h-9">
            <Search className="size-4 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("nav.search")}
              aria-label={t("nav.search")}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
        </div>

        <nav aria-label={t("nav.chats")} className="mt-1 min-h-0 flex-1 overflow-y-auto px-2 pb-2 short:flex-none short:overflow-visible">
          {pinned.length > 0 && (
            <section className="mt-3">
              <h3 className="px-2 pb-1 text-xs font-medium text-muted">{t("nav.pinned")}</h3>
              {/* Reordering a filtered subset would be confusing, so dragging is off while searching. */}
              <PinnedList chats={pinned} draggable={!query.trim()} pathname={pathname} onNavigate={onNavigate} />
            </section>
          )}
          {groups.map((group) => (
            <section key={group.key} className="mt-3">
              <h3 className="px-2 pb-1 text-xs font-medium text-muted">{t(group.key)}</h3>
              <ul>
                {group.items.map((chat) => (
                  <ChatItem key={chat.id} chat={chat} active={pathname === `/chat/${chat.id}`} onNavigate={onNavigate} />
                ))}
              </ul>
            </section>
          ))}
          {groups.length === 0 && pinned.length === 0 && (
            <p className={clsx("px-3 text-center text-sm text-muted", hits.length ? "py-3" : "py-6")}>
              {query ? t(hits.length ? "nav.noTitleMatch" : "nav.noMatch") : t("nav.empty")}
            </p>
          )}
          <MessageHits hits={hits} chats={chats} onNavigate={onNavigate} />
        </nav>
      </div>

      <div className="flex items-center gap-1 border-t border-border p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => {
            router.push("/profiles");
            leaveProfile();
          }}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-surface-2"
        >
          <ProfileAvatar profile={profile} size={34} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{profile.name}</span>
            <span className="block text-xs text-muted">{t("nav.switchProfile")}</span>
          </span>
        </button>
        <Link
          href="/settings"
          onClick={onNavigate}
          aria-label={t("nav.settings")}
          title={t("nav.settings")}
          className={clsx(
            "inline-flex size-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-text md:size-10",
            pathname === "/settings" && "bg-surface-3 text-text",
          )}
        >
          <Settings className="size-5" />
        </Link>
      </div>
    </div>
  );
}

const NO_HITS: SearchHit[] = [];

/** Looks inside the messages (on the server) once typing pauses. */
function useMessageSearch(query: string): SearchHit[] {
  const [result, setResult] = useState<{ query: string; hits: SearchHit[] }>({ query: "", hits: NO_HITS });
  const wanted = query.length >= 2 ? query : "";
  useEffect(() => {
    if (!wanted) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      api<{ hits: SearchHit[] }>(`/api/chats/search?q=${encodeURIComponent(wanted)}`, { signal: abort.signal }).then(
        ({ hits }) => setResult({ query: wanted, hits }),
        () => undefined, // typing went on, or offline: titles still filter
      );
    }, 300);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [wanted]);
  // While a longer query is on its way, the previous results stay up instead of flickering.
  return wanted && result.query && wanted.startsWith(result.query.slice(0, 2)) ? result.hits : NO_HITS;
}

function MessageHits({ hits, chats, onNavigate }: { hits: SearchHit[]; chats: Chat[]; onNavigate?: () => void }) {
  const t = useT();
  const shown = hits.flatMap((hit) => {
    const chat = chats.find((c) => c.id === hit.chatId);
    return chat ? [{ hit, chat }] : [];
  });
  if (!shown.length) return null;
  return (
    <section className="mt-3">
      <h3 className="px-2 pb-1 text-xs font-medium text-muted">{t("nav.inMessages")}</h3>
      <ul>
        {shown.map(({ hit, chat }) => (
          <li key={hit.messageId}>
            <Link
              href={`/chat/${chat.id}#m-${hit.messageId}`}
              onClick={() => {
                track("search_open");
                onNavigate?.();
              }}
              className="block rounded-lg px-2 py-2 hover:bg-surface-2"
            >
              <span className="block truncate text-sm">{chat.title}</span>
              <span className="line-clamp-2 break-words text-xs text-muted">
                {hit.before}
                <mark className="bg-accent-soft font-medium text-text">{hit.match}</mark>
                {hit.after}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A draggable (pinned) row: where dnd-kit attaches, how it moves, and the grip that starts a drag. */
interface DragRow {
  attach: (el: HTMLElement | null) => void;
  style: CSSProperties;
  dragging: boolean;
  grip: ReactNode;
}

/** Pinned chats, reordered by dragging the grip (mouse, touch, or keyboard: Space, arrows, Space). */
function PinnedList({
  chats,
  draggable,
  pathname,
  onNavigate,
}: {
  chats: Chat[];
  draggable: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  const reorderPinned = useAppStore((s) => s.reorderPinned);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = chats.map((c) => c.id);

  if (!draggable) {
    return (
      <ul>
        {chats.map((chat) => (
          <ChatItem key={chat.id} chat={chat} active={pathname === `/chat/${chat.id}`} onNavigate={onNavigate} />
        ))}
      </ul>
    );
  }
  return (
    <DndContext
      id="pinned-chats"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        reorderPinned(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul>
          {chats.map((chat) => (
            <SortableChatItem key={chat.id} chat={chat} active={pathname === `/chat/${chat.id}`} onNavigate={onNavigate} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableChatItem({ chat, active, onNavigate }: { chat: Chat; active: boolean; onNavigate?: () => void }) {
  const t = useT();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: chat.id,
  });
  const grip = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      aria-label={t("nav.dragPinned", { title: chat.title })}
      className="absolute left-0 top-1/2 z-[1] inline-flex size-11 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-md text-muted hover:bg-surface-3 hover:text-text active:cursor-grabbing md:size-7"
    >
      <GripVertical className="size-4" />
    </button>
  );
  return (
    <ChatItem
      chat={chat}
      active={active}
      onNavigate={onNavigate}
      drag={{ attach: setNodeRef, style: { transform: CSS.Transform.toString(transform), transition }, dragging: isDragging, grip }}
    />
  );
}

function ChatItem({
  chat,
  active,
  onNavigate,
  drag,
}: {
  chat: Chat;
  active: boolean;
  onNavigate?: () => void;
  drag?: DragRow;
}) {
  const t = useT();
  const renameChat = useAppStore((s) => s.renameChat);
  const deleteChat = useAppStore((s) => s.deleteChat);
  const setPinned = useAppStore((s) => s.setPinned);
  const router = useRouter();
  const [menuAt, setMenuAt] = useState<{ top: number; left: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const refs = useMemo(() => [menuRef, triggerRef], []);
  const closeMenu = useCallback(() => setMenuAt(null), []);
  useDismiss(refs, closeMenu, menuAt !== null);
  const model = getModel(chat.modelId);

  if (editing) {
    const save = (value: string) => {
      const title = value.trim();
      if (title) renameChat(chat.id, title);
      setEditing(false);
    };
    return (
      <li ref={drag?.attach} style={drag?.style}>
        <input
          autoFocus
          defaultValue={chat.title}
          aria-label={t("chat.titleLabel")}
          onBlur={(e) => save(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save(e.currentTarget.value);
            if (e.key === "Escape") setEditing(false);
          }}
          className="h-11 w-full rounded-lg border border-accent bg-surface px-2 text-sm outline-none md:h-9"
        />
      </li>
    );
  }

  return (
    <li ref={drag?.attach} style={drag?.style} className={clsx("group relative", drag?.dragging && "z-10 rounded-lg bg-surface shadow-lg")}>
      {drag?.grip}
      <Link
        href={`/chat/${chat.id}`}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={clsx(
          "flex items-center gap-2.5 rounded-lg py-3 pr-12 text-sm transition-colors md:py-2 md:pr-9",
          drag ? "pl-11 md:pl-8" : "pl-2",
          active ? "bg-surface-3 font-medium" : "hover:bg-surface-2",
        )}
      >
        <ModelAvatar model={model} size={20} />
        <span className={clsx("truncate", chat.unseen && "font-semibold")}>{chat.title}</span>
        {chat.unseen && (
          <span className="shrink-0 rounded-full bg-accent-strong px-2 py-0.5 text-xs font-medium text-accent-fg">{t("nav.new")}</span>
        )}
      </Link>
      <button
        ref={triggerRef}
        type="button"
        aria-label={t("chat.options", { title: chat.title })}
        aria-haspopup="menu"
        aria-expanded={menuAt !== null}
        onClick={(e) => {
          if (menuAt) return setMenuAt(null);
          const r = e.currentTarget.getBoundingClientRect();
          setMenuAt({ top: r.bottom + 4, left: Math.max(8, r.right - 224) });
        }}
        className={clsx(
          "absolute right-0.5 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-surface-3 hover:text-text md:right-1 md:size-7",
          menuAt || active ? "opacity-100" : "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100",
        )}
      >
        <MoreHorizontal className="size-4" />
      </button>

      {menuAt &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: menuAt.top, left: menuAt.left }}
            className="fixed z-50 w-56 rounded-xl border border-border bg-surface p-1 shadow-lg"
          >
            <MenuItem
              icon={<Pencil className="size-4" />}
              onClick={() => {
                setMenuAt(null);
                setEditing(true);
              }}
            >
              {t("chat.rename")}
            </MenuItem>
            <MenuItem
              icon={chat.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
              onClick={() => {
                setMenuAt(null);
                track("chat_pin", { pinned: !chat.pinned });
                setPinned(chat.id, !chat.pinned);
              }}
            >
              {chat.pinned ? t("chat.unpin") : t("chat.pin")}
            </MenuItem>
            <MenuItem
              danger
              icon={<Trash2 className="size-4" />}
              onClick={() => {
                setMenuAt(null);
                setConfirmDelete(true);
              }}
            >
              {t("chat.delete")}
            </MenuItem>
          </div>,
          document.body,
        )}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={t("chat.deleteTitle")}
        body={t("chat.deleteBody", { title: chat.title })}
        confirmLabel={t("chat.deleteConfirm")}
        onConfirm={() => {
          deleteChat(chat.id);
          if (active) router.push("/");
        }}
      />
    </li>
  );
}
