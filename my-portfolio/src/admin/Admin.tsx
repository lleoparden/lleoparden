import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import '@astryxdesign/theme-neutral/fonts.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { AppShell } from '@astryxdesign/core/AppShell';
import { TopNav } from '@astryxdesign/core/TopNav';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { supabase } from '../lib/supabase';
import Overview from './Overview';
import Messages from './Messages';
import Content from './Content';

type Tab = 'overview' | 'messages' | 'content';
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'messages', label: 'Messages' },
  { id: 'content', label: 'Content' },
];

function Setup() {
  return (
    <Stack padding={6} maxWidth={640} gap={4}>
      <Heading level={1}>Admin is not connected yet</Heading>
      <Banner
        status="info"
        title="Supabase keys are missing"
        description="Create a Supabase project, run supabase/schema.sql in its SQL editor, then set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel and redeploy."
      />
      <Text>The public site keeps working from its built-in content until then.</Text>
    </Stack>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError('');
    const { error: e } = await supabase!.auth.signInWithPassword({ email, password });
    if (e) setError(e.message);
    setBusy(false);
  }

  return (
    <Stack padding={6} align="center">
      <Card maxWidth={400} width="100%" padding={6}>
        <Stack gap={4}>
          <Heading level={1}>Sign in</Heading>
          <TextInput label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" onEnter={submit} />
          <TextInput label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" onEnter={submit} />
          {error && <Banner status="error" title={error} />}
          <Button variant="primary" label="Sign in" isLoading={busy} clickAction={submit} />
        </Stack>
      </Card>
    </Stack>
  );
}

function Panel({ session }: { session: Session }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    void Promise.resolve(supabase!.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()).then(
      ({ data }) => setAllowed(!!data),
    );
  }, [session.user.id]);

  if (allowed === null) return null;
  if (!allowed) {
    return (
      <Stack padding={6} maxWidth={640} gap={4}>
        <Banner status="warning" title="This account is not an admin" description="Add its user id to the admins table in Supabase." />
        <Button label="Sign out" clickAction={() => void supabase!.auth.signOut()} />
      </Stack>
    );
  }

  return (
    <AppShell
      height="auto"
      contentPadding={6}
      topNav={
        <TopNav
          heading={<Heading level={2}>Admin</Heading>}
          centerContent={
            <Stack direction="horizontal" gap={1}>
              {TABS.map((t) => (
                <Button key={t.id} size="sm" variant={tab === t.id ? 'secondary' : 'ghost'} label={t.label} onClick={() => setTab(t.id)} />
              ))}
            </Stack>
          }
          endContent={
            <Stack direction="horizontal" gap={2}>
              <Button size="sm" variant="ghost" label="View site" href="/" />
              <Button size="sm" variant="ghost" label="Sign out" clickAction={() => void supabase!.auth.signOut()} />
            </Stack>
          }
        />
      }
    >
      {tab === 'overview' && <Overview />}
      {tab === 'messages' && <Messages />}
      {tab === 'content' && <Content />}
    </AppShell>
  );
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <Theme theme={neutralTheme} mode="light">
      {!supabase ? <Setup /> : !ready ? null : session ? <Panel session={session} /> : <Login />}
    </Theme>
  );
}
