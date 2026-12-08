"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ACCEPTED_EXTENSIONS,
  GROUP_LABELS,
  GROUP_ORDER,
  cleanFileName,
  scanFile,
  stripFile,
  type FormatKey,
  type RemovedField,
} from "@/lib/strip";
import { buildZip } from "@/lib/zip";
import { formatBytes, pluralize } from "@/lib/format";

type Status = "queued" | "scanning" | "scanned" | "stripping" | "done" | "error";

interface Item {
  id: string;
  file: File;
  status: Status;
  format?: FormatKey;
  fields: RemovedField[];
  error?: string;
  note?: string;
  result?: { url: string; blob: Blob; name: string; size: number };
}

function patchItem(list: Item[], id: string, changes: Partial<Item>): Item[] {
  return list.map((item) => (item.id === id ? { ...item, ...changes } : item));
}

function statusPill(item: Item): { label: string; className: string } {
  const found = item.fields.length;
  switch (item.status) {
    case "queued":
      return { label: "queued", className: "is-busy" };
    case "scanning":
      return { label: "scanning…", className: "is-busy" };
    case "stripping":
      return { label: "removing…", className: "is-busy" };
    case "error":
      return { label: "unsupported", className: "is-error" };
    case "scanned":
      return found > 0
        ? { label: `${found} fields found`, className: "is-found" }
        : { label: "already clean", className: "is-clean" };
    case "done":
      return found > 0
        ? { label: `${found} fields removed`, className: "is-clean" }
        : { label: "already clean", className: "is-clean" };
    default:
      return { label: "", className: "" };
  }
}

function FieldGroups({ fields }: { fields: RemovedField[] }) {
  return (
    <>
      {GROUP_ORDER.map((group) => {
        const rows = fields.filter((field) => field.group === group);
        if (!rows.length) return null;
        const open = group === "gps" || group === "ai" || group === "c2pa";
        return (
          <details className="meta-group" key={group} open={open}>
            <summary>
              {GROUP_LABELS[group]}
              <span className="meta-count">{rows.length}</span>
            </summary>
            {rows.map((row, index) => (
              <div className="meta-row" key={`${row.label}-${index}`}>
                <span className="meta-label">{row.label}</span>
                <span className="meta-value mono">{row.value}</span>
              </div>
            ))}
          </details>
        );
      })}
    </>
  );
}

