/**
 * Headless interface implementation to gather metrics from the simulation.
 *
 * This file is 100% AI generated.
 */

import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import type { ZoneId } from './areas/zone';
import { composeGameSession } from './orchestration/game-session-composer';
import type { GameStateSnapshot } from './orchestration/game-session-composer.types';
import { createTestFrameController } from './test/frame-controller';

const DT_MS = 100;
const OUTPUT_FILE_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'headless-sim-out.md',
);
const NUMBER_FORMATTER = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

type ShieldState = GameStateSnapshot['player']['shieldState'];
type WaveSnapshot = NonNullable<GameStateSnapshot['enemyWave']['currentWave']>;
type CurrencyTotals = Record<string, number>;

export interface BuyLogEntry {
  timeSec: number;
  deltaSec: number;
  id: string;
  tier: number;
  waveIndex: number | null;
  zoneId: ZoneId | null;
  cost: CurrencyTotals;
}

export interface ShieldEventLogEntry {
  timeSec: number;
  waveIndex: number | null;
  zoneId: ZoneId | null;
}

export interface ZoneStats {
  zoneId: ZoneId;
  durationSec: number;
  shareOfRunPct: number;
  currencyEarned: CurrencyTotals;
  shieldBreaks: number;
  fullReflects: number;
  upgradesBought: number;
}

export interface WaveStats {
  waveIndex: number;
  zoneId: ZoneId | null;
  enemies: string | null;
  durationSec: number;
  visits: number;
  avgVisitSec: number;
  currencyEarned: CurrencyTotals;
  shieldBreaks: number;
  fullReflects: number;
}

export interface SimulationResult {
  cleared: boolean;
  elapsedSec: number;
  clicksPerSec: number;
  maxMinutes: number;
  totalClicks: number;
  effectiveClicksPerSec: number;
  totalWaves: number;
  highestWaveIndex: number | null;
  retreats: number;
  shieldBreaks: number;
  shieldBreakLog: ShieldEventLogEntry[];
  fullReflects: number;
  shieldFullReflectLog: ShieldEventLogEntry[];
  shieldStateSeconds: Record<ShieldState, number>;
  shieldStatePct: Record<ShieldState, number>;
  initialCurrency: CurrencyTotals;
  totalCurrencyEarned: CurrencyTotals;
  totalCurrencySpent: CurrencyTotals;
  remainingCurrency: CurrencyTotals;
  buyLog: BuyLogEntry[];
  longestUpgradeWait: BuyLogEntry | null;
  postMaxTailSec: number | null;
  zoneStats: ZoneStats[];
  waveStats: WaveStats[];
}

interface ZoneAccumulator {
  zoneId: ZoneId;
  durationMs: number;
  currencyEarned: CurrencyTotals;
  shieldBreaks: number;
  fullReflects: number;
  upgradesBought: number;
}

interface WaveAccumulator {
  waveIndex: number;
  zoneId: ZoneId | null;
  enemies: string | null;
  durationMs: number;
  visits: number;
  currencyEarned: CurrencyTotals;
  shieldBreaks: number;
  fullReflects: number;
}

function toSeconds(timeMs: number): number {
  return Number((timeMs / 1000).toFixed(2));
}

function toPercent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

function formatNumber(value: number): string {
  return NUMBER_FORMATTER.format(value);
}

function formatDuration(totalSec: number): string {
  const roundedTenths = Math.round(totalSec * 10);
  const mins = Math.floor(roundedTenths / 600);
  const secs = (roundedTenths % 600) / 10;
  return mins > 0 ? `${mins}m ${secs.toFixed(1)}s` : `${secs.toFixed(1)}s`;
}

function formatCurrencyMap(totals: CurrencyTotals): string {
  const entries = Object.entries(totals);
  if (entries.length === 0) return '0';
  return entries
    .map(([currencyId, amount]) => `${formatNumber(amount)} ${currencyId}`)
    .join(', ');
}

function formatRateMap(
  totals: CurrencyTotals,
  durationSec: number,
  perMinute = false,
): string {
  if (durationSec <= 0) return '-';
  const entries = Object.entries(totals);
  if (entries.length === 0) return perMinute ? '0/min' : '0/s';
  const unit = perMinute ? 'min' : 's';
  const factor = perMinute ? 60 : 1;

  return entries
    .map(
      ([currencyId, amount]) =>
        `${((amount / durationSec) * factor).toFixed(2)} ${currencyId}/${unit}`,
    )
    .join(', ');
}

