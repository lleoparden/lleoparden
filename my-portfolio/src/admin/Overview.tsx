import { useEffect, useState } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { supabase } from '../lib/supabase';

type View = { path: string; created_at: string };
type PageRow = { path: string; views: number };

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Card padding={4} minHeight={96}>
      <Stack gap={1}>
        <Text>{label}</Text>
        <Heading level={2}>{value}</Heading>
      </Stack>
    </Card>
  );
}

export default function Overview() {
  const [views, setViews] = useState<View[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    void Promise.resolve(
      supabase!.from('page_views').select('path,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(5000),
    ).then(({ data }) => setViews((data as View[]) ?? []));
    void Promise.resolve(supabase!.from('messages').select('id', { count: 'exact', head: true }).eq('read', false)).then(({ count }) =>
      setUnread(count ?? 0),
    );
  }, []);

  const week = Date.now() - 7 * 864e5;
  const last7 = views.filter((v) => new Date(v.created_at).getTime() >= week).length;
  const byPath = new Map<string, number>();
  for (const v of views) byPath.set(v.path, (byPath.get(v.path) ?? 0) + 1);
  const pages: PageRow[] = [...byPath].map(([path, n]) => ({ path, views: n })).sort((a, b) => b.views - a.views).slice(0, 10);

  return (
    <Stack gap={6}>
      <Heading level={1}>Overview</Heading>
      <Stack direction="horizontal" gap={4} wrap="wrap">
        <Stat label="Views, last 7 days" value={last7} />
        <Stat label="Views, last 30 days" value={views.length} />
        <Stat label="Unread messages" value={unread} />
      </Stack>
      <Stack gap={3}>
        <Heading level={2}>Top pages, last 30 days</Heading>
        <Table
          data={pages}
          idKey="path"
          columns={[
            { key: 'path', header: 'Page' },
            { key: 'views', header: 'Views', align: 'end' },
          ]}
        />
      </Stack>
    </Stack>
  );
}