function triggerDownload(url: string, name: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function Tool() {
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<Item[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.result?.url) URL.revokeObjectURL(item.result.url);
      });
    };
  }, []);

  const scanOne = useCallback(async (item: Item) => {
    setItems((prev) => patchItem(prev, item.id, { status: "scanning" }));
    try {
      const { format, fields } = await scanFile(item.file);
      setItems((prev) => patchItem(prev, item.id, { status: "scanned", format, fields }));
    } catch (error) {
      setItems((prev) =>
        patchItem(prev, item.id, {
          status: "error",
          error: error instanceof Error ? error.message : "Could not read this file.",
        }),
      );
    }
  }, []);

  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (!files.length) return;
      const additions: Item[] = files.map((file, index) => ({
        id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        status: "queued",
        fields: [],
      }));
      setItems((prev) => [...prev, ...additions]);
      additions.forEach((item) => {
        void scanOne(item);
      });
    },
    [scanOne],
  );

  const stripOne = useCallback(async (id: string) => {
    const item = itemsRef.current.find((entry) => entry.id === id);
    if (!item) return;
    setItems((prev) => patchItem(prev, id, { status: "stripping", error: undefined }));
    await new Promise((resolve) => setTimeout(resolve, 16));
    try {
      const outcome = await stripFile(item.file);
      const blob = new Blob([outcome.bytes], {
        type: item.file.type || "application/octet-stream",
      });
      const url = URL.createObjectURL(blob);
      const previous = itemsRef.current.find((entry) => entry.id === id)?.result?.url;
      if (previous) URL.revokeObjectURL(previous);
      setItems((prev) =>
        patchItem(prev, id, {
          status: "done",
          fields: outcome.removed,
          note: outcome.note,
          result: { url, blob, name: cleanFileName(item.file.name), size: blob.size },
        }),
      );
    } catch (error) {
      setItems((prev) =>
        patchItem(prev, id, {
          status: "error",
          error: error instanceof Error ? error.message : "Could not clean this file.",
        }),
      );
    }
  }, []);

  const stripAll = useCallback(async () => {
    const targets = itemsRef.current.filter(
      (item) => item.status === "scanned" || item.status === "error",
    );
    if (!targets.length) return;
    setCleaning(true);
    for (const target of targets) {
      await stripOne(target.id);
    }
    setCleaning(false);
  }, [stripOne]);

  const downloadAll = useCallback(async () => {
    const done = itemsRef.current.filter((item) => item.status === "done" && item.result);
    if (!done.length) return;
    if (done.length === 1) {
      triggerDownload(done[0].result!.url, done[0].result!.name);
      return;
    }
    const entries = await Promise.all(
      done.map(async (item) => ({
        name: item.result!.name,
        data: new Uint8Array(await item.result!.blob.arrayBuffer()),
      })),
    );
    const zip = buildZip(entries);
    const url = URL.createObjectURL(zip);
    triggerDownload(url, "metadatawiper-clean.zip");
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.result?.url) URL.revokeObjectURL(target.result.url);
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems((prev) => {
      prev.forEach((item) => {
        if (item.result?.url) URL.revokeObjectURL(item.result.url);
      });
      return [];
    });
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const files = event.clipboardData?.files;
      if (files && files.length) {
        event.preventDefault();
        addFiles(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addFiles]);

  const canClean = items.some((item) => item.status === "scanned" || item.status === "error");
  const doneCount = items.filter((item) => item.status === "done").length;
  const totalFound = items.reduce((sum, item) => sum + item.fields.length, 0);

  return (
    <div className="tool" id="tool">
      <div
        className={`drop${dragging ? " is-drag" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="Choose files or drop them here"
      >
        <span className="drop-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4" />
            <path d="m7 9 5-5 5 5" />
            <path d="M20 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2" />
          </svg>
        </span>
        <span className="drop-title">Drop files here, click to browse, or paste</span>
        <span className="drop-sub">
          JPG · PNG · WebP · MP4 · MOV · PDF — processed on your device, never uploaded
        </span>
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS.join(",")}
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      <div className="tool-bar">
        <span>
          {items.length === 0
            ? "Scan first, clean second — you see every field before it goes."
            : `${items.length} ${pluralize(items.length, "file")} · ${totalFound} ${pluralize(totalFound, "field")} found`}
        </span>
        <span className="spacer" />
        <button className="btn btn-accent" onClick={stripAll} disabled={!canClean || cleaning}>
          {cleaning ? "Cleaning…" : "Remove metadata"}
        </button>
        <button className="btn" onClick={downloadAll} disabled={doneCount === 0}>
          {doneCount > 1 ? "Download all (.zip)" : "Download"}
        </button>
        {items.length > 0 && (
          <button className="btn btn-ghost" onClick={clearAll}>
            Clear
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="files">
          {items.map((item) => {
            const pill = statusPill(item);
            return (
              <div className="file-card" key={item.id}>
                <div className="file-head">
                  <span className="file-name" title={item.file.name}>
                    {item.file.name}
                  </span>
                  <span className={`pill ${pill.className}`}>{pill.label}</span>
                  <span className="file-meta">{formatBytes(item.file.size)}</span>
                  <div className="file-actions">
                    {item.status === "scanned" && (
                      <button className="btn btn-sm btn-accent" onClick={() => void stripOne(item.id)}>
                        Remove
                      </button>
                    )}
                    {item.status === "done" && item.result && (
                      <a
                        className="btn btn-sm btn-accent"
                        href={item.result.url}
                        download={item.result.name}
                      >
                        Download
                      </a>
                    )}
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.file.name} from the list`}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {item.status === "error" && (
                  <div className="error-line">{item.error ?? "This file could not be processed."}</div>
                )}

                {item.fields.length > 0 &&
                  (item.status === "scanned" || item.status === "done" || item.status === "stripping") && (
                    <div className="report">
                      <FieldGroups fields={item.fields} />
                    </div>
                  )}

                {item.status === "scanned" && item.fields.length === 0 && (
                  <div className="empty-clean">
                    <span aria-hidden="true">✓</span> No metadata found — this file is already clean.
                  </div>
                )}

                {item.status === "done" && item.fields.length === 0 && (
                  <div className="empty-clean">
                    <span aria-hidden="true">✓</span> Nothing to remove — the file was already clean.
                  </div>
                )}

                {item.status === "done" && item.note && <p className="note-line">{item.note}</p>}

                {item.status === "done" && item.result && (
                  <p className="note-line">
                    {formatBytes(item.file.size)} → {formatBytes(item.result.size)} · saved as{" "}
                    <span className="mono">{item.result.name}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="note-line">
        No upload, no account, no queue on a server. Verify it: open DevTools → Network, then drop a
        file — no request leaves this page.
      </p>
    </div>
  );
}
