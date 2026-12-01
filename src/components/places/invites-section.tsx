import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Initial } from "@/components/people";
import { InviteSlide } from "@/components/places/invite-answer";
import { PlaceBadge } from "@/components/places/place-badge";
import type { InviteView } from "@/lib/invites";
import { LIST_KINDS } from "@/lib/list-kinds";
import { cn } from "@/lib/utils";

/**
 * Pending invites on the home screen, in every place, so a missed email
 * doesn't matter: one row each, with "Join" and decline right there. Several
 * invites slide sideways, a card at a time, with the next one peeking in.
 */
export async function InvitesSection({ invites }: { invites: InviteView[] }) {
  if (invites.length === 0) return null;
  const t = await getTranslations("Invite");
  const several = invites.length > 1;
  return (
    <section aria-labelledby="invites-heading" className="mt-4">
      <h2 id="invites-heading" className="px-1 pb-2 text-[13px] font-semibold text-muted-foreground">
        {t("waiting", { count: invites.length })}
      </h2>
      <ul
        className={cn(
          several &&
            "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto px-5 lg:-mx-8 lg:scroll-px-8 lg:px-8",
        )}
      >
        {invites.map((invite) => {
          const from = invite.invitedByName ?? t("someone");
          const single = invite.lists?.length === 1 ? invite.lists[0] : null;
          const kind = single ? LIST_KINDS[single.type] : null;
          const KindIcon = kind?.icon;
          const what =
            invite.lists === null ? invite.placeName : invite.lists.map((list) => list.name).join(", ");
          return (
            <li
              key={invite.id}
              className={cn(several && "w-[86%] max-w-sm shrink-0 snap-start")}
            >
              <InviteSlide inviteId={invite.id}>
                <Link href={`/invites/${invite.id}`} className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="relative shrink-0">
                    {kind && KindIcon ? (
                      <span className={cn("flex size-10 items-center justify-center rounded-full", kind.tone)}>
                        <KindIcon className="size-4.5" aria-hidden />
                      </span>
                    ) : (
                      <PlaceBadge icon="home" className="size-10 [&_svg]:size-4.5" />
                    )}
                    <Initial
                      name={from}
                      className="absolute -bottom-1 -end-1.5 size-5.5 border-2 border-card text-[10px]"
                    />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[12px] text-muted-foreground">
                      {t("inviteFrom", { name: from })}
                    </span>
                    <span className="truncate text-[15px] font-bold">{what}</span>
                  </span>
                </Link>
              </InviteSlide>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
