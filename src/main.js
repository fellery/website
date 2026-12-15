import { mount } from 'svelte';
import '@fontsource/martian-mono/latin-400.css';
import '@fontsource/martian-mono/latin-500.css';
import '@fontsource/martian-mono/latin-700.css';
import './app.css';
import App from './App.svelte';
import { ready, router } from './lib/router.svelte.js';

await ready(router.route).catch(() => {});
mount(App, { target: /** @type {HTMLElement} */ (document.getElementById('app')) });
