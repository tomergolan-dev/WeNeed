"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { listInviteSuggestions, type InviteSuggestions } from "@/app/sharing-actions";
import { Initial } from "@/components/people";
import { cn } from "@/lib/utils";

type Person = Extract<InviteSuggestions, { ok: true }>["people"][number];

/**
 * Under an invite's email field: the people the user already shares something
 * with, as chips. A tap puts their address in the field. Typing narrows them
 * by name or address. People already on the list or in the place are left out.
 */
export function FriendSuggestions({
  query,
  excludeIds = [],
  excludeEmails = [],
  onPick,
  className,
}: {
  query: string;
  excludeIds?: string[];
  excludeEmails?: string[];
  onPick: (email: string) => void;
  className?: string;
}) {
  const t = useTranslations("Friends");
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => {
    let live = true;
    listInviteSuggestions()
      .then((result) => live && result.ok && setPeople(result.people))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const left = new Set(excludeEmails.map((email) => email.toLowerCase()));
  const shown = people.filter(
    (person) =>
      !excludeIds.includes(person.id) &&
      !left.has(person.email.toLowerCase()) &&
      person.email.toLowerCase() !== q &&
      (q === "" || person.name.toLowerCase().includes(q) || person.email.toLowerCase().includes(q)),
  );
  if (shown.length === 0) return null;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <p className="px-1 text-[12px] font-semibold text-muted-foreground">{t("suggest")}</p>
      <ul className="flex flex-wrap gap-1.5">
        {shown.slice(0, 8).map((person) => (
          <li key={person.id}>
            <button
              type="button"
              onClick={() => onPick(person.email)}
              title={person.email}
              aria-label={t("pick", { name: person.name, email: person.email })}
              className="flex h-8 max-w-[14rem] items-center gap-1.5 rounded-full border border-border/60 bg-card ps-1 pe-3 text-[13px] font-medium transition-colors active:bg-muted"
            >
              <Initial name={person.name} className="size-6 text-[11px]" />
              <span className="truncate">{person.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
