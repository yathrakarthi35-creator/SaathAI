// ============================================
//  SaathAI — Vercel Web Analytics
//  Tracks page views and user interactions
// ============================================

import { inject } from '../node_modules/@vercel/analytics/dist/index.mjs';

// Initialize Vercel Analytics
inject({
  mode: window.location.hostname === 'localhost' ? 'development' : 'production',
  debug: false
});

console.log('✓ Vercel Analytics initialized');
