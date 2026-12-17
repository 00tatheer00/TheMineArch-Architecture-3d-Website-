'use client';

/* eslint-disable @next/next/no-img-element -- admin previews show raw uploads; no optimisation needed */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { uploadImage } from '@/lib/admin';
import type { GalleryImage } from '@/lib/types';

/* ---------------------------------------------------------------- toasts */
type Toast = { id: number; text: string; kind: 'ok' | 'err' };
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((t) => [...t, { id, text, kind }]);
    setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="adm-toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`adm-toast is-${t.kind}`}>{t.text}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------------------------------------------------------------- drawer (edit panel) */
export function Drawer({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="adm-drawer" role="dialog" aria-modal="true" aria-label={title}>
      <button className="adm-drawer__scrim" aria-label="Close" onClick={onClose} />
      <div className="adm-drawer__panel">
        <header className="adm-drawer__head">
          <h2>{title}</h2>
          <button className="adm-icon" aria-label="Close" onClick={onClose}>✕</button>
        </header>
        <div className="adm-drawer__body">{children}</div>
        <footer className="adm-drawer__foot">{footer}</footer>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- inputs */
export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="adm-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="adm-toggle__ui" aria-hidden="true" />
      <span>
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}

/** Drop zone + preview for one photo. Uploads immediately; `onChange(url)` gets the public URL. */
export function ImageField({
  label, hint, value, onChange, folder, required, max,
}: {
  label: string; hint?: string; value: string | null; onChange: (url: string | null) => void;
  folder: 'hero' | 'projects' | 'site'; required?: boolean; max?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  async function take(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setBusy(true);
    try {
      onChange(await uploadImage(f, folder, max));
    } catch (e) {
      toast(`Upload failed: ${(e as Error).message}`, 'err');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
  return (
    <div className="adm-field">
      <span>{label}{required && <i className="adm-req"> *</i>}</span>
      <div
        className={`adm-drop${over ? ' is-over' : ''}${value ? ' has-img' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      >
        {value && <img src={value} alt="" />}
        {busy && <span className="adm-drop__busy"><span className="adm-spin" /> Uploading…</span>}
        {!value && !busy && (
          <span className="adm-drop__empty">
            <svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
            Drop a photo here or <u>browse</u>
          </span>
        )}
        <input ref={input} type="file" accept="image/*" onChange={(e) => take(e.target.files)} aria-label={label} />
        {value && !busy && (
          <span className="adm-drop__actions">
            <button type="button" className="adm-chip" onClick={() => input.current?.click()}>Replace</button>
            {!required && <button type="button" className="adm-chip" onClick={() => onChange(null)}>Remove</button>}
          </span>
        )}
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
}

/** Several photos: upload many at once, reorder by dragging, set alt text, remove. */
export function GalleryField({ value, onChange }: { value: GalleryImage[]; onChange: (v: GalleryImage[]) => void }) {
  const [busy, setBusy] = useState(0);
  const toast = useToast();
  const list = useRef(value);
  list.current = value;
  async function take(files: FileList | null) {
    const arr = Array.from(files ?? []).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    setBusy((b) => b + arr.length);
    await Promise.all(
      arr.map(async (f) => {
        try {
          const url = await uploadImage(f, 'projects', 2000);
          onChange([...list.current, { url, alt: '' }]);
        } catch (e) {
          toast(`Upload failed (${f.name}): ${(e as Error).message}`, 'err');
        } finally {
          setBusy((b) => b - 1);
        }
      }),
    );
  }
  const drag = useRef<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length || from === to) return;
    const next = [...value];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  return (
    <div className="adm-field">
      <span>Gallery <i className="adm-muted">({value.length})</i></span>
      <div className="adm-gallery">
        {value.map((g, i) => (
          <div
            key={g.url}
            className="adm-gallery__item"
            draggable
            onDragStart={() => (drag.current = i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => { if (drag.current !== null) move(drag.current, i); drag.current = null; }}
          >
            <img src={g.url} alt="" />
            <input
              placeholder="Alt text (what's in the photo)"
              value={g.alt}
              onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))}
            />
            <span className="adm-gallery__tools">
              <button type="button" className="adm-icon" aria-label="Move left" onClick={() => move(i, i - 1)}>←</button>
              <button type="button" className="adm-icon" aria-label="Move right" onClick={() => move(i, i + 1)}>→</button>
              <button type="button" className="adm-icon adm-icon--danger" aria-label="Remove photo" onClick={() => onChange(value.filter((_, k) => k !== i))}>✕</button>
            </span>
          </div>
        ))}
        <label className="adm-gallery__add">
          {busy ? <><span className="adm-spin" /> Uploading {busy}…</> : <>+ Add photos</>}
          <input type="file" accept="image/*" multiple onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
        </label>
      </div>
      <small>Drag to reorder. Every third photo shows full width on the project page.</small>
    </div>
  );
}

/* ---------------------------------------------------------------- sortable list */
export function SortableList<T extends { id: string }>({
  items, onReorder, render,
}: { items: T[]; onReorder: (next: T[]) => void; render: (item: T, i: number, tools: ReactNode) => ReactNode }) {
  const drag = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onReorder(next);
  };
  return (
    <ul className="adm-list">
      {items.map((it, i) => (
        <li
          key={it.id}
          className={`adm-row${over === i ? ' is-over' : ''}`}
          draggable
          onDragStart={() => (drag.current = i)}
          onDragOver={(e) => { e.preventDefault(); setOver(i); }}
          onDragLeave={() => setOver(null)}
          onDrop={() => { if (drag.current !== null) move(drag.current, i); drag.current = null; setOver(null); }}
        >
          {render(
            it,
            i,
            <span className="adm-row__order">
              <span className="adm-grip" aria-hidden="true">⋮⋮</span>
              <button className="adm-icon" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
              <button className="adm-icon" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>↓</button>
            </span>,
          )}
        </li>
      ))}
    </ul>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="adm-empty">{children}</div>;
}
