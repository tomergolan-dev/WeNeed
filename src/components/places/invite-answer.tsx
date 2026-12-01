"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Check, X } from "lucide-react";
import { respondToInvite } from "@/app/sharing-actions";
import { Button } from "@/components/ui/button";

/** Accept (joins and opens the list) or decline (back home). */
export function InviteAnswer({ inviteId }: { inviteId: string }) {
  const t = useTranslations("Invite");
  const tErrors = useTranslations("Errors");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function answer(accept: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await respondToInvite(inviteId, accept);
      if (!result.ok) setError(tErrors(result.error));
      else if (!accept) router.push("/");
    });
  }

  return (
    <div className="mt-5.5 flex flex-col gap-2.5">
      <Button type="button" size="xl" disabled={pending} onClick={() => answer(true)} className="w-full">
        <Check className="size-5" aria-hidden />
        {t("accept")}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="xl"
        disabled={pending}
        onClick={() => answer(false)}
        className="w-full"
      >
        {t("decline")}
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

/**
 * One invite on the home screen: its text (a link to the invite screen) and,
 * beside it, "Join" and a decline button. Accepting opens the list; declining
 * refreshes the home screen.
 */
export function InviteSlide({ inviteId, children }: { inviteId: string; children: React.ReactNode }) {
  const t = useTranslations("Invite");
  const tErrors = useTranslations("Errors");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function answer(accept: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await respondToInvite(inviteId, accept);
      if (!result.ok) setError(tErrors(result.error));
    });
  }

  return (
    <div className="flex h-full flex-col justify-center rounded-2xl border border-primary/25 bg-card py-2.5 ps-3 pe-2.5">
      <div className="flex items-center gap-2.5">
        {children}
        <Button
          type="button"
          size="sm"
          disabled={pending}
          onClick={() => answer(true)}
          className="h-9 shrink-0 rounded-full px-3.5 text-[13px] font-semibold"
        >
          {t("join")}
        </Button>
        <button
          type="button"
          disabled={pending}
          onClick={() => answer(false)}
          aria-label={t("decline")}
          title={t("decline")}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors active:bg-muted disabled:opacity-50"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {error && <p className="mt-1.5 text-[13px] text-destructive">{error}</p>}
    </div>
  );
}
