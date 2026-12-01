import { getTranslations } from "next-intl/server";
import { ChevronLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Initial } from "@/components/people";
import { InviteQuickAnswer } from "@/components/places/invite-answer";
import { PlaceBadge } from "@/components/places/place-badge";
import type { InviteView } from "@/lib/invites";
import { LIST_KINDS } from "@/lib/list-kinds";
import { cn } from "@/lib/utils";

/**
 * Pending invites on the home screen, in every place: who invited, to what,
 * and "Join" / "Decline" right here, so a missed email doesn't matter. The
 * text opens the full invite screen.
 */
export async function InvitesSection({ invites }: { invites: InviteView[] }) {
  if (invites.length === 0) return null;
  const t = await getTranslations("Invite");
  return (
    <section aria-labelledby="invites-heading" className="mt-4">
      <h2 id="invites-heading" className="px-1 pb-2.5 text-[13px] font-semibold text-muted-foreground">
        {t("waiting", { count: invites.length })}
      </h2>
      <ul className="grid gap-2.5 lg:grid-cols-2">
        {invites.map((invite) => {
          const from = invite.invitedByName ?? t("someone");
          const single = invite.lists?.length === 1 ? invite.lists[0] : null;
          const kind = single ? LIST_KINDS[single.type] : null;
          const KindIcon = kind?.icon;
          const what =
            invite.lists === null
              ? invite.placeName
              : invite.lists.map((list) => list.name).join(", ");
          const where = invite.ownerName ? t("personalOf", { name: invite.ownerName }) : invite.placeName;
          return (
            <li key={invite.id} className="rounded-2xl border border-primary/25 bg-card p-3.5">
              <Link href={`/invites/${invite.id}`} className="flex items-center gap-3">
                <span className="relative shrink-0">
                  {kind && KindIcon ? (
                    <span className={cn("flex size-11 items-center justify-center rounded-full", kind.tone)}>
                      <KindIcon className="size-5" aria-hidden />
                    </span>
                  ) : (
                    <PlaceBadge icon="home" className="size-11 [&_svg]:size-5" />
                  )}
                  <Initial name={from} className="absolute -bottom-1 -end-1.5 size-6 border-2 border-card text-[10px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[13px] text-muted-foreground">
                    {invite.lists === null
                      ? t("toPlace", { name: from })
                      : single
                        ? t("toList", { name: from })
                        : t("toLists", { name: from, count: invite.lists.length })}
                  </span>
                  <span className="truncate text-[15px] font-bold">{what}</span>
                  {invite.lists !== null && (
                    <span className="truncate text-[12px] text-muted-foreground">{where}</span>
                  )}
                </span>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:-scale-x-100" aria-hidden />
              </Link>
              <InviteQuickAnswer inviteId={invite.id} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