function formatWaveEnemies(wave: WaveSnapshot): string | null {
  if (wave.groups.length === 0) return null;
  return wave.groups
    .map((group) => `[${group.amount}x ${group.enemy.accronym}]`)
    .join(' ');
}

function captureWaveEnemies(
  map: Map<number, WaveAccumulator>,
  waveIndex: number,
  wave: WaveSnapshot | null,
): string | null {
  if (wave === null || map.get(waveIndex)?.enemies) return null;
  return formatWaveEnemies(wave);
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, '\\|');
}

function formatMarkdownTable(
  headers: string[],
  rows: string[][],
  alignRight: boolean[] = [],
): string {
  const escapedHeaders = headers.map(escapeMarkdownCell);
  const escapedRows = rows.map((row) =>
    headers.map((_, colIdx) => escapeMarkdownCell(row[colIdx] ?? '')),
  );

  // Enforce a minimum width of 4 so GFM alignment delimiters (`:---` / `---:`)
  // stay visually aligned in monospace terminals too.
  const widths = escapedHeaders.map((header, colIdx) =>
    Math.max(4, header.length, ...escapedRows.map((row) => (row[colIdx] ?? '').length)),
  );

  const formatCell = (value: string, colIdx: number) => {
    const width = widths[colIdx] ?? 4;
    return alignRight[colIdx] ? value.padStart(width) : value.padEnd(width);
  };

  const headerLine = `| ${escapedHeaders.map(formatCell).join(' | ')} |`;
  const separatorLine = `| ${widths
    .map((width, colIdx) =>
      alignRight[colIdx] ? `${'-'.repeat(width - 1)}:` : `:${'-'.repeat(width - 1)}`,
    )
    .join(' | ')} |`;
  const bodyLines = escapedRows.map(
    (row) =>
      `| ${escapedHeaders
        .map((_, colIdx) => formatCell(row[colIdx] ?? '', colIdx))
        .join(' | ')} |`,
  );

  return [headerLine, separatorLine, ...bodyLines].join('\n');
}

function formatEventTimestamps(entries: ShieldEventLogEntry[], perLine = 4): string {
  if (entries.length === 0) return 'None.';

  const items = entries.map((entry) => {
    const zone = entry.zoneId ?? 'unknown';
    const wave = entry.waveIndex !== null ? `#${entry.waveIndex}` : '#?';
    return `t=${entry.timeSec.toFixed(1)}s (${zone} ${wave})`;
  });

  const lines: string[] = [];
  for (let i = 0; i < items.length; i += perLine) {
    lines.push(`- ${items.slice(i, i + perLine).join(', ')}`);
  }
  return lines.join('\n');
}

/**
 * Extracts numeric currency balances from `snapshot.wallet`.
 * Assumes a flat `{ [currencyId]: number }` object; adjust here if `wallet`
 * nests balances (e.g. `wallet.balances`).
 */
function readCurrencyBalances(wallet: GameStateSnapshot['wallet']): CurrencyTotals {
  const balances: CurrencyTotals = {};
  for (const [currencyId, amount] of Object.entries(wallet)) {
    if (typeof amount === 'number' && Number.isFinite(amount)) {
      balances[currencyId] = amount;
    }
  }
  return balances;
}

function addCurrencyTotals(target: CurrencyTotals, delta: CurrencyTotals): void {
  for (const [currencyId, amount] of Object.entries(delta)) {
    if (amount === 0) continue;
    target[currencyId] = (target[currencyId] ?? 0) + amount;
  }
}

function computeCurrencyDiff(a: CurrencyTotals, b: CurrencyTotals): CurrencyTotals {
  const diff: CurrencyTotals = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const delta = (b[key] ?? 0) - (a[key] ?? 0);
    if (delta > 0) {
      diff[key] = delta;
    }
  }
  return diff;
}

function isRunCleared(snapshot: GameStateSnapshot): boolean {
  const { waves, currentWave, currentWaveIndex } = snapshot.enemyWave;
  if (waves.length === 0) return true;
  return currentWave === null && currentWaveIndex >= waves.length - 1;
}

