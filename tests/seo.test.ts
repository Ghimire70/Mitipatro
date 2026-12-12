import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generateSitemapPaths, getSeoForRoute } from "../lib/seo";
import { generateSitemapXml } from "../lib/sitemap";
import {
  buildCanonicalUrl,
  getCanonicalHostRedirect,
  generateRobotsTxt,
  getAdSettings,
  getAdSenseConfig,
  getAdSenseSlotId,
  getGoogleSiteVerificationTag,
  getSiteUrl,
  isConverterToolsIndexingEnabled,
  isNoindexSiteEnabled,
  isRashifalIndexingEnabled,
  isPanchangIndexingEnabled,
} from "../lib/siteConfig";
import { render } from "../src/entry-server";
import { getHolidaysForYear } from "../lib/holidays";

const SAMPLE_NOW_MS = new Date("2026-11-14T06:15:00.000Z").getTime(); // Kartik 28, 2083 BS
const ORIGIN = "https://mitipatro.nepsof.com";

test("SITE_URL is used for canonical URLs and sitemap entries", async () => {
  const siteUrl = getSiteUrl({ SITE_URL: "https://calendar.example/" });
  const seo = getSeoForRoute(
    "/calendar/2083/baisakh",
    siteUrl,
    new Date(SAMPLE_NOW_MS),
    false,
  );
  const canonicalUrl = buildCanonicalUrl(seo.canonicalPath, siteUrl);
  const sitemap = generateSitemapXml(siteUrl, new Date(SAMPLE_NOW_MS));

  assert.equal(canonicalUrl, "https://calendar.example/calendar/2083/baisakh");
  assert.ok(sitemap.includes("<loc>https://calendar.example/</loc>"));
  assert.ok(sitemap.includes(`<loc>${canonicalUrl}</loc>`));
  assert.ok(!sitemap.includes("https://mitipatro.nepsof.com"));
});

test("SITE_URL normalizes trailing slashes, production HTTPS, and www hosts", async () => {
  assert.equal(
    getSiteUrl({ SITE_URL: "https://example.com.np/" }),
    "https://example.com.np",
  );
  assert.equal(
    getSiteUrl({ SITE_URL: "http://www.example.com.np/" }, true),
    "https://example.com.np",
  );
  assert.equal(
    getSiteUrl({ SITE_URL: "http://localhost:3000/" }, true),
    "https://localhost:3000",
  );
});

test("canonical host redirects apply only to production custom-domain requests", async () => {
  const siteUrl = "https://example.com.np";
  assert.equal(
    getCanonicalHostRedirect(
      "www.example.com.np",
      "https",
      "/calendar/2083?month=1",
      siteUrl,
      true,
    ),
    "https://example.com.np/calendar/2083?month=1",
  );
  assert.equal(
    getCanonicalHostRedirect(
      "preview.example.net",
      "https",
      "/today",
      siteUrl,
      true,
    ),
    "https://example.com.np/today",
  );
  assert.equal(
    getCanonicalHostRedirect("example.com.np", "http", "/about", siteUrl, true),
    "https://example.com.np/about",
  );
  assert.equal(
    getCanonicalHostRedirect(
      "www.example.com.np",
      "https",
      "/",
      siteUrl,
      false,
    ),
    null,
  );
  assert.equal(
    getCanonicalHostRedirect(
      "localhost:3000",
      "http",
      "/",
      "http://localhost:3000",
      true,
    ),
    null,
  );
  assert.equal(
    getCanonicalHostRedirect(
      "test.vercel.app",
      "https",
      "/",
      "https://test.vercel.app",
      true,
    ),
    null,
  );
});

test("local hosts are never redirected to the production domain", () => {
  const productionSiteUrl = "https://mitipatro.nepsof.com";
  for (const host of ["localhost:3000", "127.0.0.1:3000", "[::1]:3000", "0.0.0.0:3000"]) {
    assert.equal(
      getCanonicalHostRedirect(host, "http", "/", productionSiteUrl, true),
      null,
      `${host} must not redirect to ${productionSiteUrl}`,
    );
    assert.equal(
      getCanonicalHostRedirect(host, "https", "/sitemap.xml", productionSiteUrl, true),
      null,
      `${host} must not redirect to ${productionSiteUrl}`,
    );
  }
});

test("Google Search Console verification tag is optional and home-only", async () => {
  assert.equal(getGoogleSiteVerificationTag("/", undefined), "");
  assert.equal(getGoogleSiteVerificationTag("/about", "token"), "");
  assert.equal(
    getGoogleSiteVerificationTag("/", " token&value "),
    '<meta name="google-site-verification" content="token&amp;value" />',
  );
});

