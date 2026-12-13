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

type Kind = 'text' | 'textarea' | 'csv' | 'lines' | 'links';
type Field = { key: string; label: string; kind: Kind };
type Item = Record<string, unknown>;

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

const show = (v: unknown, kind: Kind): string => {
  if (kind === 'csv') return ((v as string[]) ?? []).join(', ');
  if (kind === 'lines') return ((v as string[]) ?? []).join('\n');
  if (kind === 'links') return ((v as { label: string; href: string }[]) ?? []).map((l) => `${l.label} | ${l.href}`).join('\n');
  return (v as string) ?? '';
};
const parse = (s: string, kind: Kind): unknown => {
  const clean = (a: string[]) => a.map((x) => x.trim()).filter(Boolean);
  if (kind === 'csv') return clean(s.split(','));
  if (kind === 'lines') return clean(s.split('\n'));
  if (kind === 'links')
    return clean(s.split('\n')).map((line) => {
      const [label, ...rest] = line.split('|');
      return { label: label.trim(), href: rest.join('|').trim() };
    });
  return s;
};

export default function Content() {
  const [key, setKey] = useState<keyof SiteContent>('projects');
  const [items, setItems] = useState<Item[]>([]);
  const [note, setNote] = useState<{ status: 'success' | 'error' | 'info'; text: string } | null>(null);
  const sec = SECTIONS[key];

  useEffect(() => {
    setNote(null);
    void Promise.resolve(supabase!.from('site_content').select('data').eq('key', key).maybeSingle()).then(({ data }) => {
      const stored = data?.data as Item[] | undefined;
      setItems(stored?.length ? stored : (fallback[key] as unknown as Item[]));
    });
  }, [key]);

  const edit = (i: number, f: Field, raw: string) =>
    setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [f.key]: parse(raw, f.kind) } : x)));
  const move = (i: number, d: number) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const c = [...xs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  async function save() {
    const bad = items.find((x) => !String(x[sec.titleKey] ?? '').trim());
    if (bad) return setNote({ status: 'error', text: `Every entry needs a ${sec.titleKey}.` });
    const { error } = await supabase!.from('site_content').upsert({ key, data: items, updated_at: new Date().toISOString() });
    setNote(error ? { status: 'error', text: error.message } : { status: 'success', text: 'Saved. The public site shows it on next load.' });
  }
  async function reset() {
    if (!confirm('Remove your edits and go back to the built-in content for this section?')) return;
    const { error } = await supabase!.from('site_content').delete().eq('key', key);
    if (error) return setNote({ status: 'error', text: error.message });
    setItems(fallback[key] as unknown as Item[]);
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
              <Heading level={3}>{String(it[sec.titleKey] || 'Untitled')}</Heading>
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
                <TextInput key={f.key} label={f.label} value={show(it[f.key], f.kind)} onChange={(v) => edit(i, f, v)} />
              ) : (
                <TextArea key={f.key} label={f.label} rows={f.kind === 'textarea' ? 3 : 4} value={show(it[f.key], f.kind)} onChange={(v) => edit(i, f, v)} />
              ),
            )}
          </Stack>
        </Card>
      ))}
      <Stack direction="horizontal" gap={2}>
        <Button label="Add entry" onClick={() => setItems((xs) => [...xs, {}])} />
        <Button variant="primary" label="Save changes" clickAction={save} />
        <Button variant="ghost" label="Reset to built-in" clickAction={reset} />
      </Stack>
    </Stack>
  );
}