function getOrCreateZoneAccumulator(
  map: Map<ZoneId, ZoneAccumulator>,
  zoneId: ZoneId,
): ZoneAccumulator {
  let acc = map.get(zoneId);
  if (!acc) {
    acc = {
      zoneId,
      durationMs: 0,
      currencyEarned: {},
      shieldBreaks: 0,
      fullReflects: 0,
      upgradesBought: 0,
    };
    map.set(zoneId, acc);
  }
  return acc;
}

function getOrCreateWaveAccumulator(
  map: Map<number, WaveAccumulator>,
  waveIndex: number,
  zoneId: ZoneId | null,
  enemies: string | null = null,
): WaveAccumulator {
  let acc = map.get(waveIndex);
  if (!acc) {
    acc = {
      waveIndex,
      zoneId,
      enemies,
      durationMs: 0,
      visits: 0,
      currencyEarned: {},
      shieldBreaks: 0,
      fullReflects: 0,
    };
    map.set(waveIndex, acc);
  } else {
    if (acc.zoneId === null && zoneId !== null) {
      acc.zoneId = zoneId;
    }
    if (acc.enemies === null && enemies !== null) {
      acc.enemies = enemies;
    }
  }
  return acc;
}

export function simulateRun({
  clicksPerSec = 2,
  maxMinutes = 30,
} = {}): SimulationResult {
  const frame = createTestFrameController();
  const { gameController, getGameStateSnapshot } = composeGameSession({
    requestFrame: frame.requestFrame,
    cancelFrame: frame.cancelFrame,
  });

  gameController.startSimulation();
  frame.stepFrame(0); // primes LoopController (hasTicked = true)

  const maxMs = maxMinutes * 60_000;
  let now = 0;
  let clickAccMs = 0;
  let totalClicks = 0;
  let cleared = false;

  let prevSnapshot = getGameStateSnapshot();
  let prevWallet = readCurrencyBalances(prevSnapshot.wallet);
  const initialCurrency: CurrencyTotals = { ...prevWallet };
  const totalCurrencyEarned: CurrencyTotals = {};
  const totalCurrencySpent: CurrencyTotals = {};

  let lastKnownZoneId: ZoneId | null =
    prevSnapshot.enemyWave.currentWave?.zoneId ?? null;
  let lastActiveWaveIndex: number | null =
    prevSnapshot.enemyWave.currentWave !== null
      ? prevSnapshot.enemyWave.currentWaveIndex
      : null;
  let lastVisitedWaveIndex: number | null = null;
  let highestWaveIndex: number | null = lastActiveWaveIndex;
  let retreats = 0;

  let wasBroken = prevSnapshot.player.shieldState === 'broken';
  let wasFullReflect = prevSnapshot.player.shieldState === 'full-reflect';
  let lastBuyTimeMs = 0;

  const buyLog: BuyLogEntry[] = [];
  const shieldBreakLog: ShieldEventLogEntry[] = [];
  const shieldFullReflectLog: ShieldEventLogEntry[] = [];
  const shieldStateMs: Record<ShieldState, number> = {
    whole: 0,
    'full-reflect': 0,
    broken: 0,
  };
  const zoneAccMap = new Map<ZoneId, ZoneAccumulator>();
  const waveAccMap = new Map<number, WaveAccumulator>();

  while (now < maxMs) {
    clickAccMs += clicksPerSec * DT_MS;
    while (clickAccMs >= 1000) {
      gameController.dispatchPlayerAction({ action: 'click-on-shield' });
      totalClicks++;
      clickAccMs -= 1000;
    }

    now += DT_MS;
    frame.stepFrame(now);

    const snapshot = getGameStateSnapshot();
    const walletAfterStep = readCurrencyBalances(snapshot.wallet);
    const earnedThisTick = computeCurrencyDiff(prevWallet, walletAfterStep);

    const prevWave = prevSnapshot.enemyWave.currentWave;
    const currentWave = snapshot.enemyWave.currentWave;

    // Attribute time and currency to the wave active before this step so
    // clearing-tick payouts stay attached to the wave that generated them.
    const attributedWaveIndex =
      prevWave !== null
        ? prevSnapshot.enemyWave.currentWaveIndex
        : (lastActiveWaveIndex ??
          (currentWave !== null ? snapshot.enemyWave.currentWaveIndex : null));
    const attributedZoneId =
      prevWave?.zoneId ?? lastKnownZoneId ?? currentWave?.zoneId ?? null;

    // Attribute live shield events to the active wave when present.
    const eventWaveIndex =
      currentWave !== null ? snapshot.enemyWave.currentWaveIndex : attributedWaveIndex;
    const eventZoneId = currentWave?.zoneId ?? attributedZoneId;

    if (currentWave !== null) {
      const waveIdx = snapshot.enemyWave.currentWaveIndex;
      if (waveIdx !== lastVisitedWaveIndex) {
        const waveAcc = getOrCreateWaveAccumulator(
          waveAccMap,
          waveIdx,
          currentWave.zoneId,
          captureWaveEnemies(waveAccMap, waveIdx, currentWave),
        );
        waveAcc.visits++;
        if (lastVisitedWaveIndex !== null && waveIdx < lastVisitedWaveIndex) {
          retreats++;
        }
        lastVisitedWaveIndex = waveIdx;
      }
      if (highestWaveIndex === null || waveIdx > highestWaveIndex) {
        highestWaveIndex = waveIdx;
      }
    }

    if (attributedZoneId !== null) {
      const zoneAcc = getOrCreateZoneAccumulator(zoneAccMap, attributedZoneId);
      zoneAcc.durationMs += DT_MS;
      addCurrencyTotals(zoneAcc.currencyEarned, earnedThisTick);
    }

    if (attributedWaveIndex !== null) {
      const waveForAttribution =
        prevWave !== null
          ? prevWave
          : attributedWaveIndex === snapshot.enemyWave.currentWaveIndex
            ? currentWave
            : null;
      const waveAcc = getOrCreateWaveAccumulator(
        waveAccMap,
        attributedWaveIndex,
        attributedZoneId,
        captureWaveEnemies(waveAccMap, attributedWaveIndex, waveForAttribution),
      );
      waveAcc.durationMs += DT_MS;
      addCurrencyTotals(waveAcc.currencyEarned, earnedThisTick);
    }

    addCurrencyTotals(totalCurrencyEarned, earnedThisTick);

    const shieldState = snapshot.player.shieldState;
    shieldStateMs[shieldState] += DT_MS;

    const isBroken = shieldState === 'broken';
    if (isBroken && !wasBroken) {
      shieldBreakLog.push({
        timeSec: toSeconds(now),
        waveIndex: eventWaveIndex,
        zoneId: eventZoneId,
      });
      if (eventZoneId !== null) {
        getOrCreateZoneAccumulator(zoneAccMap, eventZoneId).shieldBreaks++;
      }
      if (eventWaveIndex !== null) {
        getOrCreateWaveAccumulator(waveAccMap, eventWaveIndex, eventZoneId)
          .shieldBreaks++;
      }
    }
    wasBroken = isBroken;

    const isFullReflect = shieldState === 'full-reflect';
    if (isFullReflect && !wasFullReflect) {
      shieldFullReflectLog.push({
        timeSec: toSeconds(now),
        waveIndex: eventWaveIndex,
        zoneId: eventZoneId,
      });
      if (eventZoneId !== null) {
        getOrCreateZoneAccumulator(zoneAccMap, eventZoneId).fullReflects++;
      }
      if (eventWaveIndex !== null) {
        getOrCreateWaveAccumulator(waveAccMap, eventWaveIndex, eventZoneId)
          .fullReflects++;
      }
    }
    wasFullReflect = isFullReflect;

    // Re-read the shop after each purchase so stale `affordable` items never
    // trigger false buyLog entries when funds run out mid-tick.
    const failedIdsThisTick = new Set<string>();
    while (true) {
      const beforeBuySnapshot = getGameStateSnapshot();
      const candidate = beforeBuySnapshot.upgradeShop.find(
        (item) => item.status === 'affordable' && !failedIdsThisTick.has(item.id),
      );
      if (!candidate) break;

      const prevTier = candidate.boughtTier;
      const beforeBuyWallet = readCurrencyBalances(beforeBuySnapshot.wallet);

      gameController.buyUpgrade(candidate.id);

      const afterBuySnapshot = getGameStateSnapshot();
      const updatedItem = afterBuySnapshot.upgradeShop.find(
        (item) => item.id === candidate.id,
      );
      const boughtSucceeded =
        updatedItem !== undefined &&
        (updatedItem.status === 'maxed' ||
          ('boughtTier' in updatedItem && updatedItem.boughtTier > prevTier));

      if (!boughtSucceeded) {
        failedIdsThisTick.add(candidate.id);
        continue;
      }

      const afterBuyWallet = readCurrencyBalances(afterBuySnapshot.wallet);
      const cost = computeCurrencyDiff(afterBuyWallet, beforeBuyWallet);
      addCurrencyTotals(totalCurrencySpent, cost);

      if (eventZoneId !== null) {
        getOrCreateZoneAccumulator(zoneAccMap, eventZoneId).upgradesBought++;
      }

      buyLog.push({
        timeSec: toSeconds(now),
        deltaSec: toSeconds(now - lastBuyTimeMs),
        id: candidate.id,
        tier: prevTier + 1,
        waveIndex: eventWaveIndex,
        zoneId: eventZoneId,
        cost,
      });
      lastBuyTimeMs = now;
    }

    prevSnapshot = getGameStateSnapshot();
    prevWallet = readCurrencyBalances(prevSnapshot.wallet);
    if (currentWave !== null) {
      lastKnownZoneId = currentWave.zoneId;
      lastActiveWaveIndex = snapshot.enemyWave.currentWaveIndex;
    }

    if (isRunCleared(snapshot)) {
      cleared = true;
      break;
    }
  }

  const finalSnapshot = getGameStateSnapshot();
  const totalWaves = finalSnapshot.enemyWave.waves.length;
  const remainingCurrency = readCurrencyBalances(finalSnapshot.wallet);
  gameController.stopSimulation();

  const elapsedSec = toSeconds(now);
  const longestUpgradeWait = buyLog.reduce<BuyLogEntry | null>(
    (longest, entry) =>
      longest === null || entry.deltaSec > longest.deltaSec ? entry : longest,
    null,
  );
  const postMaxTailSec = buyLog.length > 0 ? toSeconds(now - lastBuyTimeMs) : null;

  const zoneStats: ZoneStats[] = Array.from(zoneAccMap.values()).map((acc) => ({
    zoneId: acc.zoneId,
    durationSec: toSeconds(acc.durationMs),
    shareOfRunPct: toPercent(acc.durationMs, now),
    currencyEarned: acc.currencyEarned,
    shieldBreaks: acc.shieldBreaks,
    fullReflects: acc.fullReflects,
    upgradesBought: acc.upgradesBought,
  }));

  const waveStats: WaveStats[] = Array.from(waveAccMap.values())
    .sort((a, b) => a.waveIndex - b.waveIndex)
    .map((acc) => {
      const durationSec = toSeconds(acc.durationMs);
      return {
        waveIndex: acc.waveIndex,
        zoneId: acc.zoneId,
        enemies: acc.enemies,
        durationSec,
        visits: acc.visits,
        avgVisitSec:
          acc.visits > 0 ? toSeconds(acc.durationMs / acc.visits) : durationSec,
        currencyEarned: acc.currencyEarned,
        shieldBreaks: acc.shieldBreaks,
        fullReflects: acc.fullReflects,
      };
    });

  return {
    cleared,
    elapsedSec,
    clicksPerSec,
    maxMinutes,
    totalClicks,
    effectiveClicksPerSec:
      elapsedSec > 0 ? Number((totalClicks / elapsedSec).toFixed(2)) : 0,
    totalWaves,
    highestWaveIndex,
    retreats,
    shieldBreaks: shieldBreakLog.length,
    shieldBreakLog,
    fullReflects: shieldFullReflectLog.length,
    shieldFullReflectLog,
    shieldStateSeconds: {
      whole: toSeconds(shieldStateMs.whole),
      'full-reflect': toSeconds(shieldStateMs['full-reflect']),
      broken: toSeconds(shieldStateMs.broken),
    },
    shieldStatePct: {
      whole: toPercent(shieldStateMs.whole, now),
      'full-reflect': toPercent(shieldStateMs['full-reflect'], now),
      broken: toPercent(shieldStateMs.broken, now),
    },
    initialCurrency,
    totalCurrencyEarned,
    totalCurrencySpent,
    remainingCurrency,
    buyLog,
    longestUpgradeWait,
    postMaxTailSec,
    zoneStats,
    waveStats,
  };
}

