// The site's data: its sections and contacts (the bio's words are in
// components/Home.svelte, the posts in src/posts). Plain data with no
// imports, so the build (vite.config.js) can read it too.

/** The sections besides home, in the order the tabs show them. Home is the
    about page. */
export const SECTIONS = /** @type {const} */ (['blog']);

/** @typedef {typeof SECTIONS[number]} Section */

/** Where to find Marco, under the bio. index.html's <noscript> has a copy.
    @type {{ label: string, href: string }[]} */
export const CONTACTS = [
  { label: 'GitHub', href: 'https://github.com/fellery' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/marco-todorov' },
  { label: 'Discord', href: 'https://discord.com/users/nnmarco' },
];
