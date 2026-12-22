import { useEffect, useState } from 'react';
import { fallback, type SiteContent } from '../content';
import { supabase } from './supabase';

let cache: Promise<SiteContent> | null = null;

export function loadContent(): Promise<SiteContent> {
  if (!supabase) return Promise.resolve(fallback);
  cache ??= Promise.resolve(supabase.from('site_content').select('key,data')).then(({ data, error }) => {
    if (error || !data) return fallback;
    const merged: SiteContent = { ...fallback };
    for (const row of data as { key: keyof SiteContent; data: unknown }[]) {
      if (row.key in merged && Array.isArray(row.data) && row.data.length) {
        (merged[row.key] as unknown) = row.data;
      }
    }
    return merged;
  });
  return cache;
}

export function useContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(fallback);
  useEffect(() => {
    let live = true;
    loadContent().then((c) => live && setContent(c));
    return () => {
      live = false;
    };
  }, []);
  return content;
}

export function track(path: string) {
  if (!supabase || location.hostname === 'localhost') return;
  // The query builder is lazy: nothing is sent until then() is called.
  supabase.from('page_views').insert({ path, referrer: document.referrer.slice(0, 200) || null }).then();
}

export async function sendMessage(m: { name: string; email: string; body: string }): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('messages').insert(m);
  return !error;
}
