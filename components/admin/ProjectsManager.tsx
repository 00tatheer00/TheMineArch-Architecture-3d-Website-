'use client';

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { browserClient } from '@/lib/supabase';
import { refreshSite, removeImage, slugify } from '@/lib/admin';
import { DISCIPLINES, type ProjectRow } from '@/lib/types';
import { Drawer, Empty, Field, GalleryField, ImageField, SortableList, Toggle, useToast } from './ui';

type Draft = Omit<ProjectRow, 'id' | 'position'> & { id?: string; slugTouched?: boolean };
const blank: Draft = {
  slug: '', title: '', place: '', year: String(new Date().getFullYear()), discipline: 'Interior', summary: '',
  cover_url: '', cover_alt: '', gallery: [], facts: [{ label: 'Area', value: '' }, { label: 'Scope', value: '' }],
  featured: false, published: true,
};
const urlsOf = (d: Draft) => [d.cover_url, ...d.gallery.map((g) => g.url)].filter(Boolean);

export default function ProjectsManager() {
  const [rows, setRows] = useState<ProjectRow[] | null>(null);
  const [edit, setEdit] = useState<{ draft: Draft; original: Draft } | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const toast = useToast();
  const sb = browserClient();

  const load = useCallback(async () => {
    const { data, error } = await sb.from('projects').select('*').order('position').order('created_at');
    if (error) toast(error.message, 'err');
    setRows((data as ProjectRow[]) ?? []);
  }, [sb, toast]);
  useEffect(() => void load(), [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return !rows || !q ? rows : rows.filter((r) => `${r.title} ${r.place} ${r.discipline}`.toLowerCase().includes(q));
  }, [rows, query]);

  const done = async (msg: string) => {
    await load();
    const ok = await refreshSite();
    toast(ok ? `${msg} — live on the site` : `${msg}. The site updates within 5 minutes.`);
  };

  async function save() {
    if (!edit) return;
    const d = edit.draft;
    if (!d.title.trim()) return toast('Add a title.', 'err');
    if (!d.cover_url) return toast('Add a cover photo.', 'err');
    const slug = slugify(d.slug || d.title);
    if (!slug) return toast('The URL name needs letters or numbers.', 'err');
    setSaving(true);
    const body = {
      slug, title: d.title.trim(), place: d.place.trim(), year: d.year.trim(), discipline: d.discipline,
      summary: d.summary.trim(), cover_url: d.cover_url, cover_alt: d.cover_alt.trim(),
      gallery: d.gallery.map((g) => ({ url: g.url, alt: g.alt.trim() })),
      facts: d.facts.filter((f) => f.label.trim() && f.value.trim()).map((f) => ({ label: f.label.trim(), value: f.value.trim() })),
      featured: d.featured, published: d.published,
    };
    const res = d.id
      ? await sb.from('projects').update(body).eq('id', d.id)
      : await sb.from('projects').insert({ ...body, position: rows?.length ?? 0 });
    setSaving(false);
    if (res.error) {
      return toast(res.error.code === '23505' ? `Another project already uses the URL “/work/${slug}”.` : res.error.message, 'err');
    }
    const keep = new Set(urlsOf(d));
    urlsOf(edit.original).filter((u) => !keep.has(u)).forEach(removeImage);
    setEdit(null);
    done(d.id ? 'Project saved' : 'Project added');
  }

  function cancel() {
    if (edit) {
      const keep = new Set(urlsOf(edit.original));
      urlsOf(edit.draft).filter((u) => !keep.has(u)).forEach(removeImage);
    }
    setEdit(null);
  }

  async function remove(r: ProjectRow) {
    if (!confirm(`Delete “${r.title}”? Its page and photos will be removed.`)) return;
    const { error } = await sb.from('projects').delete().eq('id', r.id);
    if (error) return toast(error.message, 'err');
    [r.cover_url, ...(r.gallery ?? []).map((g) => g.url)].forEach(removeImage);
    done('Project deleted');
  }

  async function reorder(next: ProjectRow[]) {
    setRows(next);
    const results = await Promise.all(next.map((r, i) => sb.from('projects').update({ position: i }).eq('id', r.id)));
    const err = results.find((r) => r.error)?.error;
    if (err) return toast(err.message, 'err');
    done('Order saved');
  }

  async function flip(r: ProjectRow, key: 'published' | 'featured') {
    const { error } = await sb.from('projects').update({ [key]: !r[key] }).eq('id', r.id);
    if (error) return toast(error.message, 'err');
    done(key === 'featured' ? (r.featured ? 'Removed from featured' : 'Added to featured') : r.published ? 'Project hidden' : 'Project published');
  }

  const set = (p: Partial<Draft>) => setEdit((e) => (e ? { ...e, draft: { ...e.draft, ...p } } : e));
  const d = edit?.draft;

  return (
    <section>
      <header className="adm-head">
        <div>
          <h1>Projects</h1>
          <p className="adm-muted">Featured projects show as the large stacking cards; every published project is in the list and gets its own page.</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={() => setEdit({ draft: { ...blank, facts: blank.facts.map((f) => ({ ...f })) }, original: { ...blank } })}>+ Add project</button>
      </header>

      {rows && rows.length > 6 && (
        <input className="adm-search" placeholder="Search projects…" value={query} onChange={(e) => setQuery(e.target.value)} />
      )}

      {shown === null ? (
        <div className="adm-center adm-center--inline"><span className="adm-spin" /></div>
      ) : shown.length === 0 ? (
        <Empty>{query ? 'No project matches.' : 'No projects yet. Add your first one.'}</Empty>
      ) : (
        <SortableList
          items={shown}
          onReorder={query ? () => toast('Clear the search to reorder.', 'err') : reorder}
          render={(r, i, tools) => (
            <>
              {tools}
              <span className="adm-thumbs"><img src={r.cover_url} alt="" /></span>
              <span className="adm-row__main">
                <b>{r.title}</b>
                <span className="adm-muted">{[r.discipline, r.place, r.year].filter(Boolean).join(' · ')} · {r.gallery?.length ?? 0} photos</span>
                <a className="adm-muted adm-url" href={`/work/${r.slug}`} target="_blank" rel="noreferrer">/work/{r.slug} ↗</a>
              </span>
              <span className="adm-row__badges">
                <button className={`adm-badge${r.featured ? ' is-gold' : ''}`} onClick={() => flip(r, 'featured')} title="Click to toggle">{r.featured ? '★ Featured' : '☆ Feature'}</button>
                <button className={`adm-badge${r.published ? ' is-on' : ''}`} onClick={() => flip(r, 'published')} title="Click to toggle">{r.published ? 'Published' : 'Hidden'}</button>
              </span>
              <span className="adm-row__actions">
                <button className="adm-btn" onClick={() => setEdit({ draft: { ...r, slugTouched: true, gallery: [...(r.gallery ?? [])], facts: (r.facts ?? []).map((f) => ({ ...f })) }, original: { ...r } })}>Edit</button>
                <button className="adm-icon adm-icon--danger" aria-label="Delete" onClick={() => remove(r)}>🗑</button>
              </span>
            </>
          )}
        />
      )}

      {d && edit && (
        <Drawer
          title={d.id ? `Edit — ${edit.original.title}` : 'New project'}
          onClose={cancel}
          footer={
            <>
              <button className="adm-btn" onClick={cancel}>Cancel</button>
              <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save project'}</button>
            </>
          }
        >
          <Field label="Title">
            <input value={d.title} maxLength={80} onChange={(e) => set({ title: e.target.value, ...(d.slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
          </Field>
          <Field label="Page URL" hint={<>theminearch.com/work/<b>{slugify(d.slug || d.title) || '…'}</b></>}>
            <input value={d.slug} onChange={(e) => set({ slug: e.target.value, slugTouched: true })} />
          </Field>
          <div className="adm-three">
            <Field label="Discipline">
              <select value={d.discipline} onChange={(e) => set({ discipline: e.target.value })}>
                {DISCIPLINES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Location"><input value={d.place} maxLength={60} placeholder="City, Country" onChange={(e) => set({ place: e.target.value })} /></Field>
            <Field label="Year"><input value={d.year} maxLength={12} onChange={(e) => set({ year: e.target.value })} /></Field>
          </div>
          <Field label="Summary" hint={`${d.summary.length}/200 · one or two lines — the site keeps text short.`}>
            <textarea rows={3} maxLength={200} value={d.summary} onChange={(e) => set({ summary: e.target.value })} />
          </Field>

          <ImageField label="Cover photo" required folder="projects" value={d.cover_url || null} onChange={(u) => set({ cover_url: u ?? '' })} hint="Used on the cards, the list preview and the top of the project page." />
          <Field label="Cover description (alt text)" hint="For screen readers and Google, e.g. “Living room with marble wall and city view”.">
            <input value={d.cover_alt} maxLength={140} onChange={(e) => set({ cover_alt: e.target.value })} />
          </Field>

          <GalleryField value={d.gallery} onChange={(g) => set({ gallery: g })} />

          <div className="adm-field">
            <span>Facts <i className="adm-muted">(up to 4, e.g. Area · 310 m²)</i></span>
            <div className="adm-facts">
              {d.facts.map((f, i) => (
                <div key={i} className="adm-facts__row">
                  <input placeholder="Label" value={f.label} onChange={(e) => set({ facts: d.facts.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
                  <input placeholder="Value" value={f.value} onChange={(e) => set({ facts: d.facts.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)) })} />
                  <button type="button" className="adm-icon adm-icon--danger" aria-label="Remove fact" onClick={() => set({ facts: d.facts.filter((_, k) => k !== i) })}>✕</button>
                </div>
              ))}
              {d.facts.length < 4 && (
                <button type="button" className="adm-chip" onClick={() => set({ facts: [...d.facts, { label: '', value: '' }] })}>+ Add fact</button>
              )}
            </div>
          </div>

          <div className="adm-two">
            <Toggle label="Featured" hint="Large stacking card on the home page." checked={d.featured} onChange={(v) => set({ featured: v })} />
            <Toggle label="Published" hint="Visible on the site." checked={d.published} onChange={(v) => set({ published: v })} />
          </div>
        </Drawer>
      )}
    </section>
  );
}
