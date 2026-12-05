import { renderToReadableStream } from 'react-dom/server';
import App from './App';

async function readStream(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
  }
  html += decoder.decode();
  return html;
}

export async function render(
  pathname: string,
  origin: string,
  nowMs: number,
  noindexSite = true,
  adsEnabled = false,
  adsenseClientId = '',
  googleSiteVerification = '',
  converterToolsIndexingEnabled = false,
  rashifalIndexingEnabled = false,
  panchangIndexingEnabled = false,
  adSenseSlotLeaderboard = '',
  adSenseSlotRectangle = '',
  jyotishIndexingEnabled = false,
  nepaliCalendarGuideIndexingEnabled = true,
  blogIndexingEnabled = false,
): Promise<string> {
  const stream = await renderToReadableStream(
    <App
      initialPath={pathname}
      initialOrigin={origin}
      initialNowMs={nowMs}
      noindexSite={noindexSite}
      adsEnabled={adsEnabled}
      adsenseClientId={adsenseClientId}
      adSenseSlotLeaderboard={adSenseSlotLeaderboard}
      adSenseSlotRectangle={adSenseSlotRectangle}
      googleSiteVerification={googleSiteVerification}
      converterToolsIndexingEnabled={converterToolsIndexingEnabled}
      rashifalIndexingEnabled={rashifalIndexingEnabled}
      panchangIndexingEnabled={panchangIndexingEnabled}
      jyotishIndexingEnabled={jyotishIndexingEnabled}
      nepaliCalendarGuideIndexingEnabled={nepaliCalendarGuideIndexingEnabled}
      blogIndexingEnabled={blogIndexingEnabled}
    />,
  );
  // Wait for lazy route modules / Suspense boundaries so SSR HTML is complete.
  await stream.allReady;
  const html = await readStream(stream);
  return html.replace(/</g, '\\u003c');
}
