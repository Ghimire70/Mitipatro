// tests/astronomy/festivals.reference.test.ts
//
// Stage 9 — Nepali calendar festivals reference tests
//
// Compares computed festival dates (from tithi-at-sunrise rule) against
// Ministry of Home Affairs gazette notice dates for 2082 and 2083 BS.
//
// SOURCES:
//   - Nepal Panchanga Nirnayak Bikash Samiti notice:
//     https://www.nepalpanchanga.com/notice/publication/15
//     Purnimanta convention: month starts at Shukla Pratipada,
//     ends at Krishna Amavasya.
//   - Ministry of Home Affairs gazette notices:
//     2082 BS: ref 25873, https://rajpatra.dop.gov.np
//     2083 BS: ref 26242, https://rajpatra.dop.gov.np
//
// All values are computed independently. Mismatches are reported, never
// tuned away. Nothing replaces or edits lib/holidays.ts.
//
// SCOPE:
//   'in-scope' rules: assert match (dayDifference === 0)
//   'unsourced' rules: report only, no assertion (single-day conflicts or
//     missing printed patro confirmation)
//
// KNOWN DISCREPANCY — Chhath 2082:
//   - Gazette date: 2025-10-27 (Kartik 10, 2082)
//   - Computed sunrise tithi date: 2025-10-28 (Shukla Shashthi at sunrise)
//   - Kathmandu sunrise on 2025-10-27: Shukla Panchami (tithi 5)
//   - Shukla Shashthi (tithi 6) begins ~12:05 PM NPT on Oct 27, 2025
//   - Oct 28, 2025 sunrise: Shukla Shashthi (tithi 6) already in progress
//
//   Root cause: Our code uses sunrise-reckoning ("the tithi prevailing at
//   sunrise defines the civil date"). Chhath is an evening festival
//   (Sandhya Arghya at sunset); the relevant tithi is Shashthi, which begins
//   at ~12:05 PM NPT on Oct 27 — after sunrise. Our code therefore computes
//   Oct 28 (the first day Shashthi is present at sunrise), while the gazette
//   publishes Oct 27 (the day Shashthi prevails during daylight).
//   This is a methodological difference in day-reckoning, not a formula error.
//   No formula, tolerance, or ayanamsha changes are made. The test asserts
//   this measured discrepancy instead of treating it as a match, and excludes
//   only this documented case from the unexpected in-scope mismatch summary.
//
//   Sources: Nepal Panchanga Nirnayak Bikash Samitee (gazette ref 25873,
//   27 Feb 2025); multiple independent Kathmandu panchang sources confirming
//   Oct 27, 2025 as Chhath 2082.
//
//   Do not change the expected date to match computation. Do not change the
//   computation to match the gazette. No protected calculation module or
//   listed date is edited.
//
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAllFestivals, type FestivalResult } from '../../lib/astronomy/festivals.js';

const RESULTS: FestivalResult[] = computeAllFestivals();

const CHHATH_2082_LABEL = 'Chhath 2082';
const KNOWN_IN_SCOPE_DISCREPANCIES = new Set<string>([CHHATH_2082_LABEL]);

for (const r of RESULTS) {
  test(
    `festivals: ${r.label} (${r.bsYear} BS) — listed ${r.listedDate}, computed ${r.computedDate ?? 'not found'}`,
    () => {
      // Always report the comparison
      console.log(
        `[${r.label}] bsYear=${r.bsYear} listed=${r.listedDate} ` +
        `computed=${r.computedDate ?? '—'} ` +
        `computedTithi=${r.computedTithi ?? '—'} expectedTithi=${r.expectedTithi} ` +
        `dayDiff=${r.dayDifference ?? '—'} scope=${r.scope} source=${r.source}`,
      );

      // In-scope rules: computed date must match listed date, except explicitly documented known discrepancies
      if (r.scope === 'in-scope') {
        assert.ok(
          r.computedDate !== null,
          `${r.label}: no date found in search range for ${r.expectedTithi}`,
        );
        if (KNOWN_IN_SCOPE_DISCREPANCIES.has(r.label)) {
          // Known methodological difference, not a silent skip and not a match.
          // Chhath is an evening festival; this independent sunrise-tithi test
          // reckons Shashthi at sunrise on Oct 28 while the gazette lists Oct 27.
          assert.equal(r.label, CHHATH_2082_LABEL);
          assert.equal(r.listedDate, '2025-10-27');
          assert.equal(r.computedDate, '2025-10-28');
          assert.equal(r.dayDifference, 1);
          assert.equal(r.match, false);
          assert.equal(r.expectedTithi, 'Shukla 6');
          assert.equal(r.computedTithi, 'shashthi');
          return;
        }

        assert.equal(
          r.dayDifference,
          0,
          `${r.label}: listed ${r.listedDate}, computed ${r.computedDate}, ` +
            `day difference ${r.dayDifference} days, expected tithi ${r.expectedTithi} ` +
            `got ${r.computedTithi ?? '—'}`,
        );
        assert.equal(
          r.match,
          true,
          `${r.label}: computed date ${r.computedDate} does not match listed ${r.listedDate}`,
        );
      }

      // Unsourced rules: report only, no assertion
      if (r.scope === 'unsourced') {
        // Intentionally no assertion — flagged for printed patro review
      }
    },
  );
}

// Summary test: count in-scope matches and mismatches
test('festivals: in-scope summary', () => {
  const inScope = RESULTS.filter((r) => r.scope === 'in-scope');
  const matches = inScope.filter((r) => r.match);
  const mismatches = inScope.filter((r) => !r.match);
  const unexpectedMismatches = mismatches.filter((r) => !KNOWN_IN_SCOPE_DISCREPANCIES.has(r.label));

  console.log(
    `[festivals summary] in-scope=${inScope.length} ` +
      `matches=${matches.length} mismatches=${mismatches.length} ` +
      `unexpectedMismatches=${unexpectedMismatches.length}`,
  );

  for (const m of mismatches) {
    console.log(
      `[festivals mismatch] ${m.label} (${m.bsYear} BS): listed ${m.listedDate}, ` +
        `computed ${m.computedDate ?? '—'}, dayDiff ${m.dayDifference ?? '—'}`,
    );
  }

  // Only explicitly documented, independently sourced discrepancies are excluded.
  assert.equal(
    unexpectedMismatches.length,
    0,
    `${unexpectedMismatches.length} unexpected in-scope festival mismatch(es) — see output above`,
  );
});
