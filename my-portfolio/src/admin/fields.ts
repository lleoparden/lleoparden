export type Kind = 'text' | 'textarea' | 'csv' | 'lines' | 'links';

export const show = (v: unknown, kind: Kind): string => {
  if (kind === 'csv') return ((v as string[]) ?? []).join(', ');
  if (kind === 'lines') return ((v as string[]) ?? []).join('\n');
  if (kind === 'links') return ((v as { label: string; href: string }[]) ?? []).map((l) => `${l.label} | ${l.href}`).join('\n');
  return (v as string) ?? '';
};

export const parse = (s: string, kind: Kind): unknown => {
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
