import { describe, expect, it } from 'vitest';
import { allRoutes, parse, pathOf, titleOf, up } from './route.js';

const POSTS = [{ slug: 'dots', title: 'How the dots are drawn' }];

describe('parse', () => {
  it('reads home, the blog and its posts', () => {
    expect(parse('/', POSTS)).toEqual({ section: null, slug: null });
    expect(parse('/about', POSTS)).toEqual({ section: null, slug: null });
    expect(parse('/blog/', POSTS)).toEqual({ section: 'blog', slug: null });
    expect(parse('/blog/dots', POSTS)).toEqual({ section: 'blog', slug: 'dots' });
  });

  it('marks what names nothing as missing', () => {
    expect(parse('/nope', POSTS).missing).toBe(true);
    expect(parse('/projects', POSTS).missing).toBe(true);
    expect(parse('/about/x', POSTS).missing).toBe(true);
    expect(parse('/blog/nope', POSTS).missing).toBe(true);
    expect(parse('/blog/dots/more', POSTS).missing).toBe(true);
  });
});

describe('pathOf', () => {
  it('is what parse reads back, for every route', () => {
    for (const route of allRoutes(POSTS)) expect(parse(pathOf(route), POSTS)).toEqual(route);
  });
});

describe('titleOf', () => {
  it('names the page, and a post by its title', () => {
    expect(titleOf(parse('/', POSTS), POSTS)).toBe('marco');
    expect(titleOf(parse('/blog', POSTS), POSTS)).toBe('marco / blog');
    expect(titleOf(parse('/blog/dots', POSTS), POSTS)).toBe('marco / How the dots are drawn');
    expect(titleOf(parse('/x', POSTS), POSTS)).toBe('marco / not found');
  });
});

describe('up', () => {
  it('goes from a post to the blog, then home', () => {
    expect(up(parse('/blog/dots', POSTS))).toEqual(parse('/blog', POSTS));
    expect(up(parse('/blog', POSTS))).toEqual(parse('/', POSTS));
  });
});
