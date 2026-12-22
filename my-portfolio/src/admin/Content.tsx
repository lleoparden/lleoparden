import { useEffect, useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { fallback, type SiteContent } from '../content';
import { supabase } from '../lib/supabase';
import { parse, show, type Kind } from './fields';

type Field = { key: string; label: string; kind: Kind };
// Every field is edited as plain text and parsed on save, so commas and new lines can be typed.
type Draft = Record<string, string>;

const SECTIONS: Record<keyof SiteContent, { title: string; titleKey: string; fields: Field[] }> = {
  projects: {
    title: 'Projects',
    titleKey: 'title',
    fields: [
      { key: 'slug', label: 'Slug (the URL: /work/slug)', kind: 'text' },
      { key: 'title', label: 'Title', kind: 'text' },
      { key: 'year', label: 'Year', kind: 'text' },
      { key: 'status', label: 'Status', kind: 'text' },
      { key: 'stack', label: 'Stack (comma separated)', kind: 'csv' },
      { key: 'summary', label: 'Summary', kind: 'textarea' },
      { key: 'bullets', label: 'Highlights (one per line)', kind: 'lines' },
      { key: 'links', label: 'Links (one per line: Label | https://url)', kind: 'links' },
    ],
  },
  experience: {
    title: 'Experience',
    titleKey: 'org',
    fields: [
      { key: 'org', label: 'Organisation', kind: 'text' },
      { key: 'role', label: 'Role', kind: 'text' },
      { key: 'period', label: 'Period', kind: 'text' },
      { key: 'place', label: 'Place', kind: 'text' },
      { key: 'href', label: 'Link (optional)', kind: 'text' },
      { key: 'points', label: 'Points (one per line)', kind: 'lines' },
    ],
  },
  skills: {
    title: 'Skills',
    titleKey: 'label',
    fields: [
      { key: 'label', label: 'Group name', kind: 'text' },
      { key: 'items', label: 'Skills (comma separated)', kind: 'csv' },
    ],
  },
};

const toDrafts = (key: keyof SiteContent, items: unknown): Draft[] =>
  (items as Record<string, unknown>[]).map((x) => Object.fromEntries(SECTIONS[key].fields.map((f) => [f.key, show(x[f.key], f.kind)])));

export default function Content() {
  const [key, setKey] = useState<keyof SiteContent>('projects');
  const [items, setItems] = useState<Draft[]>([]);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState<{ status: 'success' | 'error' | 'info'; text: string } | null>(null);
  const sec = SECTIONS[key];

  useEffect(() => {
    let live = true;
    setNote(null);
    setItems([]);
    setReady(false);
    void Promise.resolve(supabase!.from('site_content').select('data').eq('key', key).maybeSingle()).then(({ data, error }) => {
      if (!live) return;
      // Stay not ready on failure: saving the built-in content over stored edits would lose them.
      if (error) return setNote({ status: 'error', text: `Could not load: ${error.message}` });
      setItems(toDrafts(key, data?.data?.length ? data.data : fallback[key]));
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [key]);

  const edit = (i: number, f: Field, raw: string) =>
    setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [f.key]: raw } : x)));
  const move = (i: number, d: number) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const c = [...xs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  async function save() {
    const missing = [sec.titleKey, ...(key === 'projects' ? ['slug'] : [])].find((k) => items.some((x) => !x[k]?.trim()));
    if (missing) return setNote({ status: 'error', text: `Every entry needs a ${missing}.` });
    const data = items.map((x) => Object.fromEntries(sec.fields.map((f) => [f.key, parse(x[f.key] ?? '', f.kind)])));
    const { error } = await supabase!.from('site_content').upsert({ key, data, updated_at: new Date().toISOString() });
    setNote(error ? { status: 'error', text: error.message } : { status: 'success', text: 'Saved. The public site shows it on next load.' });
  }
  async function reset() {
    if (!confirm('Remove your edits and go back to the built-in content for this section?')) return;
    const { error } = await supabase!.from('site_content').delete().eq('key', key);
    if (error) return setNote({ status: 'error', text: error.message });
    setItems(toDrafts(key, fallback[key]));
    setNote({ status: 'info', text: 'Reset to the built-in content.' });
  }

  return (
    <Stack gap={4}>
      <Heading level={1}>Content</Heading>
      <Stack direction="horizontal" gap={1}>
        {(Object.keys(SECTIONS) as (keyof SiteContent)[]).map((k) => (
          <Button key={k} size="sm" variant={k === key ? 'secondary' : 'ghost'} label={SECTIONS[k].title} onClick={() => setKey(k)} />
        ))}
      </Stack>
      {note && <Banner status={note.status} title={note.text} />}
      {items.map((it, i) => (
        <Card key={i} padding={4}>
          <Stack gap={3}>
            <Stack direction="horizontal" justify="between" align="center">
              <Heading level={3}>{it[sec.titleKey] || 'Untitled'}</Heading>
              <Stack direction="horizontal" gap={1}>
                <Button size="sm" label="Up" isDisabled={i === 0} onClick={() => move(i, -1)} />
                <Button size="sm" label="Down" isDisabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <Button
                  size="sm"
                  variant="destructive"
                  label="Remove"
                  onClick={() => confirm('Remove this entry?') && setItems((xs) => xs.filter((_, j) => j !== i))}
                />
              </Stack>
            </Stack>
            {sec.fields.map((f) =>
              f.kind === 'text' || f.kind === 'csv' ? (
                <TextInput key={f.key} label={f.label} value={it[f.key] ?? ''} onChange={(v) => edit(i, f, v)} />
              ) : (
                <TextArea key={f.key} label={f.label} rows={f.kind === 'textarea' ? 3 : 4} value={it[f.key] ?? ''} onChange={(v) => edit(i, f, v)} />
              ),
            )}
          </Stack>
        </Card>
      ))}
      <Stack direction="horizontal" gap={2}>
        <Button label="Add entry" isDisabled={!ready} onClick={() => setItems((xs) => [...xs, {}])} />
        <Button variant="primary" label="Save changes" isDisabled={!ready} clickAction={save} />
        <Button variant="ghost" label="Reset to built-in" clickAction={reset} />
      </Stack>
    </Stack>
  );
}
