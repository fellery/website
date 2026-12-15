import { describe, expect, it } from 'vitest';
import { listPosts, slugOf } from './posts-list.js';

describe('listPosts', () => {
  const found = /** @type {[string, unknown][]} */ ([
    ['old', { title: 'Old', date: '2026-01-02' }],
    ['new', { title: 'New', date: '2027-03-04', summary: 'A line.' }],
    ['wip', { title: 'Draft', date: '2027-05-06', draft: true }],
  ]);

  it('puts the newest first, and leaves drafts out unless asked', () => {
    expect(listPosts(found, { drafts: false }).map((p) => p.slug)).toEqual(['new', 'old']);
    expect(listPosts(found, { drafts: true }).map((p) => p.slug)).toEqual(['wip', 'new', 'old']);
  });

  it('keeps only what the site uses', () => {
    expect(listPosts(found, { drafts: false })[0]).toEqual({ slug: 'new', title: 'New', date: '2027-03-04', summary: 'A line.' });
  });

  it('names the post missing its title or date', () => {
    expect(() => listPosts([['x', { date: '2027-01-01' }]], { drafts: false })).toThrow(/"x" needs a title/);
    expect(() => listPosts([['y', { title: 'Y', date: 'Jan 1' }]], { drafts: false })).toThrow(/"y" needs a date/);
  });
});

describe('slugOf', () => {
  it('is the folder of the document', () => {
    expect(slugOf('../posts/how-dots-work/index.svx')).toBe('how-dots-work');
  });
});
