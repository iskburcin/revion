/**
 * ZARF Akustik interim logo geometry (Z0, see docs/brand/zarf-akustik.md §4).
 * Shared by the website header/footer and the admin login so both draw the same
 * mark. Geometric "ZARF" with an A without a crossbar, letter-spaced "AKUSTİK"
 * between thin rules. Module Z1 replaces this with the final vector master.
 */
export const brandWordmark = {
  viewBox: '0 0 128 58',
  /** Stroked letter outlines (stroke width `stroke`, bevel joins, butt caps). */
  letters: 'M4 6H28L4 34H28 M36 34L49 6L62 34 M71 34V6H83A8 8 0 0 1 83 22H71 M82 22L93 34 M104 34V6H124 M104 20H119',
  stroke: 5.5,
  /** Thin rules left and right of the sub-line: [x1, y1, x2, y2]. */
  rules: [
    [0, 51, 20, 51],
    [108, 51, 128, 51],
  ] as const,
  ruleStroke: 1,
  /** Literal capitals: CSS uppercase would turn a dotless/dotted i wrong in Turkish. */
  subline: { text: 'AKUSTİK', x: 64, y: 54.5, length: 80, size: 8.5 },
} as const;

/** Square app icon: off-white Z on anthracite with a bordeaux base rule (512×512). */
export const brandIcon = {
  viewBox: '0 0 512 512',
  background: '#1d1d1f',
  ink: '#f4f1ea',
  accent: '#8c1c2c',
  z: 'M150 140H362L150 352H362',
  zStroke: 46,
  rule: 'M150 412H362',
  ruleStroke: 14,
} as const;