function formatComparisonMarkdown(results: SimulationResult[]): string {
  const rows = results.map((r) => {
    const wavesReached = r.highestWaveIndex !== null ? r.highestWaveIndex + 1 : 0;
    return [
      String(r.clicksPerSec),
      r.cleared ? 'CLEARED' : 'TIMEOUT',
      formatDuration(r.elapsedSec),
      `${r.cleared ? r.totalWaves : wavesReached}/${r.totalWaves}`,
      formatCurrencyMap(r.totalCurrencyEarned),
      formatRateMap(r.totalCurrencyEarned, r.elapsedSec),
      String(r.shieldBreaks),
      String(r.retreats),
      `${r.shieldStatePct['full-reflect'].toFixed(1)}%`,
      `${r.shieldStatePct.broken.toFixed(1)}%`,
      r.postMaxTailSec !== null ? formatDuration(r.postMaxTailSec) : '-',
    ];
  });

  return [
    '## Profile Comparison',
    '',
    formatMarkdownTable(
      [
        'CPS',
        'Status',
        'Time',
        'Waves',
        'Earned',
        'Rate/s',
        'Breaks',
        'Retreats',
        'FullRef%',
        'Broken%',
        'DeadTail',
      ],
      rows,
      [true, false, true, true, true, true, true, true, true, true, true],
    ),
  ].join('\n');
}

