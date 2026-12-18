'use client';

import { useEffect, useState } from 'react';
import { browserClient } from '@/lib/supabase';
import { refreshSite, removeImage } from '@/lib/admin';
import { defaultSettings } from '@/lib/content';
import { normalizeSocials, type ServiceKey, type SiteSettings } from '@/lib/types';
import { services } from '@/lib/content';
import { Field, ImageField, useToast } from './ui';

const ZONES = ['Asia/Karachi', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Riyadh', 'Europe/London', 'America/New_York', 'Australia/Melbourne', 'Australia/Sydney'];

const imagesOf = (x: SiteSettings) => [x.founderImage, ...Object.values(x.serviceImages)].filter(Boolean);

const validTz = (tz: string) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

/** Contact details, social links, founder and studio statement — one record, saved together. */
export default function SettingsManager() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [savedImages, setSavedImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const toast = useToast();
  const sb = browserClient();

  useEffect(() => {
    sb.from('settings').select('data').eq('id', 1).maybeSingle().then(({ data, error }) => {
      if (error) toast(error.message.includes('settings') ? 'Run supabase/settings.sql in Supabase first.' : error.message, 'err');
      const saved = (data?.data ?? {}) as Partial<SiteSettings>;
      const merged = { ...defaultSettings, ...saved };
      // every known network gets a row, in a fixed order
      merged.socials = normalizeSocials(saved.socials);
      merged.serviceImages = { ...defaultSettings.serviceImages, ...(saved.serviceImages ?? {}) };
      merged.serviceText = Object.fromEntries(
        Object.entries(defaultSettings.serviceText).map(([k, d]) => [k, { ...d, ...(saved.serviceText?.[k as ServiceKey] ?? {}) }]),
      ) as SiteSettings['serviceText'];
      setS(merged);
      setSavedImages(imagesOf(merged));
    });
  }, [sb, toast]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  if (!s) return <div className="adm-center adm-center--inline"><span className="adm-spin" /></div>;
  const set = (p: Partial<SiteSettings>) => {
    setS({ ...s, ...p });
    setDirty(true);
  };

  async function save() {
    if (!s) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) return toast('Enter a valid email address.', 'err');
    if (!validTz(s.timezone.trim())) return toast(`“${s.timezone}” is not a time zone. Pick one from the list.`, 'err');
    if (!/^\d{4}$/.test(s.founded.trim())) return toast('Founded must be a year, e.g. 2017.', 'err');
    if (!s.heroTitle.trim()) return toast('The hero headline cannot be empty.', 'err');
    const bad = s.socials.find((x) => x.href.trim() && !/^https?:\/\//i.test(x.href.trim()));
    if (bad) return toast(`${bad.label} link must start with https://`, 'err');
    setSaving(true);
    const data: SiteSettings = {
      ...s,
      email: s.email.trim(), phone: s.phone.trim(), whatsapp: s.whatsapp.replace(/\D/g, ''), address: s.address.trim(),
      city: s.city.trim(), timezone: s.timezone.trim(), founded: s.founded.trim(), heroText: s.heroText.trim(), heroButton: s.heroButton.trim(), founder: s.founder.trim(), founderRole: s.founderRole.trim(),
      founderQuote: s.founderQuote.trim().replace(/^[“"]|[”"]$/g, ''), statement: s.statement.trim(),
      socials: s.socials.map((x) => ({ label: x.label, href: x.href.trim(), show: Boolean(x.show) })),
      serviceText: Object.fromEntries(
        Object.entries(s.serviceText).map(([k, v]) => [k, { title: v.title.trim(), text: v.text.trim() }]),
      ) as SiteSettings['serviceText'],
    };
    const empty = Object.values(data.serviceText).find((v) => !v.title || !v.text);
    if (empty) {
      setSaving(false);
      return toast('Every service card needs a title and a line of text.', 'err');
    }
    const { error } = await sb.from('settings').upsert({ id: 1, data });
    setSaving(false);
    if (error) return toast(error.message, 'err');
    // photos that were replaced are no longer needed
    const now = new Set(imagesOf(data));
    savedImages.filter((u) => !now.has(u)).forEach(removeImage);
    setSavedImages([...now]);
    setDirty(false);
    const ok = await refreshSite();
    toast(ok ? 'Studio details saved — live on the site' : 'Saved. The site updates within 5 minutes.');
  }

  return (
    <section className="adm-settings">
      <header className="adm-head">
        <div>
          <h1>Studio details</h1>
          <p className="adm-muted">Home page text, contact details, social links (shown as icons on the hero, menu and footer), the founder’s note and the service cards.</p>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving || !dirty}>{saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}</button>
      </header>

      <div className="adm-card">
        <h2>Home page text</h2>
        <p className="adm-muted adm-card__note">Press Enter for a new line. Wrap a word in *stars* for the elegant italic style, e.g. by *light*.</p>
        <div className="adm-two">
          <Field label="Hero headline" hint="Keep it to 2–3 short lines.">
            <textarea rows={3} maxLength={90} value={s.heroTitle} onChange={(e) => set({ heroTitle: e.target.value })} />
          </Field>
          <Field label="Hero line" hint="The small line under the headline.">
            <textarea rows={3} maxLength={120} value={s.heroText} onChange={(e) => set({ heroText: e.target.value })} />
          </Field>
          <Field label="Hero button">
            <input maxLength={28} value={s.heroButton} onChange={(e) => set({ heroButton: e.target.value })} />
          </Field>
          <Field label="Founded (year)" hint="Shown in the footer and the founder’s note.">
            <input inputMode="numeric" maxLength={4} value={s.founded} onChange={(e) => set({ founded: e.target.value })} />
          </Field>
          <Field label="Services heading"><textarea rows={2} maxLength={60} value={s.servicesTitle} onChange={(e) => set({ servicesTitle: e.target.value })} /></Field>
          <Field label="Projects heading"><textarea rows={2} maxLength={60} value={s.workTitle} onChange={(e) => set({ workTitle: e.target.value })} /></Field>
          <Field label="Contact heading"><textarea rows={2} maxLength={60} value={s.contactTitle} onChange={(e) => set({ contactTitle: e.target.value })} /></Field>
        </div>
      </div>

      <div className="adm-card">
        <h2>Contact</h2>
        <div className="adm-two">
          <Field label="Email" hint="Shown in the contact section, footer and menu.">
            <input type="email" value={s.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
          <Field label="Phone" hint="As it should appear, e.g. +92 300 1234567.">
            <input value={s.phone} onChange={(e) => set({ phone: e.target.value })} />
          </Field>
          <Field label="WhatsApp number" hint="Country code + number, digits only (e.g. 923001234567). Leave empty to hide.">
            <input inputMode="tel" value={s.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
          </Field>
          <Field label="Studio address">
            <input value={s.address} onChange={(e) => set({ address: e.target.value })} />
          </Field>
          <Field label="City" hint="Shown at the top of the home page and on the footer clock.">
            <input value={s.city} onChange={(e) => set({ city: e.target.value })} />
          </Field>
          <Field label="Time zone (footer clock)" hint="Pick from the list or type one, e.g. Asia/Karachi.">
            <input list="adm-zones" value={s.timezone} onChange={(e) => set({ timezone: e.target.value })} />
            <datalist id="adm-zones">{ZONES.map((z) => <option key={z} value={z} />)}</datalist>
          </Field>
        </div>
      </div>

      <div className="adm-card">
        <h2>Social links</h2>
        <p className="adm-muted adm-card__note">Paste full profile links. Icons show on the hero, in the menu and in the footer. A ticked network without a link shows its icon as “coming soon” (not clickable) until you add the link.</p>
        <div className="adm-two">
          {s.socials.map((x, i) => (
            <div key={x.label} className="adm-field adm-social">
              <span>{x.label}</span>
              <div className="adm-social__row">
                <input
                  type="url"
                  aria-label={`${x.label} link`}
                  placeholder={`https://${x.label.toLowerCase()}.com/…`}
                  value={x.href}
                  onChange={(e) => set({ socials: s.socials.map((y, k) => (k === i ? { ...y, href: e.target.value } : y)) })}
                />
                <label className="adm-check" title="Show the icon on the site even before a link is added">
                  <input type="checkbox" checked={Boolean(x.show) || Boolean(x.href.trim())} disabled={Boolean(x.href.trim())} onChange={(e) => set({ socials: s.socials.map((y, k) => (k === i ? { ...y, show: e.target.checked } : y)) })} />
                  Show icon
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="adm-card">
        <h2>Founder</h2>
        <div className="adm-two">
          <Field label="Name"><input value={s.founder} onChange={(e) => set({ founder: e.target.value })} /></Field>
          <Field label="Role"><input value={s.founderRole} onChange={(e) => set({ founderRole: e.target.value })} /></Field>
        </div>
        <Field label="Quote" hint={`${s.founderQuote.length}/220 · no quotation marks needed, the site adds them.`}>
          <textarea rows={3} maxLength={220} value={s.founderQuote} onChange={(e) => set({ founderQuote: e.target.value })} />
        </Field>
        <ImageField label="Founder / studio photo" required folder="site" max={2000} value={s.founderImage || null} onChange={(u) => set({ founderImage: u ?? defaultSettings.founderImage })} hint="Shown beside the quote. Portrait or landscape both work." />
      </div>

      <div className="adm-card">
        <h2>Service cards</h2>
        <p className="adm-muted adm-card__note">Title, one line of text and the photo that rises behind each card on hover (and shows on phones).</p>
        <div className="adm-three adm-services">
          {services.map((sv) => {
            const k = sv.icon as ServiceKey;
            const t = s.serviceText[k];
            const setText = (p: Partial<typeof t>) => set({ serviceText: { ...s.serviceText, [k]: { ...t, ...p } } });
            return (
              <div key={k} className="adm-service">
                <ImageField
                  label={`Card ${sv.no} photo`}
                  required
                  folder="site"
                  max={1800}
                  value={s.serviceImages[k]}
                  onChange={(u) => set({ serviceImages: { ...s.serviceImages, [k]: u ?? defaultSettings.serviceImages[k] } })}
                />
                <Field label="Title">
                  <input value={t.title} maxLength={28} onChange={(e) => setText({ title: e.target.value })} />
                </Field>
                <Field label="Text" hint={`${t.text.length}/90`}>
                  <textarea rows={2} maxLength={90} value={t.text} onChange={(e) => setText({ text: e.target.value })} />
                </Field>
              </div>
            );
          })}
        </div>
      </div>

      <div className="adm-savebar" data-on={dirty || undefined}>
        <span>You have unsaved changes</span>
        <button className="adm-btn adm-btn--primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
      </div>
    </section>
  );
}
