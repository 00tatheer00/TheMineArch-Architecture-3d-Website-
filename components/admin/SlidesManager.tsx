'use client';

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from 'react';
import { browserClient } from '@/lib/supabase';
import { refreshSite, removeImage } from '@/lib/admin';
import type { SlideRow } from '@/lib/types';
import { Drawer, Empty, Field, ImageField, SortableList, Toggle, useToast } from './ui';

type Draft = Omit<SlideRow, 'id' | 'position'> & { id?: string };
const blank: Draft = { title: '', caption: '', day_url: '', night_url: null, published: true };

/** Photos uploaded while editing that did not end up saved are deleted again (no orphans in storage). */
const urlsOf = (d: Draft) => [d.day_url, d.night_url].filter(Boolean) as string[];

export default function SlidesManager() {
  const [rows, setRows] = useState<SlideRow[] | null>(null);
  const [edit, setEdit] = useState<{ draft: Draft; original: Draft } | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const sb = browserClient();

  const load = useCallback(async () => {
    const { data, error } = await sb.from('hero_slides').select('*').order('position').order('created_at');
    if (error) toast(error.message, 'err');
    setRows((data as SlideRow[]) ?? []);
  }, [sb, toast]);
  useEffect(() => void load(), [load]);

  const done = async (msg: string) => {
    await load();
    const ok = await refreshSite();
    toast(ok ? `${msg} — live on the site` : `${msg}. The site updates within 5 minutes.`);
  };

  async function save() {
    if (!edit) return;
    const d = edit.draft;
    if (!d.day_url) return toast('Add a day photo first.', 'err');
    setSaving(true);
    const body = { title: d.title.trim(), caption: d.caption.trim(), day_url: d.day_url, night_url: d.night_url || null, published: d.published };
    const res = d.id
      ? await sb.from('hero_slides').update(body).eq('id', d.id)
      : await sb.from('hero_slides').insert({ ...body, position: (rows?.length ?? 0) });
    setSaving(false);
    if (res.error) return toast(res.error.message, 'err');
    // Photos that were replaced are no longer needed.
    const keep = new Set(urlsOf(d));
    urlsOf(edit.original).filter((u) => !keep.has(u)).forEach(removeImage);
    setEdit(null);
    done(d.id ? 'Slide saved' : 'Slide added');
  }

  function cancel() {
    if (edit) {
      const keep = new Set(urlsOf(edit.original));
      urlsOf(edit.draft).filter((u) => !keep.has(u)).forEach(removeImage);
    }
    setEdit(null);
  }

  async function remove(r: SlideRow) {
    if (!confirm(`Delete the slide “${r.title || 'Untitled'}”?`)) return;
    const { error } = await sb.from('hero_slides').delete().eq('id', r.id);
    if (error) return toast(error.message, 'err');
    removeImage(r.day_url);
    removeImage(r.night_url);
    done('Slide deleted');
  }

  async function reorder(next: SlideRow[]) {
    setRows(next);
    const results = await Promise.all(next.map((r, i) => sb.from('hero_slides').update({ position: i }).eq('id', r.id)));
    const err = results.find((r) => r.error)?.error;
    if (err) return toast(err.message, 'err');
    done('Order saved');
  }

  async function togglePublished(r: SlideRow) {
    const { error } = await sb.from('hero_slides').update({ published: !r.published }).eq('id', r.id);
    if (error) return toast(error.message, 'err');
    done(r.published ? 'Slide hidden' : 'Slide published');
  }

  const set = (p: Partial<Draft>) => setEdit((e) => (e ? { ...e, draft: { ...e.draft, ...p } } : e));

  return (
    <section>
      <header className="adm-head">
        <div>
          <h1>Hero slides</h1>
          <p className="adm-muted">The carousel at the top of the home page. Drag to change the order. Add a night photo of the same view for the day → night effect.</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={() => setEdit({ draft: { ...blank }, original: { ...blank } })}>+ Add slide</button>
      </header>

      {rows === null ? (
        <div className="adm-center adm-center--inline"><span className="adm-spin" /></div>
      ) : rows.length === 0 ? (
        <Empty>No slides yet. The site shows its built-in courtyard photo until you add one.</Empty>
      ) : (
        <SortableList
          items={rows}
          onReorder={reorder}
          render={(r, i, tools) => (
            <>
              {tools}
              <span className="adm-thumbs">
                <img src={r.day_url} alt="" />
                {r.night_url ? <img src={r.night_url} alt="" /> : <span className="adm-thumbs__none">No night</span>}
              </span>
              <span className="adm-row__main">
                <b>{String(i + 1).padStart(2, '0')} · {r.title || 'Untitled'}</b>
                <span className="adm-muted">{r.caption || '—'}</span>
              </span>
              <span className="adm-row__badges">
                <button className={`adm-badge${r.published ? ' is-on' : ''}`} onClick={() => togglePublished(r)} title="Click to toggle">
                  {r.published ? 'Published' : 'Hidden'}
                </button>
              </span>
              <span className="adm-row__actions">
                <button className="adm-btn" onClick={() => setEdit({ draft: { ...r }, original: { ...r } })}>Edit</button>
                <button className="adm-icon adm-icon--danger" aria-label="Delete" onClick={() => remove(r)}>🗑</button>
              </span>
            </>
          )}
        />
      )}

      {edit && (
        <Drawer
          title={edit.draft.id ? 'Edit slide' : 'New slide'}
          onClose={cancel}
          footer={
            <>
              <button className="adm-btn" onClick={cancel}>Cancel</button>
              <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save slide'}</button>
            </>
          }
        >
          <div className="adm-two">
            <Field label="Title" hint="Shown beside the slide counter, e.g. “The Courtyard”.">
              <input value={edit.draft.title} onChange={(e) => set({ title: e.target.value })} maxLength={60} />
            </Field>
            <Field label="Caption" hint="Short: a place or a note.">
              <input value={edit.draft.caption} onChange={(e) => set({ caption: e.target.value })} maxLength={60} />
            </Field>
          </div>
          <ImageField label="Day photo" required folder="hero" value={edit.draft.day_url || null} onChange={(u) => set({ day_url: u ?? '' })} hint="Landscape, at least 2000 px wide. Resized automatically." />
          <ImageField label="Night photo" folder="hero" value={edit.draft.night_url} onChange={(u) => set({ night_url: u })} hint="Same camera angle, lights on. Optional — without it, night mode darkens the day photo." />
          <Toggle label="Published" hint="Hidden slides stay here but do not show on the site." checked={edit.draft.published} onChange={(v) => set({ published: v })} />
        </Drawer>
      )}
    </section>
  );
}
