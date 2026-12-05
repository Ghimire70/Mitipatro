import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { type AppProps } from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __MITIPATRO_DATA__?: AppProps;
  }
}

const rootEl = document.getElementById('root')!;
const ssrData = window.__MITIPATRO_DATA__;

// Client-side fallback: when SSR data is absent (static SPA deployment),
// read VITE_RASHIFAL_INDEXING_ENABLED from Vite env. Published by default;
// opt out with VITE_RASHIFAL_INDEXING_ENABLED=false|0|off|no.
const viteEnv: Record<string, string | undefined> =
  typeof import.meta.env !== 'undefined' ? import.meta.env : {};
const viteRashifal = viteEnv.VITE_RASHIFAL_INDEXING_ENABLED;
const clientRashifalIndexingEnabled =
  viteRashifal === undefined || viteRashifal === null || viteRashifal === ''
    ? true
    : !['false', '0', 'off', 'no'].includes(String(viteRashifal).trim().toLowerCase());

const viteJyotish = viteEnv.VITE_JYOTISH_INDEXING_ENABLED;
const clientJyotishIndexingEnabled =
  viteJyotish !== undefined && viteJyotish !== null && viteJyotish !== ''
    ? !['false', '0', 'off', 'no'].includes(String(viteJyotish).trim().toLowerCase())
    : true;

const viteBlog = viteEnv.VITE_BLOG_INDEXING_ENABLED;
const clientBlogIndexingEnabled =
  viteBlog !== undefined && viteBlog !== null && viteBlog !== ''
    ? String(viteBlog).trim().toLowerCase() === 'true'
    : false;

const rashifalIndexingEnabled = ssrData?.rashifalIndexingEnabled ?? clientRashifalIndexingEnabled;
const jyotishIndexingEnabled = ssrData?.jyotishIndexingEnabled ?? clientJyotishIndexingEnabled;
const blogIndexingEnabled = ssrData?.blogIndexingEnabled ?? clientBlogIndexingEnabled;

const appElement = (
  <App
    initialPath={ssrData?.initialPath}
    initialOrigin={ssrData?.initialOrigin}
    initialNowMs={ssrData?.initialNowMs}
    noindexSite={ssrData?.noindexSite}
    adsEnabled={ssrData?.adsEnabled}
    adsenseClientId={ssrData?.adsenseClientId}
    adSenseSlotLeaderboard={ssrData?.adSenseSlotLeaderboard ?? ''}
    adSenseSlotRectangle={ssrData?.adSenseSlotRectangle ?? ''}
    googleSiteVerification={ssrData?.googleSiteVerification}
    converterToolsIndexingEnabled={ssrData?.converterToolsIndexingEnabled}
    rashifalIndexingEnabled={rashifalIndexingEnabled}
    panchangIndexingEnabled={ssrData?.panchangIndexingEnabled}
    jyotishIndexingEnabled={jyotishIndexingEnabled}
    nepaliCalendarGuideIndexingEnabled={ssrData?.nepaliCalendarGuideIndexingEnabled}
    blogIndexingEnabled={blogIndexingEnabled}
  />
);

if (rootEl.firstElementChild) {
  hydrateRoot(rootEl, appElement);
} else {
  createRoot(rootEl).render(appElement);
}
