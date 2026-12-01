"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";

/**
 * A photo shown over the screen, with a close button. Used instead of opening
 * the file in a new tab, which leaves an installed app with no way back.
 * Rendered inside the sheet or popup it opens from, so Base UI nests the two.
 */
export function ImageViewer({
  src,
  name,
  onClose,
}: {
  src: string;
  name: string;
  onClose: () => void;
}) {
  const t = useTranslations("Places");
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop forceRender className="fixed inset-0 z-50 bg-black/90 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed inset-0 z-50 flex flex-col pt-[env(safe-area-inset-top)] pb-[max(1rem,env(safe-area-inset-bottom))] outline-none transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
          <div className="flex items-center gap-3 px-4 py-2">
            <Dialog.Title className="min-w-0 flex-1 truncate text-[15px] font-semibold text-white">
              {name}
            </Dialog.Title>
            <Dialog.Close
              aria-label={t("close")}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors active:bg-white/25"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          {/* A tap around the photo closes it, like the close button. The
              backdrop is forced on: Base UI leaves it out of nested dialogs. */}
          <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            className="flex min-h-0 flex-1 items-center justify-center px-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- private file behind our own route */}
            <img
              src={src}
              alt={name}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