function formatRunMarkdown(result: SimulationResult): string {
  const status = result.cleared ? 'CLEARED' : 'TIMED OUT';
  const wavesReached =
    result.highestWaveIndex !== null ? result.highestWaveIndex + 1 : 0;
  const waveProgress = result.cleared
    ? `${result.totalWaves}/${result.totalWaves} waves`
    : `reached ${wavesReached}/${result.totalWaves} waves`;

  const longestWaitLabel = result.longestUpgradeWait
    ? `${result.longestUpgradeWait.deltaSec.toFixed(1)}s (${result.longestUpgradeWait.id} T${result.longestUpgradeWait.tier})`
    : '-';
  const tailLabel =
    result.postMaxTailSec !== null
      ? `${formatDuration(result.postMaxTailSec)} (${result.postMaxTailSec.toFixed(1)}s)`
      : '-';

  const hasInitialCurrency = Object.values(result.initialCurrency).some(
    (amount) => amount !== 0,
  );
  const economySummary = hasInitialCurrency
    ? `initial ${formatCurrencyMap(result.initialCurrency)} | earned ${formatCurrencyMap(result.totalCurrencyEarned)} | spent ${formatCurrencyMap(result.totalCurrencySpent)} | remaining ${formatCurrencyMap(result.remainingCurrency)}`
    : `earned ${formatCurrencyMap(result.totalCurrencyEarned)} | spent ${formatCurrencyMap(result.totalCurrencySpent)} | remaining ${formatCurrencyMap(result.remainingCurrency)}`;

  const sections: string[] = [
    `## ${result.clicksPerSec} clicks/s — ${status} (${formatDuration(result.elapsedSec)})`,
    '',
    '### Summary',
    '',
    `- **Outcome:** ${status} (${waveProgress})`,
    `- **Clicks:** ${formatNumber(result.totalClicks)} total (${result.effectiveClicksPerSec.toFixed(2)} eff./s)`,
    `- **Combat:** ${result.shieldBreaks} shield breaks | ${result.retreats} retreats | ${result.fullReflects} full reflects`,
    `- **Shield Uptime:** whole ${result.shieldStatePct.whole.toFixed(1)}% (${result.shieldStateSeconds.whole.toFixed(1)}s) | full-reflect ${result.shieldStatePct['full-reflect'].toFixed(1)}% (${result.shieldStateSeconds['full-reflect'].toFixed(1)}s) | broken ${result.shieldStatePct.broken.toFixed(1)}% (${result.shieldStateSeconds.broken.toFixed(1)}s)`,
    `- **Buy Pacing:** ${result.buyLog.length} buys | longest wait ${longestWaitLabel} | post-max tail ${tailLabel}`,
    `- **Economy:** ${economySummary}`,
    `- **Earn Rate:** ${formatRateMap(result.totalCurrencyEarned, result.elapsedSec)} (${formatRateMap(result.totalCurrencyEarned, result.elapsedSec, true)})`,
    '',
    '### By Zone',
    '',
    result.zoneStats.length > 0
      ? formatMarkdownTable(
          ['Zone', 'Time', '% Run', 'Earned', 'Rate/s', 'Breaks', 'FullRef', 'Buys'],
          result.zoneStats.map((z) => [
            z.zoneId,
            formatDuration(z.durationSec),
            `${z.shareOfRunPct.toFixed(1)}%`,
            formatCurrencyMap(z.currencyEarned),
            formatRateMap(z.currencyEarned, z.durationSec),
            String(z.shieldBreaks),
            String(z.fullReflects),
            String(z.upgradesBought),
          ]),
          [false, true, true, true, true, true, true, true],
        )
      : 'None.',
    '',
    '### By Wave',
    '',
    result.waveStats.length > 0
      ? formatMarkdownTable(
          [
            'Idx',
            'Zone',
            'Enemies',
            'Time',
            'Visits',
            'Avg/Visit',
            'Earned',
            'Breaks',
            'FullRef',
          ],
          result.waveStats.map((w) => [
            String(w.waveIndex),
            w.zoneId ?? '-',
            w.enemies ?? '-',
            formatDuration(w.durationSec),
            String(w.visits),
            formatDuration(w.avgVisitSec),
            formatCurrencyMap(w.currencyEarned),
            String(w.shieldBreaks),
            String(w.fullReflects),
          ]),
          [true, false, false, true, true, true, true, true, true],
        )
      : 'None.',
    '',
    '### Upgrade Purchases',
    '',
    result.buyLog.length > 0
      ? formatMarkdownTable(
          ['#', 'Time', '+Delta', 'Upgrade', 'Tier', 'Cost', 'Where'],
          result.buyLog.map((b, index) => [
            String(index + 1),
            formatDuration(b.timeSec),
            `+${b.deltaSec.toFixed(1)}s`,
            b.id,
            `T${b.tier}`,
            formatCurrencyMap(b.cost),
            `${b.zoneId ?? '-'} ${b.waveIndex !== null ? `#${b.waveIndex}` : '#?'}`,
          ]),
          [true, true, true, false, false, true, false],
        )
      : 'None.',
    '',
    `### Shield Breaks (${result.shieldBreaks})`,
    '',
    formatEventTimestamps(result.shieldBreakLog),
    '',
    `### Full Reflects (${result.fullReflects})`,
    '',
    formatEventTimestamps(result.shieldFullReflectLog),
  ];

  return sections.join('\n');
}

