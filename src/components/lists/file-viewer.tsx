"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import { Download, FileText, LoaderCircle, X } from "lucide-react";
import { isImageType } from "@/lib/attachment-rules";
import type { AttachmentView } from "@/lib/attachments";

type Kind = "image" | "pdf" | "text" | "other";

export function viewerKind(contentType: string | null): Kind {
  if (isImageType(contentType)) return "image";
  if (contentType === "application/pdf") return "pdf";
  if (contentType === "text/plain") return "text";
  return "other";
}

/**
 * A photo or document shown over the screen, with a close button. Used instead
 * of opening the file in a new tab, which leaves an installed app with no way
 * back. PDFs are drawn with pdf.js, since phones don't show a PDF inside a
 * page; Word and Excel files get a download button. Rendered inside the sheet
 * or popup it opens from, so Base UI nests the two.
 */
export function FileViewer({
  file,
  url,
  onClose,
}: {
  file: AttachmentView;
  url: string;
  onClose: () => void;
}) {
  const t = useTranslations("Places");
  const kind = viewerKind(file.contentType);
  const [failed, setFailed] = useState(false);
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        {/* Forced on: Base UI leaves the backdrop out of nested dialogs. */}
        <Dialog.Backdrop
          forceRender
          className="fixed inset-0 z-50 bg-black/90 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        />
        <Dialog.Popup className="fixed inset-0 z-50 flex flex-col pt-[env(safe-area-inset-top)] pb-[max(1rem,env(safe-area-inset-bottom))] outline-none transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
          <div className="flex items-center gap-3 px-4 py-2">
            <Dialog.Title className="min-w-0 flex-1 truncate text-[15px] font-semibold text-white">
              {file.name}
            </Dialog.Title>
            <Dialog.Close
              aria-label={t("close")}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors active:bg-white/25"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          {/* A tap around the content closes it, like the close button. */}
          <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            className="flex min-h-0 flex-1 flex-col items-center justify-center px-3"
          >
            {failed || kind === "other" ? (
              <DownloadCard file={file} url={url} />
            ) : kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element -- private file behind our own route
              <img
                src={url}
                alt={file.name}
                onError={() => setFailed(true)}
                className="max-h-full max-w-full rounded-lg object-contain"
              />
            ) : kind === "pdf" ? (
              <PdfPages url={url} onError={() => setFailed(true)} />
            ) : (
              <TextFile url={url} onError={() => setFailed(true)} />
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Spinner() {
  const t = useTranslations("Attachments");
  return (
    <LoaderCircle
      className="size-7 animate-spin text-white/80"
      aria-label={t("loading")}
    />
  );
}

/** Every page of a PDF, one under the other, as wide as the screen. */
function PdfPages({ url, onError }: { url: string; onError: () => void }) {
  const pages = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const fail = useRef(onError);

  useEffect(() => {
    const box = pages.current!;
    let cancelled = false;
    let destroy: (() => void) | undefined;
    (async () => {
      try {
        // The legacy build also runs on older iPhones.
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
        if (cancelled) return;
        const task = pdfjs.getDocument({ url });
        destroy = () => void task.destroy();
        const doc = await task.promise;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        for (let n = 1; n <= Math.min(doc.numPages, 50); n++) {
          const page = await doc.getPage(n);
          if (cancelled) return;
          const width = page.getViewport({ scale: 1 }).width;
          const viewport = page.getViewport({
            scale: (box.clientWidth / width) * ratio,
          });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.className = "block h-auto w-full rounded-md bg-white";
          await page.render({ canvas, viewport }).promise;
          if (cancelled) return;
          box.appendChild(canvas);
          setReady(true);
        }
      } catch {
        if (!cancelled) fail.current();
      }
    })();
    return () => {
      cancelled = true;
      destroy?.();
      box.replaceChildren();
    };
  }, [url]);

  return (
    <div className="relative min-h-0 w-full max-w-2xl flex-1 overflow-y-auto overscroll-contain">
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </div>
      )}
      {/* Filled by the effect above; React keeps no children here. */}
      <div ref={pages} className="flex flex-col gap-3 pb-2" />
    </div>
  );
}

function TextFile({ url, onError }: { url: string; onError: () => void }) {
  const [text, setText] = useState<string | null>(null);
  const fail = useRef(onError);
  useEffect(() => {
    let live = true;
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.text();
      })
      .then((value) => live && setText(value))
      .catch(() => live && fail.current());
    return () => {
      live = false;
    };
  }, [url]);
  if (text === null) return <Spinner />;
  return (
    <pre
      dir="auto"
      className="max-h-full w-full max-w-2xl overflow-y-auto rounded-lg bg-card p-4 font-sans text-[15px] leading-relaxed break-words whitespace-pre-wrap text-foreground"
    >
      {text}
    </pre>
  );
}

/** For files a browser can't show (Word, Excel, HEIC photos): a download button. */
function DownloadCard({ file, url }: { file: AttachmentView; url: string }) {
  const t = useTranslations("Attachments");
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3 rounded-[24px] bg-card p-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-chip text-chip-ink">
        <FileText className="size-7" aria-hidden />
      </span>
      <p className="w-full truncate text-[15px] font-semibold">{file.name}</p>
      <p className="text-sm text-muted-foreground">{t("noPreview")}</p>
      <a
        href={url}
        download={file.name}
        className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-semibold text-primary-foreground"
      >
        <Download className="size-4" aria-hidden />
        {t("download")}
      </a>
    </div>
  );
}
