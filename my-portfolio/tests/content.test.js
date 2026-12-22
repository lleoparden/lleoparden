import assert from 'node:assert/strict';
import test from 'node:test';
import { parse, show } from '../src/admin/fields.ts';
import { projects, experience, skills, profile } from '../src/content.ts';

test('project slugs are unique and every project has real content', () => {
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length);
  for (const p of projects) {
    assert.ok(p.title && p.summary && p.bullets.length && p.stack.length, p.slug);
    for (const l of p.links) assert.match(l.href, /^https:\/\//, `${p.slug}: ${l.label}`);
  }
});

test('CV facts that must not drift', () => {
  assert.equal(profile.email, 'most.eid.31@gmail.com');
  assert.match(projects.find((p) => p.slug === 'trustflow').bullets[0], /^52 merged pull requests/);
  assert.ok(experience.some((x) => x.org === 'Orange Business' && /2026/.test(x.period)));
  assert.equal(skills.length, 4);
});

test('admin fields survive a save, and empty ones become empty lists', () => {
  for (const p of projects) {
    assert.deepEqual(parse(show(p.stack, 'csv'), 'csv'), p.stack);
    assert.deepEqual(parse(show(p.bullets, 'lines'), 'lines'), p.bullets);
    assert.deepEqual(parse(show(p.links, 'links'), 'links'), p.links);
  }
  assert.deepEqual(parse(show(undefined, 'csv'), 'csv'), []);
});