function buildMarkdownReport(results: SimulationResult[]): string {
  const sortedRuns = [...results].sort((a, b) => a.clicksPerSec - b.clicksPerSec);
  const profiles = sortedRuns.map((r) => r.clicksPerSec).join(', ');
  const maxDurations = Array.from(
    new Set(sortedRuns.map((r) => formatDuration(r.maxMinutes * 60))),
  ).join(', ');

  const header = [
    '# Headless Simulation Report',
    '',
    `- **Generated:** ${new Date().toISOString()}`,
    `- **Profiles:** ${profiles} clicks/s`,
    `- **Max Duration:** ${maxDurations}`,
    `- **Tick Step:** ${DT_MS}ms`,
  ].join('\n');

  const parts = [
    header,
    formatComparisonMarkdown(sortedRuns),
    ...sortedRuns.map(formatRunMarkdown),
  ];

  return parts.join('\n\n---\n\n');
}

function writeMarkdownReport(markdown: string): string {
  writeFileSync(OUTPUT_FILE_PATH, `${markdown}\n`, 'utf8');
  return OUTPUT_FILE_PATH;
}

describe('Headless Simulation', () => {
  const results: SimulationResult[] = [];

  it.each([
    { clicksPerSec: 0 },
    { clicksPerSec: 1 },
    { clicksPerSec: 2 },
    { clicksPerSec: 4 },
    { clicksPerSec: 6 },
  ])('runs with $clicksPerSec clicks per second', ({ clicksPerSec }) => {
    const result = simulateRun({ clicksPerSec, maxMinutes: 30 });
    results.push(result);

    expect(true).toBe(true);
  });

  afterAll(() => {
    if (results.length > 0) {
      const markdown = buildMarkdownReport(results);
      const outputPath = writeMarkdownReport(markdown);
      console.log(`Markdown output written to ${outputPath}\n`);
    }
  });
});