test("NOINDEX_SITE defaults on and can be disabled for launch", async () => {
  assert.equal(isNoindexSiteEnabled({}), true);
  assert.equal(isNoindexSiteEnabled({ NOINDEX_SITE: "true" }), true);
  assert.equal(isNoindexSiteEnabled({ NOINDEX_SITE: "false" }), false);

  const prelaunchSeo = getSeoForRoute("/", ORIGIN, new Date(SAMPLE_NOW_MS));
  const liveSeo = getSeoForRoute("/", ORIGIN, new Date(SAMPLE_NOW_MS), false);
  assert.equal(prelaunchSeo.robots, "noindex, nofollow");
  assert.equal(liveSeo.robots, "index, follow");
  assert.match(generateRobotsTxt(ORIGIN, true), /Disallow: \//);
  assert.match(generateRobotsTxt(ORIGIN, false), /Allow: \//);
});

test("production config avoids localhost/noindex defaults on Vercel production", () => {
  const prodEnv = {
    VERCEL_ENV: "production",
    VERCEL_PROJECT_PRODUCTION_URL: "mitipatro.nepsof.com",
  } as NodeJS.ProcessEnv;

  assert.equal(getSiteUrl(prodEnv), "https://mitipatro.nepsof.com");
  assert.equal(isNoindexSiteEnabled(prodEnv), false);
  assert.equal(isNoindexSiteEnabled({ ...prodEnv, NOINDEX_SITE: "true" }), true);
  assert.equal(isNoindexSiteEnabled({ ...prodEnv, NOINDEX_SITE: "false" }), false);

  const faqSeo = getSeoForRoute(
    "/faq",
    "https://mitipatro.nepsof.com",
    new Date(SAMPLE_NOW_MS),
    false,
  );
  assert.equal(faqSeo.robots, "noindex, follow");

  const robots = generateRobotsTxt("https://mitipatro.nepsof.com", false);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/mitipatro\.nepsof\.com\/sitemap\.xml/);
  assert.doesNotMatch(robots, /localhost/);
  assert.doesNotMatch(robots, /Disallow: \//);

  const sitemap = generateSitemapXml(
    "https://mitipatro.nepsof.com",
    new Date(SAMPLE_NOW_MS),
    false,
    true,
    false,
    true,
    true,
    false,
  );
  assert.match(sitemap, /<loc>https:\/\/mitipatro\.nepsof\.com\/<\/loc>/);
  assert.doesNotMatch(sitemap, /localhost/);
  assert.doesNotMatch(sitemap, /\/faq</);
  assert.doesNotMatch(sitemap, /\/blog</);
});

test("converter tools default to noindex and enter the sitemap only when enabled", async () => {
  const toolRoutes = [
    "/bs-date-difference",
    "/bs-age-calculator",
    "/nepali-numbers",
  ];
  const titles = new Set<string>();
  assert.equal(isConverterToolsIndexingEnabled({}), false);
  assert.equal(
    isConverterToolsIndexingEnabled({
      CONVERTER_TOOLS_INDEXING_ENABLED: "true",
    }),
    true,
  );
  assert.equal(
    isConverterToolsIndexingEnabled({
      CONVERTER_TOOLS_INDEXING_ENABLED: "yes",
    }),
    false,
  );

  for (const route of toolRoutes) {
    const disabledSeo = getSeoForRoute(
      route,
      ORIGIN,
      new Date(SAMPLE_NOW_MS),
      false,
    );
    assert.equal(disabledSeo.robots, "noindex, follow");
    assert.ok(disabledSeo.title.length > 0);
    assert.ok(disabledSeo.description.length > 0);
    assert.ok(disabledSeo.h1.length > 0);
    titles.add(disabledSeo.title);
    assert.ok(disabledSeo.jsonLd.length > 0);
    assert.ok(!generateSitemapPaths().includes(route));

    const enabledSeo = getSeoForRoute(
      route,
      ORIGIN,
      new Date(SAMPLE_NOW_MS),
      false,
      true,
    );
    assert.equal(enabledSeo.robots, "index, follow");
    assert.equal(enabledSeo.canonicalPath, route);
    assert.ok(generateSitemapPaths(true).includes(route));
    assert.ok(
      generateSitemapXml(ORIGIN, new Date(SAMPLE_NOW_MS), true).includes(
        `<loc>${ORIGIN}${route}</loc>`,
      ),
    );

    const sitewideNoindexSeo = getSeoForRoute(
      route,
      ORIGIN,
      new Date(SAMPLE_NOW_MS),
      true,
      true,
    );
    assert.equal(sitewideNoindexSeo.robots, "noindex, nofollow");
  }
  assert.equal(
    titles.size,
    toolRoutes.length,
    "Converter tool pages must have unique titles",
  );
  assert.ok(
    toolRoutes.every(
      (route) =>
        !generateSitemapXml(ORIGIN).includes(`<loc>${ORIGIN}${route}</loc>`),
    ),
  );
});

test("Rashifal defaults to indexable and visible links, and can be disabled for publication", async () => {
  const rashifalRoutes = [
    "/rashifal",
    "/rashifal/daily",
    "/rashifal/weekly",
    "/rashifal/monthly",
    "/rashifal/mesha",
    "/rashifal/weekly/mesha",
    "/rashifal/monthly/mesha",
  ];

  assert.equal(isRashifalIndexingEnabled({}), true);
  assert.equal(
    isRashifalIndexingEnabled({ RASHIFAL_INDEXING_ENABLED: "true" }),
    true,
  );
  assert.equal(
    isRashifalIndexingEnabled({ RASHIFAL_INDEXING_ENABLED: "yes" }),
    true,
  );
  assert.equal(
    isRashifalIndexingEnabled({ RASHIFAL_INDEXING_ENABLED: "false" }),
    false,
  );
  assert.equal(
    isRashifalIndexingEnabled({ RASHIFAL_INDEXING_ENABLED: "0" }),
    false,
  );
  assert.equal(
    isRashifalIndexingEnabled({ RASHIFAL_INDEXING_ENABLED: "off" }),
    false,
  );
  assert.equal(
    isRashifalIndexingEnabled({ RASHIFAL_INDEXING_ENABLED: "no" }),
    false,
  );

  for (const route of rashifalRoutes) {
    assert.equal(
      getSeoForRoute(route, ORIGIN, new Date(SAMPLE_NOW_MS), false).robots,
      "noindex, follow",
      `${route} should be noindex while the gate is disabled`,
    );
    assert.equal(
      getSeoForRoute(route, ORIGIN, new Date(SAMPLE_NOW_MS), false, false, true)
        .robots,
      "index, follow",
      `${route} should be indexable while the gate is enabled`,
    );
  }

  assert.ok(
    !generateSitemapPaths().some((path) => path.startsWith("/rashifal")),
  );
  assert.ok(
    !generateSitemapXml(ORIGIN, new Date(SAMPLE_NOW_MS)).includes("/rashifal"),
  );
  assert.ok(
    generateSitemapPaths(false, true).includes("/rashifal/monthly/meen"),
  );
  assert.ok(
    generateSitemapXml(ORIGIN, new Date(SAMPLE_NOW_MS), false, true).includes(
      `<loc>${ORIGIN}/rashifal/monthly/meen</loc>`,
    ),
  );

  const hiddenHome = await render("/", ORIGIN, SAMPLE_NOW_MS, false);
  const hiddenToday = await render("/aaja-ko-miti", ORIGIN, SAMPLE_NOW_MS, false);
  const hiddenCalendar = await render(
    "/calendar/2083/baisakh",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
  );
  for (const html of [hiddenHome, hiddenToday, hiddenCalendar]) {
    assert.ok(!html.includes('href="/rashifal"'));
  }
  assert.ok(!hiddenHome.includes("Rashifal (Horoscope)"));
  assert.ok(!hiddenHome.includes("दैनिक राशिफल"));

  const visibleHome = await render(
    "/",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    false,
    true,
  );
  const visibleToday = await render(
    "/aaja-ko-miti",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    false,
    true,
  );
  const visibleCalendar = await render(
    "/calendar/2083/baisakh",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    false,
    true,
  );
  for (const html of [visibleHome, visibleToday, visibleCalendar]) {
    assert.ok(html.includes('href="/rashifal"'));
  }
  assert.ok(visibleHome.includes("Rashifal (Horoscope)") || visibleHome.includes("Rashifal"));
  assert.ok(visibleHome.includes("Daily") || visibleHome.includes("दैनिक राशिफल"));
});

test("Panchang defaults to noindex and excluded from the sitemap, and can be enabled for publication", async () => {
  assert.equal(isPanchangIndexingEnabled({}), false);
  assert.equal(
    isPanchangIndexingEnabled({ PANCHANG_INDEXING_ENABLED: "true" }),
    true,
  );
  assert.equal(
    isPanchangIndexingEnabled({ PANCHANG_INDEXING_ENABLED: "yes" }),
    false,
  );

  const disabledSeo = getSeoForRoute(
    "/panchang",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
  );
  assert.equal(
    disabledSeo.robots,
    "noindex, follow",
    "/panchang should be noindex while the gate is disabled",
  );
  assert.ok(disabledSeo.title.length > 0);
  assert.ok(disabledSeo.description.length > 0);
  assert.ok(disabledSeo.h1.length > 0);
  assert.equal(disabledSeo.jsonLd.length, 0);
  assert.equal(disabledSeo.isNotFound, true);
  assert.ok(!generateSitemapPaths().includes("/panchang"));
  assert.ok(
    !generateSitemapXml(ORIGIN, new Date(SAMPLE_NOW_MS)).includes(`/panchang`),
  );

  const enabledSeo = getSeoForRoute(
    "/panchang",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
    false,
    false,
    true,
  );
  assert.equal(
    enabledSeo.robots,
    "index, follow",
    "/panchang should be indexable while the gate is enabled",
  );
  assert.equal(enabledSeo.canonicalPath, "/panchang");
  assert.ok(generateSitemapPaths(false, false, true).includes("/panchang"));
  assert.ok(
    generateSitemapXml(
      ORIGIN,
      new Date(SAMPLE_NOW_MS),
      false,
      false,
      true,
    ).includes(`<loc>${ORIGIN}/panchang</loc>`),
  );

  const sitewideNoindexSeo = getSeoForRoute(
    "/panchang",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    true,
    false,
    false,
    true,
  );
  assert.equal(sitewideNoindexSeo.robots, "noindex, nofollow");

  const hiddenHome = await render("/", ORIGIN, SAMPLE_NOW_MS, false);
  assert.ok(!hiddenHome.includes('href="/panchang"'));
  assert.ok(!hiddenHome.includes("पञ्चाङ्ग"));

  const visibleHome = await render(
    "/",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    false,
    false,
    true,
  );
  assert.ok(visibleHome.includes('href="/panchang"'));
  assert.ok(visibleHome.includes("Panchang") || visibleHome.includes("पञ्चाङ्ग"));
});

test("Rashifal routes return 404 when flag is off, render page when flag is on", async () => {
  const rashifalRoutes = [
    "/rashifal",
    "/rashifal/daily",
    "/rashifal/mesha",
    "/rashifal/weekly/mesha",
  ];

  // Flag off: isNotFound + noindex
  for (const route of rashifalRoutes) {
    const seo = getSeoForRoute(route, ORIGIN, new Date(SAMPLE_NOW_MS), false);
    assert.equal(
      seo.isNotFound,
      true,
      `${route} should be isNotFound when flag is off`,
    );
    assert.equal(
      seo.robots,
      "noindex, follow",
      `${route} should be noindex when flag is off`,
    );
  }

  // Flag on: renders page + index
  for (const route of rashifalRoutes) {
    const seo = getSeoForRoute(
      route,
      ORIGIN,
      new Date(SAMPLE_NOW_MS),
      false,
      false,
      true,
    );
    assert.equal(
      seo.isNotFound,
      undefined,
      `${route} should not be isNotFound when flag is on`,
    );
    assert.equal(
      seo.robots,
      "index, follow",
      `${route} should be indexable when flag is on`,
    );
  }

  // SSR: flag off -> 404 page
  const rashifalOffHtml = await render("/rashifal", ORIGIN, SAMPLE_NOW_MS, false);
  assert.ok(rashifalOffHtml.includes("This calendar route is not published"));
  assert.ok(!rashifalOffHtml.includes("दैनिक राशिफल"));

  // SSR: flag on -> rashifal page
  const rashifalOnHtml = await render(
    "/rashifal",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    false,
    true,
  );
  assert.ok(rashifalOnHtml.includes("Daily Rashifal"));
  assert.ok(!rashifalOnHtml.includes("This calendar route is not published"));
});

test("Panchang returns 404 when flag is off, renders page when flag is on", async () => {
  // Flag off: isNotFound + noindex
  const panchangOffSeo = getSeoForRoute(
    "/panchang",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
  );
  assert.equal(panchangOffSeo.isNotFound, true);
  assert.equal(panchangOffSeo.robots, "noindex, follow");

  // Flag on: renders page + index
  const panchangOnSeo = getSeoForRoute(
    "/panchang",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
    false,
    false,
    true,
  );
  assert.equal(panchangOnSeo.isNotFound, undefined);
  assert.equal(panchangOnSeo.robots, "index, follow");

  // SSR: flag off -> 404 page
  const panchangOffHtml = await render("/panchang", ORIGIN, SAMPLE_NOW_MS, false);
  assert.ok(panchangOffHtml.includes("This calendar route is not published"));
  assert.ok(!panchangOffHtml.includes("पञ्चाङ्ग"));

  // SSR: flag on -> panchang page
  const panchangOnHtml = await render(
    "/panchang",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    false,
    false,
    true,
  );
  assert.ok(panchangOnHtml.includes("पञ्चाङ्ग"));
  assert.ok(!panchangOnHtml.includes("This calendar route is not published"));
});

test("ads stay disabled unless both the flag and AdSense client ID are configured", async () => {
  assert.deepEqual(getAdSettings({}), { enabled: false, clientId: "" });
  assert.equal(getAdSettings({ ADS_ENABLED: "true" }).enabled, false);
  assert.equal(
    getAdSettings({ ADSENSE_CLIENT_ID: "ca-pub-test" }).enabled,
    false,
  );
  assert.deepEqual(
    getAdSettings({ ADS_ENABLED: "true", ADSENSE_CLIENT_ID: " ca-pub-test " }),
    { enabled: true, clientId: "ca-pub-test" },
  );
});

test("getAdSenseConfig returns disabled when no client ID", async () => {
  assert.deepEqual(getAdSenseConfig({}), {
    enabled: false,
    clientId: "",
    slotLeaderboard: "",
    slotRectangle: "",
  });
});

test("getAdSenseConfig reads slot IDs from env", async () => {
  assert.deepEqual(getAdSenseConfig({
    ADS_ENABLED: "true",
    ADSENSE_CLIENT_ID: "ca-pub-12345",
    ADSENSE_SLOT_LEADERBOARD: "slot-lb",
    ADSENSE_SLOT_RECTANGLE: "slot-rec",
  }), {
    enabled: true,
    clientId: "ca-pub-12345",
    slotLeaderboard: "slot-lb",
    slotRectangle: "slot-rec",
  });
});

test("getAdSenseSlotId returns leaderboard and rectangle slots", async () => {
  assert.equal(getAdSenseSlotId("leaderboard", { ADSENSE_SLOT_LEADERBOARD: "lb-1" }), "lb-1");
  assert.equal(getAdSenseSlotId("rectangle", { ADSENSE_SLOT_RECTANGLE: "rec-1" }), "rec-1");
  assert.equal(getAdSenseSlotId("leaderboard", {}), "");
  assert.equal(getAdSenseSlotId("rectangle", {}), "");
});

test("AdSlot renders nothing when ads disabled", async () => {
  const html = await render("/", ORIGIN, SAMPLE_NOW_MS, false, false, "");
  assert.ok(!html.includes("adsbygoogle"), "AdSense script should not render when disabled");
});

test("AdSlot renders ins.adsbygoogle when ads enabled with client ID", async () => {
  const html = await render("/", ORIGIN, SAMPLE_NOW_MS, false, true, "ca-pub-test", "", false, false, false, "slot-lb", "slot-rec");
  assert.ok(html.includes('class="adsbygoogle"'), "AdSense ins element should render when enabled");
  assert.ok(html.includes('data-ad-client="ca-pub-test"'), "data-ad-client should be present");
});

test("women-only holiday entries are not classified as general public holidays", async () => {
  const restrictedHolidays = getHolidaysForYear(2083).filter(
    (holiday) => holiday.type === "women_only",
  );
  assert.deepEqual(
    restrictedHolidays.map((holiday) => holiday.nameEn),
    ["Haritalika Teej", "International Women’s Day"],
  );
  assert.ok(restrictedHolidays.every((holiday) => !holiday.isPublicHoliday));

  const holidaysPage = await render("/holidays/2083", ORIGIN, SAMPLE_NOW_MS);
  assert.ok(holidaysPage.includes("Women-only Holiday"));
});

test('indexable routes (core + 2082/2083 BS) emit robots "index, follow"', async () => {
  const indexableRoutes = [
    "/",
    "/aaja-ko-miti",
    "/date-converter",
    "/calendar/2082",
    "/calendar/2082/baisakh",
    "/holidays/2082",
    "/calendar/2083",
    "/calendar/2083/baisakh",
    "/holidays/2083",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];

  for (const route of indexableRoutes) {
    const seo = getSeoForRoute(route, ORIGIN, new Date(SAMPLE_NOW_MS), false);
    assert.equal(
      seo.robots,
      "index, follow",
      `Expected index, follow for ${route}`,
    );
    assert.ok(!seo.isNotFound, `Did not expect isNotFound for ${route}`);
  }
});

test('thin future years (2084 & 2085 BS) emit robots "noindex, follow"', async () => {
  const noindexRoutes = [
    "/calendar/2084",
    "/calendar/2084/baisakh",
    "/calendar/2084/chaitra",
    "/holidays/2084",
    "/calendar/2085",
    "/calendar/2085/kartik",
    "/holidays/2085",
  ];

  for (const route of noindexRoutes) {
    const seo = getSeoForRoute(route, ORIGIN, new Date(SAMPLE_NOW_MS), false);
    assert.equal(
      seo.robots,
      "noindex, follow",
      `Expected noindex, follow for ${route}`,
    );
    assert.ok(
      !seo.isNotFound,
      `Published thin year ${route} should still resolve as a valid browsable route`,
    );
  }
});

test('unknown routes emit robots "noindex, follow" and isNotFound=true', async () => {
  const seo = getSeoForRoute(
    "/calendar/2099",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
  );
  assert.equal(seo.robots, "noindex, follow");
  assert.equal(seo.isNotFound, true);
});

test("generateSitemapPaths includes 2082 & 2083 BS and excludes 2084 & 2085 BS", async () => {
  const paths = generateSitemapPaths();
  assert.ok(paths.includes("/"), "Sitemap should include /");
  assert.ok(
    paths.includes("/aaja-ko-miti"),
    "Sitemap should include /aaja-ko-miti",
  );
  assert.ok(
    paths.includes("/date-converter"),
    "Sitemap should include /date-converter",
  );
  assert.ok(
    paths.includes("/calendar/2082"),
    "Sitemap should include /calendar/2082",
  );
  assert.ok(
    paths.includes("/calendar/2083/baisakh"),
    "Sitemap should include /calendar/2083/baisakh",
  );
  assert.ok(
    paths.includes("/holidays/2083"),
    "Sitemap should include /holidays/2083",
  );

  const forbidden = paths.filter(
    (p) => p.includes("2084") || p.includes("2085"),
  );
  assert.deepEqual(
    forbidden,
    [],
    "Sitemap must not contain 2084 or 2085 BS URLs",
  );
});

test("SSR renderToString produces full body HTML (grid, holidays, FAQs) for all public routes", async () => {
  const textOnly = (html: string) =>
    html
      .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/<!--[\s\S]*?-->/g, "");

  const baisakhHtml = await render("/calendar/2083/baisakh", ORIGIN, SAMPLE_NOW_MS);
  const baisakhText = textOnly(baisakhHtml);
  assert.ok(
    baisakhText.includes("Baisakh 2083 Nepali Calendar"),
    "Missing H1 in Baisakh SSR HTML",
  );
  assert.ok(
    baisakhHtml.includes('role="grid"'),
    "Missing calendar grid role in Baisakh SSR HTML",
  );
  assert.ok(
    baisakhText.includes("Nepali New Year 2083"),
    "Missing holiday label in Baisakh SSR HTML",
  );
  assert.ok(
    baisakhText.includes("Frequently Asked Questions"),
    "Missing FAQs section in Baisakh SSR HTML",
  );
  assert.ok(
    baisakhText.includes("How many days are in Baisakh 2083 BS?"),
    "Missing FAQ question in Baisakh SSR HTML",
  );

  const holidaysText = textOnly(
    await render("/holidays/2083", ORIGIN, SAMPLE_NOW_MS),
  );
  assert.ok(
    holidaysText.includes("Vijaya Dashami"),
    "Missing holiday list in Holidays 2083 SSR HTML",
  );
  assert.ok(
    holidaysText.includes("Frequently Asked Questions"),
    "Missing FAQs in Holidays 2083 SSR HTML",
  );

  const homeHtml = await render("/", ORIGIN, SAMPLE_NOW_MS);
  const homeText = textOnly(homeHtml);
  assert.ok(
    homeText.includes("Nepali Calendar 2083 BS"),
    "Missing H1 in Home SSR HTML",
  );
  assert.ok(
    homeHtml.includes('role="grid"'),
    "Missing calendar grid in Home SSR HTML",
  );
  assert.ok(
    !homeText.includes("Advertisement"),
    "Ad placeholders should be hidden when ads are disabled",
  );

  const adsEnabledHtml = await render(
    "/",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    true,
    "ca-pub-test",
  );
  assert.ok(
    adsEnabledHtml.includes("Advertisement"),
    "Enabled ad slots should retain their reserved placeholder",
  );

  const todayText = textOnly(await render("/aaja-ko-miti", ORIGIN, SAMPLE_NOW_MS));
  assert.ok(
    todayText.includes("Aaja Ko Miti"),
    "Missing H1 in Aaja Ko Miti SSR HTML",
  );
  assert.ok(
    todayText.includes("Kartik 28, 2083 BS"),
    "Missing today BS date in Aaja Ko Miti SSR HTML",
  );

  const yearText = textOnly(await render("/calendar/2083", ORIGIN, SAMPLE_NOW_MS));
  assert.ok(
    yearText.includes("Nepali Calendar 2083 BS Overview"),
    "Missing H1 in Year 2083 SSR HTML",
  );
  assert.ok(
    yearText.includes("12. Chaitra"),
    "Missing 12th month in Year 2083 SSR HTML",
  );

  const converterText = textOnly(
    await render("/date-converter", ORIGIN, SAMPLE_NOW_MS),
  );
  assert.ok(
    converterText.includes("BS to AD &amp; AD to BS Date Converter"),
    "Missing H1 in Converter SSR HTML",
  );
  assert.ok(
    converterText.includes("1 Baisakh 2083"),
    "Missing reference table in Converter SSR HTML",
  );

  const converterToolRoutes = [
    ["/bs-date-difference", "BS Date Difference Calculator"],
    ["/bs-age-calculator", "BS Age Calculator"],
    ["/nepali-numbers", "Nepali Digit and Number-to-Words Converter"],
  ] as const;
  for (const [route, heading] of converterToolRoutes) {
    const toolHtml = await render(route, ORIGIN, SAMPLE_NOW_MS, false);
    const toolText = textOnly(toolHtml);
    assert.ok(
      toolText.includes('<h1 class="font-display') || toolText.includes(heading),
      `Missing H1 for ${route}`,
    );
    assert.ok(toolText.includes(heading), `Missing page heading for ${route}`);
  }

  const enabledToolHtml = await render(
    "/bs-date-difference",
    ORIGIN,
    SAMPLE_NOW_MS,
    false,
    false,
    "",
    "",
    true,
  );
  assert.ok(enabledToolHtml.includes("elapsed"));

  assert.ok(
    (await render("/nepali-numbers", ORIGIN, SAMPLE_NOW_MS)).includes(
      "Devanagari digits",
    ),
  );
});

test("static policy pages explain date verification, contact, privacy, and terms without false form claims", async () => {
  const about = await render("/about", ORIGIN, SAMPLE_NOW_MS);
  assert.ok(about.includes("How Dates Are Checked"));
  assert.ok(about.includes("1 Baisakh 2000 BS = 14 April 1943 AD"));
  assert.ok(about.includes("Asia/Kathmandu"));
  assert.ok(
    about.includes("Holiday records currently have empty source fields"),
  );

  const contact = await render("/contact", ORIGIN, SAMPLE_NOW_MS);
  assert.ok(contact.includes("mailto:utsavghimire34@gmail.com"));
  assert.ok(contact.includes("Response time is not guaranteed"));
  assert.ok(!contact.includes("Message recorded"));

  const privacy = await render("/privacy", ORIGIN, SAMPLE_NOW_MS);
  assert.ok(privacy.includes("Cookies and Advertising"));
  assert.ok(privacy.includes("does not currently provide user accounts or a contact form"));
  assert.ok(privacy.includes("Vercel Analytics"));
  assert.ok(privacy.includes("ADS_ENABLED=true"));

  const terms = await render("/terms", ORIGIN, SAMPLE_NOW_MS);
  assert.ok(terms.includes("general reference"));
  assert.ok(terms.includes("Verify Important Dates"));
  assert.ok(terms.includes("relevant official or qualified source"));
});

test("holiday listings include the reference disclaimer and avoid unsupported certainty claims", async () => {
  const holidayNote =
    "Holiday dates are for reference. Please confirm with official government notices.";
  const home = await render("/", ORIGIN, SAMPLE_NOW_MS);
  const holidays = await render("/holidays/2083", ORIGIN, SAMPLE_NOW_MS);
  const month = await render("/calendar/2083/baisakh", ORIGIN, SAMPLE_NOW_MS);

  assert.ok(home.includes(holidayNote));
  assert.ok(holidays.includes(holidayNote));
  assert.ok(month.includes(holidayNote));
  const holidaysText = holidays.replace(/<!--[\s\S]*?-->/g, "");
  assert.match(holidaysText, /Showing \d+ entries marked as public holidays/);
  assert.ok(!holidays.includes("gazetted"));
  assert.ok(!holidays.includes("Verified Bikram Sambat"));
});

test("Nepali Calendar Guide is consistently English regardless of locale context", async () => {
  const enSeo = getSeoForRoute(
    "/nepali-calendar-guide",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
    false,
    false,
    false,
    false,
    true,
    "en",
  );
  const neSeo = getSeoForRoute(
    "/nepali-calendar-guide",
    ORIGIN,
    new Date(SAMPLE_NOW_MS),
    false,
    false,
    false,
    false,
    false,
    true,
    "ne",
  );

  for (const seo of [enSeo, neSeo]) {
    assert.equal(seo.canonicalPath, "/nepali-calendar-guide");
    assert.equal(
      seo.title,
      "Nepali Calendar (Bikram Sambat): Complete Guide to BS Dates | MitiPatro",
    );
    assert.equal(
      seo.h1,
      "Complete Guide to the Nepali Calendar (Bikram Sambat)",
    );
    assert.equal(seo.breadcrumbs[0]?.name, "Home");
    assert.equal(seo.breadcrumbs[1]?.name, "Nepali Calendar Guide");
    assert.ok(seo.faqs.some((f) => f.question === "What is the Nepali calendar?"));
    assert.ok(!seo.faqs.some((f) => f.question.includes("नेपाली पात्रो के हो")));
    assert.ok(!seo.title.includes("नेपाली"));
  }

  const article = enSeo.jsonLd.find((s) => s["@type"] === "Article");
  const webPage = enSeo.jsonLd.find((s) => s["@type"] === "WebPage");
  assert.equal(article?.inLanguage, "en");
  assert.equal(webPage?.inLanguage, "en");
  assert.equal(neSeo.jsonLd.find((s) => s["@type"] === "Article")?.inLanguage, "en");
  assert.equal(neSeo.jsonLd.find((s) => s["@type"] === "WebPage")?.inLanguage, "en");
  const guideUrl = `${ORIGIN}/nepali-calendar-guide`;
  assert.equal(webPage?.['@id'], guideUrl);
  assert.deepEqual(article?.mainEntityOfPage, { '@type': 'WebPage', '@id': guideUrl });
  assert.equal(article?.url, guideUrl);
  assert.deepEqual(article?.publisher, { '@type': 'Organization', name: 'MitiPatro', url: ORIGIN });

  const html = await render("/nepali-calendar-guide", ORIGIN, SAMPLE_NOW_MS, false);
  assert.ok(html.includes("Complete Guide to the Nepali Calendar (Bikram Sambat)"));
  assert.ok(html.includes("What is the Nepali calendar?"));
  assert.ok(!html.includes("नेपाली पात्रो (बिक्रम संवत्) को पूर्ण मार्गदर्शन | MitiPatro"));
  assert.ok(!html.includes("बारम्बार सोधिने प्रश्नहरू"));
  assert.ok(!html.includes("BS देखि AD कन्भर्टर खोल्नुहोस्"));

  const template = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(template.includes('<html lang="en">'));
});


test("static and print WebPage schema nodes have stable @id and cleaned URLs", async () => {
  const about = getSeoForRoute("/about", ORIGIN, new Date(SAMPLE_NOW_MS), false);
  const webPage = about.jsonLd.find((s) => s["@type"] === "WebPage") as Record<string, unknown> | undefined;
  assert.equal(webPage?.["@id"], `${ORIGIN}/about`);
  assert.equal(webPage?.url, `${ORIGIN}/about`);
  assert.deepEqual(webPage?.isPartOf, { "@type": "WebSite", name: "MitiPatro", url: ORIGIN });
  assert.equal(about.jsonLd.filter((s) => s["@type"] === "WebPage").length, 1);

  const printSeo = getSeoForRoute("/print-nepali-calendar", ORIGIN, new Date(SAMPLE_NOW_MS), false);
  const printPage = printSeo.jsonLd.find((s) => s["@type"] === "WebPage") as Record<string, unknown> | undefined;
  assert.equal(printPage?.["@id"], `${ORIGIN}/print-nepali-calendar`);
  assert.equal(printPage?.url, `${ORIGIN}/print-nepali-calendar`);
  assert.deepEqual(printPage?.isPartOf, { "@type": "WebSite", name: "MitiPatro", url: ORIGIN });
});
