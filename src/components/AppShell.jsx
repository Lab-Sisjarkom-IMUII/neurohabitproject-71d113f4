'use client';

import { useEffect } from 'react';
import PropTypes from 'prop-types';

export default function AppShell({ bodyHtml }) {
  useEffect(() => {
    const container = document.getElementById('app-root');
    if (container) {
      container.innerHTML = bodyHtml;
    }

    function loadScript(src, attrs = {}) {
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        Object.keys(attrs).forEach((k) => s.setAttribute(k, attrs[k]));
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Failed to load ' + src));
        document.body.appendChild(s);
      });
    }

    (async () => {
      try {
        await loadScript('/openai-client.js');
        await loadScript('/Neuro.js');
        await loadScript('/neuro-enhanced.js');
        await loadScript('/neuro.js');
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          setTimeout(() => window.lucide.createIcons(), 0);
        }
      } catch (e) {
        console.error('Error loading app scripts', e);
      }
    })();

  }, [bodyHtml]);

  return <div id="app-root" />;
}

AppShell.propTypes = {
  bodyHtml: PropTypes.string.isRequired,
};