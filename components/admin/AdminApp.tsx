'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { browserClient, supabaseConfigured } from '@/lib/supabase';
import Logo from '../Logo';
import SlidesManager from './SlidesManager';
import ProjectsManager from './ProjectsManager';
import SettingsManager from './SettingsManager';
import { ToastProvider } from './ui';

type Tab = 'hero' | 'projects' | 'studio';

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return setReady(true);
    const sb = browserClient();
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return setIsAdmin(null);
    browserClient()
      .rpc('is_admin')
      .then(({ data }) => setIsAdmin(data === true));
  }, [session]);

  if (!ready) return <div className="adm-center"><span className="adm-spin" /></div>;
  if (!supabaseConfigured) return <Setup />;
  if (!session) return <Login />;
  if (isAdmin === null) return <div className="adm-center"><span className="adm-spin" /></div>;
  if (!isAdmin) return <NotAdmin email={session.user.email ?? ''} />;
  return (
    <ToastProvider>
      <Dashboard email={session.user.email ?? ''} />
    </ToastProvider>
  );
}

function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>('hero');
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (h === 'projects' || h === 'hero' || h === 'studio') setTab(h);
  }, []);
  const pick = useCallback((t: Tab) => {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
  }, []);

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <a href="/" className="adm-brand" target="_blank" rel="noreferrer"><Logo /></a>
        <span className="adm-side__label">Content</span>
        <nav className="adm-nav">
          <button className={tab === 'hero' ? 'is-on' : ''} onClick={() => pick('hero')}>
            <svg viewBox="0 0 24 24"><path d="M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6" /></svg>Hero slides
          </button>
          <button className={tab === 'projects' ? 'is-on' : ''} onClick={() => pick('projects')}>
            <svg viewBox="0 0 24 24"><path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" /></svg>Projects
          </button>
          <button className={tab === 'studio' ? 'is-on' : ''} onClick={() => pick('studio')}>
            <svg viewBox="0 0 24 24"><path d="M4 21V9l8-6 8 6v12M9 21v-6h6v6" /></svg>Studio details
          </button>
        </nav>
        <div className="adm-side__foot">
          <a href="/" target="_blank" rel="noreferrer" className="adm-link">View site ↗</a>
          <span className="adm-user" title={email}>{email}</span>
          <button className="adm-link" onClick={() => browserClient().auth.signOut()}>Sign out</button>
        </div>
      </aside>
      <main className="adm-main">{tab === 'hero' ? <SlidesManager /> : tab === 'projects' ? <ProjectsManager /> : <SettingsManager />}</main>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await browserClient().auth.signInWithPassword({ email, password });
    if (error) setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message);
    setBusy(false);
  }
  return (
    <div className="adm-center">
      <form className="adm-login" onSubmit={submit}>
        <Logo />
        <h1>Admin</h1>
        <p className="adm-muted">Sign in to manage hero slides and projects.</p>
        <label className="adm-field">
          <span>Email</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button className="adm-btn adm-btn--primary adm-btn--block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}

function NotAdmin({ email }: { email: string }) {
  return (
    <div className="adm-center">
      <div className="adm-login">
        <Logo />
        <h1>No access</h1>
        <p className="adm-muted">
          <b>{email}</b> is signed in but is not an admin. In Supabase → SQL Editor run:
        </p>
        <pre className="adm-code">{`insert into public.admins (user_id)\nselect id from auth.users where email = '${email}';`}</pre>
        <button className="adm-btn adm-btn--block" onClick={() => browserClient().auth.signOut()}>Sign out</button>
      </div>
    </div>
  );
}

function Setup() {
  return (
    <div className="adm-center">
      <div className="adm-login adm-login--wide">
        <Logo />
        <h1>Connect Supabase</h1>
        <p className="adm-muted">The admin panel needs a Supabase project. Until then the site shows its built-in content.</p>
        <ol className="adm-steps">
          <li>Create a project at supabase.com.</li>
          <li>SQL Editor → paste <code>supabase/schema.sql</code> from the repo → Run.</li>
          <li>Authentication → Users → Add user (your email + password).</li>
          <li>Run the <code>insert into public.admins …</code> line at the bottom of the schema with your email.</li>
          <li>
            In Vercel → Settings → Environment Variables add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (Supabase → Project Settings → API), then redeploy.
          </li>
        </ol>
      </div>
    </div>
  );
}
