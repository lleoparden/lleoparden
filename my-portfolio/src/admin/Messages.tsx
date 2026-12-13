import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Stack } from '@astryxdesign/core/Stack';
import { Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { supabase } from '../lib/supabase';

type Message = { id: string; name: string; email: string; body: string; read: boolean; created_at: string };

export default function Messages() {
  const [rows, setRows] = useState<Message[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase!.from('messages').select('*').order('created_at', { ascending: false }).limit(200);
    setRows((data as Message[]) ?? []);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(m: Message) {
    await supabase!.from('messages').update({ read: !m.read }).eq('id', m.id);
    await load();
  }
  async function remove(m: Message) {
    if (!confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return;
    await supabase!.from('messages').delete().eq('id', m.id);
    await load();
  }

  return (
    <Stack gap={4}>
      <Heading level={1}>Messages</Heading>
      <Table
        data={rows}
        idKey="id"
        verticalAlign="top"
        emptyState={<Text>No messages yet.</Text>}
        columns={[
          {
            key: 'from',
            header: 'From',
            renderCell: (m: Message) => (
              <Stack gap={0.5}>
                <Text>{m.name}</Text>
                <a href={`mailto:${m.email}`}>{m.email}</a>
              </Stack>
            ),
          },
          { key: 'body', header: 'Message', renderCell: (m: Message) => <Text>{m.body}</Text> },
          { key: 'created_at', header: 'Received', renderCell: (m: Message) => new Date(m.created_at).toLocaleString() },
          { key: 'read', header: 'Status', renderCell: (m: Message) => <Badge variant={m.read ? 'neutral' : 'info'} label={m.read ? 'Read' : 'New'} /> },
          {
            key: 'actions',
            header: 'Actions',
            renderCell: (m: Message) => (
              <Stack direction="horizontal" gap={1}>
                <Button size="sm" label={m.read ? 'Mark unread' : 'Mark read'} clickAction={() => toggle(m)} />
                <Button size="sm" variant="destructive" label="Delete" clickAction={() => remove(m)} />
              </Stack>
            ),
          },
        ]}
      />
    </Stack>
  );
}
