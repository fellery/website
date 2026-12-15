import { describe, expect, it } from 'vitest';
import { allRoutes, parse, pathOf, titleOf, up } from './route.js';

const POSTS = [{ slug: 'dots', title: 'How the dots are drawn' }];

describe('parse', () => {
  it('reads home, the log and its posts', () => {
    expect(parse('/', POSTS)).toEqual({ section: null, slug: null });
    expect(parse('/about', POSTS)).toEqual({ section: null, slug: null });
    expect(parse('/log/', POSTS)).toEqual({ section: 'log', slug: null });
    expect(parse('/log/dots', POSTS)).toEqual({ section: 'log', slug: 'dots' });
  });

  it('marks what names nothing as missing', () => {
    expect(parse('/nope', POSTS).missing).toBe(true);
    expect(parse('/projects', POSTS).missing).toBe(true);
    expect(parse('/about/x', POSTS).missing).toBe(true);
    expect(parse('/log/nope', POSTS).missing).toBe(true);
    expect(parse('/log/dots/more', POSTS).missing).toBe(true);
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
    expect(titleOf(parse('/log', POSTS), POSTS)).toBe('marco / log');
    expect(titleOf(parse('/log/dots', POSTS), POSTS)).toBe('marco / How the dots are drawn');
    expect(titleOf(parse('/x', POSTS), POSTS)).toBe('marco / not found');
  });
});

describe('up', () => {
  it('goes from a post to the log, then home', () => {
    expect(up(parse('/log/dots', POSTS))).toEqual(parse('/log', POSTS));
    expect(up(parse('/log', POSTS))).toEqual(parse('/', POSTS));
  });
});
