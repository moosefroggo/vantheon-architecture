import {
  entityId,
  entityReference,
  isoTimestamp,
  revisionToken,
  schemaVersion,
} from "@/domain/identity";
import type { ActorReference, EntityId } from "@/domain/identity";

import { hashStrategy } from "./hash";
import type {
  BenchmarkObservationRecord,
  DecisionRecord,
  DraftCheckpointRecord,
  EvaluationEventRecord,
  EvaluationRecord,
  FillRecord,
  OrderRecord,
  PortfolioAccountSnapshotRecord,
  PortfolioRunRecord,
  PositionRecord,
  SourceArtifactRecord,
  StructuredStrategy,
  WorkspaceScenario,
} from "./types";

export const WORKSPACE_DEMO_SEED_VERSION = 8;
export const WORKSPACE_DEMO_SCHEMA_VERSION = schemaVersion(
  "workspace-demo-scenario/v7"
);
const STRATEGY_SCHEMA_VERSION = schemaVersion("structured-strategy/v1");
const SEEDED_AT = isoTimestamp("2026-07-15T17:37:00.000Z");

export const WORKSPACE_DEMO_IDS = {
  scenario: entityId("workspace-scenario", "scenario_workspace_demo"),
  user: entityId("user", "user_demo_founder"),
  spyBenchmark: entityId("benchmark", "benchmark_spy_total_return"),
  mara: {
    champion: entityId("champion", "champion_mara"),
    lineage: entityId("strategy-lineage", "lineage_mara"),
    draftV1: entityId("draft", "draft_mara_v1"),
    checkpointV11: entityId("draft-checkpoint", "checkpoint_mara_v1_1"),
    draftV10: entityId("draft", "draft_mara_v10"),
    checkpointV101: entityId("draft-checkpoint", "checkpoint_mara_v10_1"),
    checkpointV102: entityId("draft-checkpoint", "checkpoint_mara_v10_2"),
    checkpointV12: entityId("draft-checkpoint", "checkpoint_mara_v10_2"),
    benchmark: entityId("benchmark", "benchmark_spy_total_return"),
    evaluation: entityId("evaluation", "evaluation_mara_v10_2"),
    source: entityId("source-artifact", "source_mara_2026_06_30"),
  },
  iris: {
    champion: entityId("champion", "champion_iris"),
    lineage: entityId("strategy-lineage", "lineage_iris"),
    draftV1: entityId("draft", "draft_iris_v1"),
    draftV2: entityId("draft", "draft_iris_v2"),
    checkpointV11: entityId("draft-checkpoint", "checkpoint_iris_v1_1"),
    checkpointV20: entityId("draft-checkpoint", "checkpoint_iris_v2_1"),
    strategyV1: entityId("immutable-strategy", "strategy_iris_v1"),
    portfolio: entityId("paper-portfolio", "portfolio_iris_income"),
    deployment: entityId("deployment", "deployment_iris_income_v1"),
    schedule: entityId("schedule", "schedule_iris_monthly_v1"),
    benchmark: entityId("benchmark", "benchmark_spy_total_return"),
    evaluation: entityId("evaluation", "evaluation_iris_v1_1"),
    source: entityId("source-artifact", "source_iris_2026_01_15"),
    launchAccountSnapshot: entityId(
      "portfolio-account-snapshot",
      "account_iris_launch"
    ),
    currentAccountSnapshot: entityId(
      "portfolio-account-snapshot",
      "account_iris_2026_07"
    ),
  },
} as const;

export async function createWorkspaceDemoSeed(): Promise<WorkspaceScenario> {
  const actor = entityReference("user", WORKSPACE_DEMO_IDS.user);
  const maraV101 = createMaraStrategy(10, "Lower-volatility momentum");
  const maraV102 = createMaraStrategy(8, "Lower-volatility momentum");
  const irisV11 = createIrisStrategy();
  const [maraV101Hash, maraV102Hash, irisV11Hash] = await Promise.all([
    hashStrategy(maraV101),
    hashStrategy(maraV102),
    hashStrategy(irisV11),
  ]);
  const maraHistory = await createMaraHistory(actor);
  const maraCurrentCheckpoints: DraftCheckpointRecord[] = [
    {
      id: WORKSPACE_DEMO_IDS.mara.checkpointV101,
      championId: WORKSPACE_DEMO_IDS.mara.champion,
      draftId: WORKSPACE_DEMO_IDS.mara.draftV10,
      generation: 10,
      ordinal: 1,
      label: "V10.1",
      origin: { kind: "initial" },
      strategy: maraV101,
      strategyHash: maraV101Hash,
      createdBy: actor,
      createdAt: isoTimestamp("2026-07-14T19:51:00.000Z"),
      revision: revision(1),
    },
    {
      id: WORKSPACE_DEMO_IDS.mara.checkpointV102,
      championId: WORKSPACE_DEMO_IDS.mara.champion,
      draftId: WORKSPACE_DEMO_IDS.mara.draftV10,
      generation: 10,
      ordinal: 2,
      label: "V10.2",
      previousCheckpointId: WORKSPACE_DEMO_IDS.mara.checkpointV101,
      origin: { kind: "initial" },
      strategy: maraV102,
      strategyHash: maraV102Hash,
      createdBy: actor,
      createdAt: isoTimestamp("2026-07-14T20:20:00.000Z"),
      revision: revision(1),
    },
  ];

  const irisCheckpointV11: DraftCheckpointRecord = {
    id: WORKSPACE_DEMO_IDS.iris.checkpointV11,
    championId: WORKSPACE_DEMO_IDS.iris.champion,
    draftId: WORKSPACE_DEMO_IDS.iris.draftV1,
    generation: 1,
    ordinal: 1,
    label: "V1.1",
    origin: { kind: "initial" },
    strategy: irisV11,
    strategyHash: irisV11Hash,
    createdBy: actor,
    createdAt: isoTimestamp("2026-01-15T21:35:00.000Z"),
    revision: revision(1),
  };
  const irisCheckpointV21: DraftCheckpointRecord = {
    id: WORKSPACE_DEMO_IDS.iris.checkpointV20,
    championId: WORKSPACE_DEMO_IDS.iris.champion,
    draftId: WORKSPACE_DEMO_IDS.iris.draftV2,
    generation: 2,
    ordinal: 1,
    label: "V2.1",
    origin: {
      kind: "inherited",
      sourceStrategyId: WORKSPACE_DEMO_IDS.iris.strategyV1,
    },
    strategy: structuredClone(irisV11),
    strategyHash: irisV11Hash,
    createdBy: actor,
    createdAt: isoTimestamp("2026-01-16T14:00:00.000Z"),
    revision: revision(1),
  };
  const sourceArtifacts = [
    {
      id: WORKSPACE_DEMO_IDS.mara.source,
      provider: "Demo consolidated market data",
      dataset: "U.S. large-cap total-return history",
      asOf: isoTimestamp("2026-06-30T20:00:00.000Z"),
      immutableLocator: "demo://market-data/mara/2026-06-30",
      revision: revision(1),
    },
    {
      id: WORKSPACE_DEMO_IDS.iris.source,
      provider: "Demo consolidated market data",
      dataset: "U.S. quality and dividend history",
      asOf: isoTimestamp("2026-01-15T21:00:00.000Z"),
      immutableLocator: "demo://market-data/iris/2026-01-15",
      revision: revision(1),
    },
  ] satisfies SourceArtifactRecord[];

  const { evaluations, events, decisions } = createSeedEvaluations({
    maraStrategy: maraV102,
    maraHash: maraV102Hash,
    irisStrategy: irisV11,
    irisHash: irisV11Hash,
  });
  const paperEvidence = createIrisMonthlyEvidence();

  return {
    id: WORKSPACE_DEMO_IDS.scenario,
    schemaVersion: WORKSPACE_DEMO_SCHEMA_VERSION,
    seedVersion: WORKSPACE_DEMO_SEED_VERSION,
    revision: revision(1),
    seededAt: SEEDED_AT,
    clock: SEEDED_AT,
    users: table([
      {
        id: WORKSPACE_DEMO_IDS.user,
        displayName: "Demo founder",
        revision: revision(1),
      },
    ]),
    champions: table([
      {
        id: WORKSPACE_DEMO_IDS.mara.champion,
        displayName: "Mara",
        initials: "MA",
        workspaceTitle: "Lower-volatility momentum",
        lineageId: WORKSPACE_DEMO_IDS.mara.lineage,
        currentDraftId: WORKSPACE_DEMO_IDS.mara.draftV10,
        revision: revision(1),
      },
      {
        id: WORKSPACE_DEMO_IDS.iris.champion,
        displayName: "Iris",
        initials: "IR",
        workspaceTitle: "Quality income compounders",
        lineageId: WORKSPACE_DEMO_IDS.iris.lineage,
        currentDraftId: WORKSPACE_DEMO_IDS.iris.draftV2,
        revision: revision(1),
      },
    ]),
    drafts: table([
      ...maraHistory.drafts,
      {
        id: WORKSPACE_DEMO_IDS.mara.draftV10,
        championId: WORKSPACE_DEMO_IDS.mara.champion,
        lineageId: WORKSPACE_DEMO_IDS.mara.lineage,
        generation: 10,
        status: "active",
        currentCheckpointId: WORKSPACE_DEMO_IDS.mara.checkpointV102,
        revision: revision(1),
        createdAt: isoTimestamp("2026-07-14T19:30:00.000Z"),
      },
      {
        id: WORKSPACE_DEMO_IDS.iris.draftV1,
        championId: WORKSPACE_DEMO_IDS.iris.champion,
        lineageId: WORKSPACE_DEMO_IDS.iris.lineage,
        generation: 1,
        status: "launched",
        currentCheckpointId: WORKSPACE_DEMO_IDS.iris.checkpointV11,
        revision: revision(2),
        createdAt: isoTimestamp("2026-01-10T15:00:00.000Z"),
      },
      {
        id: WORKSPACE_DEMO_IDS.iris.draftV2,
        championId: WORKSPACE_DEMO_IDS.iris.champion,
        lineageId: WORKSPACE_DEMO_IDS.iris.lineage,
        generation: 2,
        status: "active",
        currentCheckpointId: WORKSPACE_DEMO_IDS.iris.checkpointV20,
        revision: revision(1),
        createdAt: isoTimestamp("2026-01-16T14:00:00.000Z"),
      },
    ]),
    checkpoints: table([
      ...maraHistory.checkpoints,
      ...maraCurrentCheckpoints,
      irisCheckpointV11,
      irisCheckpointV21,
    ]),
    strategies: table([
      ...maraHistory.strategies,
      {
        id: WORKSPACE_DEMO_IDS.iris.strategyV1,
        championId: WORKSPACE_DEMO_IDS.iris.champion,
        lineageId: WORKSPACE_DEMO_IDS.iris.lineage,
        version: 1,
        label: "Strategy V1",
        sourceCheckpointId: WORKSPACE_DEMO_IDS.iris.checkpointV11,
        strategy: structuredClone(irisV11),
        strategyHash: irisV11Hash,
        createdAt: isoTimestamp("2026-01-16T14:00:00.000Z"),
        revision: revision(1),
      },
    ]),
    changeSets: {},
    evaluations: table(evaluations),
    evaluationEvents: table(events),
    sourceArtifacts: table(sourceArtifacts),
    decisions: table([...decisions, ...maraHistory.decisions, ...paperEvidence.decisions]),
    orders: table([...maraHistory.orders, ...paperEvidence.orders]),
    fills: table([...maraHistory.fills, ...paperEvidence.fills]),
    portfolios: table([
      ...maraHistory.portfolios,
      {
        id: WORKSPACE_DEMO_IDS.iris.portfolio,
        championId: WORKSPACE_DEMO_IDS.iris.champion,
        displayName: "Quality income compounders · Paper 1",
        strategyId: WORKSPACE_DEMO_IDS.iris.strategyV1,
        sourceCheckpointId: WORKSPACE_DEMO_IDS.iris.checkpointV11,
        deploymentId: WORKSPACE_DEMO_IDS.iris.deployment,
        scheduleId: WORKSPACE_DEMO_IDS.iris.schedule,
        benchmarkId: WORKSPACE_DEMO_IDS.iris.benchmark,
        currentAccountSnapshotId:
          WORKSPACE_DEMO_IDS.iris.currentAccountSnapshot,
        state: "active",
        simulatedCapital: 100_000,
        launchedAt: isoTimestamp("2026-01-16T14:00:00.000Z"),
        revision: revision(1),
      },
    ]),
    accountSnapshots: table([
      ...maraHistory.accountSnapshots,
      ...paperEvidence.accountSnapshots,
    ]),
    positions: table([...maraHistory.positions, ...paperEvidence.positions]),
    deployments: table([
      ...maraHistory.deployments,
      {
        id: WORKSPACE_DEMO_IDS.iris.deployment,
        portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
        strategyId: WORKSPACE_DEMO_IDS.iris.strategyV1,
        scheduleId: WORKSPACE_DEMO_IDS.iris.schedule,
        state: "active",
        startedAt: isoTimestamp("2026-01-16T14:00:00.000Z"),
        revision: revision(1),
      },
    ]),
    schedules: table([
      ...maraHistory.schedules,
      {
        id: WORKSPACE_DEMO_IDS.iris.schedule,
        portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
        definition: structuredClone(irisV11.schedule),
        effectiveFrom: isoTimestamp("2026-01-16T14:00:00.000Z"),
        nextRunAt: isoTimestamp("2026-08-03T20:15:00.000Z"),
        revision: revision(1),
      },
    ]),
    benchmarks: table([
      {
        id: WORKSPACE_DEMO_IDS.spyBenchmark,
        symbol: "SPY",
        displayName: "SPDR S&P 500 ETF Trust",
        methodology:
          "SPY total return normalized from each Paper portfolio launch.",
        revision: revision(1),
      },
    ]),
    benchmarkObservations: table([
      ...maraHistory.benchmarkObservations,
      ...paperEvidence.observations,
    ]),
    runs: table([...maraHistory.runs, ...paperEvidence.runs]),
    atlasExchanges: {},
    receipts: {},
  };
}

async function createMaraHistory(
  actor: ActorReference
) {
  const titles = [
    "Defensive quality",
    "Earnings revision leaders",
    "Dividend growth",
    "Cash-flow compounders",
    "Low-beta trend",
    "Healthcare quality",
    "Industrial momentum",
    "Small-cap profitability",
    "Balanced factor rotation",
  ] as const;
  const checkpointOrdinals = [1, 3, 2, 4, 2, 5, 3, 2, 4] as const;
  const launchedAtValues = [
    "2025-05-05T20:15:00.000Z",
    "2025-06-06T20:15:00.000Z",
    "2025-07-07T20:15:00.000Z",
    "2025-08-08T20:15:00.000Z",
    "2025-09-08T20:15:00.000Z",
    "2025-10-10T20:15:00.000Z",
    "2025-11-10T21:15:00.000Z",
    "2026-01-09T21:15:00.000Z",
    "2026-03-06T21:15:00.000Z",
  ] as const;
  const checkpointStrategies = titles.map((title, index) => {
    const finalMaximumPositions = 6 + ((index + 2) % 5);
    const checkpointCount = checkpointOrdinals[index];
    return Array.from({ length: checkpointCount }, (_, checkpointIndex) =>
      createMaraStrategy(
        finalMaximumPositions + checkpointCount - checkpointIndex - 1,
        title
      )
    );
  });
  const checkpointHashes = await Promise.all(
    checkpointStrategies.map((history) => Promise.all(history.map(hashStrategy)))
  );
  const strategies = checkpointStrategies.map((history) => history.at(-1)!);
  const hashes = checkpointHashes.map((history) => history.at(-1)!);
  const drafts: WorkspaceScenario["drafts"][string][] = [];
  const checkpoints: WorkspaceScenario["checkpoints"][string][] = [];
  const immutableStrategies: WorkspaceScenario["strategies"][string][] = [];
  const portfolios: WorkspaceScenario["portfolios"][string][] = [];
  const accountSnapshots: WorkspaceScenario["accountSnapshots"][string][] = [];
  const deployments: WorkspaceScenario["deployments"][string][] = [];
  const schedules: WorkspaceScenario["schedules"][string][] = [];
  const benchmarkObservations: WorkspaceScenario["benchmarkObservations"][string][] = [];
  const runs: PortfolioRunRecord[] = [];
  const decisions: DecisionRecord[] = [];
  const orders: OrderRecord[] = [];
  const fills: FillRecord[] = [];
  const positions: PositionRecord[] = [];

  titles.forEach((title, index) => {
    const version = index + 1;
    const ordinal = checkpointOrdinals[index];
    const draftId = version === 1
      ? WORKSPACE_DEMO_IDS.mara.draftV1
      : entityId("draft", `draft_mara_v${version}`);
    const checkpointIds = Array.from({ length: ordinal }, (_, checkpointIndex) => {
      const checkpointOrdinal = checkpointIndex + 1;
      return version === 1 && checkpointOrdinal === 1
        ? WORKSPACE_DEMO_IDS.mara.checkpointV11
        : entityId(
            "draft-checkpoint",
            `checkpoint_mara_v${version}_${checkpointOrdinal}`
          );
    });
    const checkpointId = checkpointIds.at(-1)!;
    const strategyId = entityId("immutable-strategy", `strategy_mara_v${version}`);
    const portfolioId = entityId("paper-portfolio", `portfolio_mara_v${version}`);
    const deploymentId = entityId("deployment", `deployment_mara_v${version}`);
    const scheduleId = entityId("schedule", `schedule_mara_v${version}`);
    const snapshotId = entityId(
      "portfolio-account-snapshot",
      `account_mara_v${version}`
    );
    const launchedAt = isoTimestamp(launchedAtValues[index]);
    const state = "active" as const;

    drafts.push({
      id: draftId,
      championId: WORKSPACE_DEMO_IDS.mara.champion,
      lineageId: WORKSPACE_DEMO_IDS.mara.lineage,
      generation: version,
      status: "launched",
      currentCheckpointId: checkpointId,
      revision: revision(2),
      createdAt: launchedAt,
    });
    checkpoints.push(
      ...checkpointIds.map((id, checkpointIndex) => {
        const checkpointOrdinal = checkpointIndex + 1;
        return {
          id,
          championId: WORKSPACE_DEMO_IDS.mara.champion,
          draftId,
          generation: version,
          ordinal: checkpointOrdinal,
          label: `V${version}.${checkpointOrdinal}`,
          ...(checkpointIndex > 0
            ? { previousCheckpointId: checkpointIds[checkpointIndex - 1] }
            : {}),
          origin: { kind: "initial" } as const,
          strategy: checkpointStrategies[index][checkpointIndex],
          strategyHash: checkpointHashes[index][checkpointIndex],
          createdBy: actor,
          createdAt: isoTimestamp(
            new Date(
              new Date(launchedAt).getTime() -
                (ordinal - checkpointOrdinal) * 60_000
            ).toISOString()
          ),
          revision: revision(1),
        };
      })
    );
    immutableStrategies.push({
      id: strategyId,
      championId: WORKSPACE_DEMO_IDS.mara.champion,
      lineageId: WORKSPACE_DEMO_IDS.mara.lineage,
      version,
      label: `Strategy V${version}`,
      sourceCheckpointId: checkpointId,
      strategy: structuredClone(strategies[index]),
      strategyHash: hashes[index],
      createdAt: launchedAt,
      revision: revision(1),
    });
    portfolios.push({
      id: portfolioId,
      championId: WORKSPACE_DEMO_IDS.mara.champion,
      displayName: `${title} · Paper`,
      strategyId,
      sourceCheckpointId: checkpointId,
      deploymentId,
      scheduleId,
      benchmarkId: WORKSPACE_DEMO_IDS.spyBenchmark,
      currentAccountSnapshotId: snapshotId,
      state,
      simulatedCapital: 100_000,
      launchedAt,
      revision: revision(1),
    });
    const evidence = createMaraPaperEvidence({
      version,
      title,
      launchedAt,
      portfolioId,
      deploymentId,
      scheduleId,
      strategyId,
      currentSnapshotId: snapshotId,
    });
    accountSnapshots.push(...evidence.accountSnapshots);
    runs.push(...evidence.runs);
    decisions.push(...evidence.decisions);
    orders.push(...evidence.orders);
    fills.push(...evidence.fills);
    positions.push(...evidence.positions);
    deployments.push({
      id: deploymentId,
      portfolioId,
      strategyId,
      scheduleId,
      state: "active",
      startedAt: launchedAt,
      revision: revision(1),
    });
    schedules.push({
      id: scheduleId,
      portfolioId,
      definition: structuredClone(strategies[index].schedule),
      effectiveFrom: launchedAt,
      nextRunAt: isoTimestamp("2026-07-17T20:15:00.000Z"),
      revision: revision(1),
    });
    benchmarkObservations.push(
      {
        id: entityId("benchmark-observation", `benchmark_mara_v${version}_launch`),
        benchmarkId: WORKSPACE_DEMO_IDS.spyBenchmark,
        portfolioId,
        observedAt: launchedAt,
        normalizedValue: 100_000,
        revision: revision(1),
      },
      ...evidence.observations
    );
  });

  return {
    drafts,
    checkpoints,
    strategies: immutableStrategies,
    portfolios,
    accountSnapshots,
    deployments,
    schedules,
    benchmarkObservations,
    runs,
    decisions,
    orders,
    fills,
    positions,
  };
}

const MARA_RUN_ANCHOR = Date.UTC(2026, 6, 10, 20, 15); // Friday; next run is 2026-07-17
const MARA_RUN_STEP_MS = 7 * 24 * 60 * 60 * 1000;

/** Deterministic PRNG so the demo looks identical on every load. */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random: () => number) {
  const u = Math.max(random(), 1e-9);
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** SPY index on the shared biweekly grid (index 0 = oldest). */
const SPY_GRID = (() => {
  const random = mulberry32(2026);
  const points: { at: number; level: number }[] = [];
  let level = 100;
  for (let step = 80; step >= 0; step -= 1) {
    level *= 1 + 0.0021 + gaussian(random) * 0.0108;
    points.push({ at: MARA_RUN_ANCHOR - step * MARA_RUN_STEP_MS, level });
  }
  return points;
})();

function spyLevelAt(timestamp: number) {
  let level = SPY_GRID[0].level;
  for (const point of SPY_GRID) {
    if (point.at <= timestamp) level = point.level;
  }
  return level;
}

const MARA_UNIVERSES: Record<string, readonly (readonly [string, string, number])[]> = {
  "Defensive quality": [["PG", "Procter & Gamble", 168], ["JNJ", "Johnson & Johnson", 157], ["KO", "Coca-Cola", 70], ["MCD", "McDonald's", 296], ["WMT", "Walmart", 84], ["COST", "Costco", 905], ["MRK", "Merck", 122], ["PEP", "PepsiCo", 150]],
  "Earnings revision leaders": [["NVDA", "NVIDIA", 118], ["AVGO", "Broadcom", 172], ["META", "Meta Platforms", 590], ["NFLX", "Netflix", 880], ["CRM", "Salesforce", 270], ["UBER", "Uber", 75], ["PANW", "Palo Alto Networks", 185], ["NOW", "ServiceNow", 980]],
  "Dividend growth": [["MSFT", "Microsoft", 420], ["AAPL", "Apple", 205], ["HD", "Home Depot", 372], ["ABBV", "AbbVie", 178], ["LOW", "Lowe's", 240], ["TXN", "Texas Instruments", 190], ["UNH", "UnitedHealth", 510], ["LIN", "Linde", 455]],
  "Cash-flow compounders": [["GOOGL", "Alphabet", 168], ["V", "Visa", 290], ["MA", "Mastercard", 495], ["ADBE", "Adobe", 470], ["ORLY", "O'Reilly Automotive", 1030], ["FICO", "Fair Isaac", 1790], ["SPGI", "S&P Global", 510], ["MCO", "Moody's", 480]],
  "Low-beta trend": [["WM", "Waste Management", 215], ["RSG", "Republic Services", 220], ["CME", "CME Group", 225], ["ICE", "Intercontinental Exchange", 150], ["DUK", "Duke Energy", 112], ["SO", "Southern Company", 88], ["AEP", "American Electric Power", 102], ["MMC", "Marsh McLennan", 215]],
  "Healthcare quality": [["LLY", "Eli Lilly", 800], ["ISRG", "Intuitive Surgical", 520], ["TMO", "Thermo Fisher", 560], ["DHR", "Danaher", 245], ["SYK", "Stryker", 370], ["VRTX", "Vertex", 455], ["ABT", "Abbott", 118], ["BSX", "Boston Scientific", 85]],
  "Industrial momentum": [["CAT", "Caterpillar", 365], ["GE", "GE Aerospace", 190], ["ETN", "Eaton", 330], ["PH", "Parker-Hannifin", 620], ["URI", "United Rentals", 720], ["DE", "Deere", 440], ["HON", "Honeywell", 215], ["RTX", "RTX", 130]],
  "Small-cap profitability": [["CASY", "Casey's General", 430], ["FIX", "Comfort Systems", 480], ["ONTO", "Onto Innovation", 140], ["LNTH", "Lantheus", 95], ["BMI", "Badger Meter", 205], ["ATKR", "Atkore", 78], ["AIT", "Applied Industrial", 245], ["EXPO", "Exponent", 85]],
  "Balanced factor rotation": [["SPGI", "S&P Global", 510], ["AMZN", "Amazon", 200], ["JPM", "JPMorgan Chase", 245], ["XOM", "Exxon Mobil", 112], ["BRK.B", "Berkshire Hathaway", 480], ["LMT", "Lockheed Martin", 470], ["ACN", "Accenture", 330], ["TJX", "TJX Companies", 125]],
};

/** Per-period edge over SPY by strategy version: some lead, some lag. */
const MARA_EDGE = [0.00105, -0.0006, 0.0004, 0.00145, -0.00115, 0.0008, 0.00025, 0.0012, -0.00045] as const;
const MARA_BETA = [0.7, 1.05, 0.8, 1.0, 0.55, 0.85, 1.15, 1.2, 0.95] as const;

function createMaraPaperEvidence(input: {
  version: number;
  title: string;
  launchedAt: string;
  portfolioId: EntityId<"paper-portfolio">;
  deploymentId: EntityId<"deployment">;
  scheduleId: EntityId<"schedule">;
  strategyId: EntityId<"immutable-strategy">;
  currentSnapshotId: EntityId<"portfolio-account-snapshot">;
}) {
  const { version, title, launchedAt, portfolioId, deploymentId, scheduleId, strategyId } = input;
  const random = mulberry32(7000 + version * 101);
  const universe = MARA_UNIVERSES[title];
  const launchMs = Date.parse(launchedAt);
  const spyAtLaunch = spyLevelAt(launchMs);
  const tag = `mara_v${version}`;

  const runTimes: number[] = [];
  for (let t = MARA_RUN_ANCHOR; t > launchMs + 3 * 24 * 60 * 60 * 1000; t -= MARA_RUN_STEP_MS) {
    runTimes.unshift(t);
  }

  const runs: PortfolioRunRecord[] = [];
  const observations: BenchmarkObservationRecord[] = [];
  const decisions: DecisionRecord[] = [];
  const orders: OrderRecord[] = [];
  const fills: FillRecord[] = [];
  const launchSnapshotId = entityId("portfolio-account-snapshot", `account_${tag}_launch`);
  const accountSnapshots: PortfolioAccountSnapshotRecord[] = [
    {
      id: launchSnapshotId,
      portfolioId,
      asOf: isoTimestamp(launchedAt),
      currency: "USD",
      cash: 100_000,
      reservedCash: 0,
      buyingPower: 100_000,
      positionsMarketValue: 0,
      grossExposureValue: 0,
      netExposureValue: 0,
      accountValue: 100_000,
      netContributions: 100_000,
      realizedPnl: 0,
      unrealizedPnl: 0,
      income: 0,
      fees: 0,
      dailyPnlExFlows: 0,
      cumulativeTimeWeightedReturn: 0,
      revision: revision(1),
    },
  ];

  const priceAt = (index: number, runIndex: number, count: number) => {
    const [, , base] = universe[index];
    const drift = 1 + (runIndex / Math.max(count, 1)) * (0.06 + ((index * 7 + version) % 9) / 100);
    return round2(base * drift * (1 + 0.012 * Math.sin(runIndex * 0.8 + index)));
  };

  let accountValue = 100_000;
  let previousSnapshotId = launchSnapshotId;
  let currentPositions: PositionRecord[] = [];
  let finalDailyPnl = 0;

  runTimes.forEach((scheduledMs, runIndex) => {
    const sequence = runIndex + 1;
    const isLast = runIndex === runTimes.length - 1;
    const scheduledFor = isoTimestamp(new Date(scheduledMs).toISOString());
    const startedAt = scheduledFor;
    const completedAt = isoTimestamp(new Date(scheduledMs + 9 * 60_000).toISOString());
    const runId = entityId("portfolio-run", `run_${tag}_${String(sequence).padStart(3, "0")}`);
    const observationId = entityId("benchmark-observation", `benchmark_observation_${tag}_${sequence}`);
    const snapshotId = isLast
      ? input.currentSnapshotId
      : entityId("portfolio-account-snapshot", `account_${tag}_run_${String(sequence).padStart(3, "0")}`);

    const spyPeriod = spyLevelAt(scheduledMs) / spyLevelAt(scheduledMs - MARA_RUN_STEP_MS) - 1;
    const periodReturn =
      MARA_BETA[version - 1] * spyPeriod + MARA_EDGE[version - 1] + gaussian(random) * 0.0032;
    const previousValue = accountValue;
    accountValue = round2(previousValue * (1 + periodReturn));
    const profit = accountValue - 100_000;

    // Orders: a full opening allocation, then small rebalances that vary per strategy.
    const openingCount = 5 + (version % 3);
    const orderPlan: { symbolIndex: number; side: "buy" | "sell"; quantity: number }[] = [];
    if (runIndex === 0) {
      for (let i = 0; i < openingCount; i += 1) {
        const price = priceAt(i, runIndex, runTimes.length);
        orderPlan.push({ symbolIndex: i, side: "buy", quantity: Math.max(1, Math.floor((100_000 * 0.9) / openingCount / price)) });
      }
    } else {
      const count = 1 + Math.floor(random() * 3);
      for (let i = 0; i < count; i += 1) {
        const symbolIndex = Math.floor(random() * universe.length);
        const price = priceAt(symbolIndex, runIndex, runTimes.length);
        orderPlan.push({
          symbolIndex,
          side: random() < 0.5 ? "buy" : "sell",
          quantity: Math.max(1, Math.floor((accountValue * (0.015 + random() * 0.03)) / price)),
        });
      }
    }

    const runDecisionIds: EntityId<"decision">[] = [];
    const runOrderIds: EntityId<"order">[] = [];
    orderPlan.forEach((plan, orderIndex) => {
      const [symbol, , ] = universe[plan.symbolIndex];
      const price = priceAt(plan.symbolIndex, runIndex, runTimes.length);
      const decisionId = entityId("decision", `decision_${tag}_${sequence}_${orderIndex}`);
      const orderId = entityId("order", `order_${tag}_${sequence}_${orderIndex}`);
      const at = (seconds: number) => isoTimestamp(new Date(scheduledMs + 3 * 60_000 + seconds * 1000).toISOString());
      const outcomeRoll = random();
      const status: OrderRecord["status"] =
        runIndex === 0 || outcomeRoll < 0.86
          ? "filled"
          : outcomeRoll < 0.94
            ? plan.quantity >= 3
              ? "partially-filled"
              : "filled"
            : "rejected";
      const filledQuantity =
        status === "filled" ? plan.quantity : status === "partially-filled" ? Math.max(1, Math.floor(plan.quantity * 0.6)) : 0;
      const fillPrice = round2(price * (1 + (plan.side === "buy" ? 0.0006 : -0.0006)));

      runDecisionIds.push(decisionId);
      runOrderIds.push(orderId);
      decisions.push({
        id: decisionId,
        runId,
        symbol,
        outcome: status === "rejected" ? "rejected" : "eligible",
        evidence:
          status === "rejected"
            ? "Order blocked: price freshness check failed at submission."
            : plan.side === "buy"
              ? "Ranked in the top quartile by 6-month momentum and passed the risk screen."
              : "Trimmed to hold the 15% per-asset cap after relative strength faded.",
        ruleIds: [entityId("strategy-rule", "rule_selection")],
        createdAt: at(0),
        revision: revision(1),
      });
      orders.push({
        id: orderId,
        portfolioId,
        provenance: { kind: "portfolio-run", runId, decisionId },
        symbol,
        side: plan.side,
        orderType: "market",
        timeInForce: "day",
        requestedQuantity: plan.quantity,
        filledQuantity,
        requestedPrice: price,
        ...(filledQuantity > 0 ? { averageFillPrice: fillPrice } : {}),
        status,
        createdAt: at(0),
        submittedAt: at(2),
        ...(status === "filled" ? { filledAt: at(5) } : {}),
        ...(status === "rejected" ? { rejectedAt: at(3) } : {}),
        lastUpdatedAt: at(status === "rejected" ? 3 : 5),
        revision: revision(1),
      });
      if (filledQuantity > 0) {
        fills.push({
          id: entityId("fill", `fill_${tag}_${sequence}_${orderIndex}`),
          orderId,
          portfolioId,
          runId,
          quantity: filledQuantity,
          price: fillPrice,
          fees: 0,
          executedAt: at(5),
          revision: revision(1),
        });
      }
    });

    let positionsMarketValue: number;
    let unrealizedPnl: number;
    if (isLast) {
      const heldCount = Math.min(universe.length, openingCount + 2);
      const weights = Array.from({ length: heldCount }, () => 0.7 + random() * 0.6);
      const weightTotal = weights.reduce((sum, value) => sum + value, 0);
      const investedShare = 0.9;
      currentPositions = weights.map((weight, index) => {
        const [symbol, displayName] = universe[index];
        const markPrice = priceAt(index, runIndex, runTimes.length);
        const quantity = Math.max(1, Math.floor((accountValue * investedShare * (weight / weightTotal)) / markPrice));
        const marketValue = quantity * markPrice;
        const gain = -0.03 + random() * 0.22;
        const averageCost = round2(markPrice / (1 + gain));
        return {
          id: entityId("position", `position_${tag}_${symbol.toLowerCase().replace(/[^a-z0-9]/g, "")}`),
          portfolioId,
          accountSnapshotId: snapshotId,
          instrumentKey: `US:${symbol}`,
          symbol,
          displayName,
          quantity,
          averageCost,
          markPrice,
          marketValue,
          realizedPnl: 0,
          unrealizedPnl: marketValue - quantity * averageCost,
          weight: 0,
          dailyPnl: round2(marketValue * (gaussian(random) * 0.006)),
          availableToClose: quantity,
          revision: revision(1),
        } satisfies PositionRecord;
      });
      positionsMarketValue = currentPositions.reduce((sum, position) => sum + position.marketValue, 0);
      unrealizedPnl = currentPositions.reduce((sum, position) => sum + position.unrealizedPnl, 0);
      currentPositions = currentPositions.map((position) => ({
        ...position,
        weight: position.marketValue / accountValue,
      }));
      finalDailyPnl = currentPositions.reduce((sum, position) => sum + position.dailyPnl, 0);
    } else {
      positionsMarketValue = round2(accountValue * 0.9);
      unrealizedPnl = round2(profit * 0.55);
    }
    const cash = accountValue - positionsMarketValue;

    accountSnapshots.push({
      id: snapshotId,
      portfolioId,
      asOf: completedAt,
      currency: "USD",
      cash,
      reservedCash: 0,
      buyingPower: cash,
      positionsMarketValue,
      grossExposureValue: positionsMarketValue,
      netExposureValue: positionsMarketValue,
      accountValue,
      netContributions: 100_000,
      realizedPnl: profit - unrealizedPnl,
      unrealizedPnl,
      income: 0,
      fees: 0,
      dailyPnlExFlows: isLast ? finalDailyPnl : accountValue - previousValue,
      cumulativeTimeWeightedReturn: profit / 100_000,
      sourceRunId: runId,
      revision: revision(1),
    });
    runs.push({
      id: runId,
      portfolioId,
      deploymentId,
      strategyId,
      scheduleId,
      benchmarkId: WORKSPACE_DEMO_IDS.spyBenchmark,
      benchmarkObservationId: observationId,
      sequence,
      scheduledFor,
      startedAt,
      completedAt,
      dataCutoff: isoTimestamp(new Date(scheduledMs - 15 * 60_000).toISOString()),
      status: "completed",
      evaluatedUniverseCount: 55 + Math.floor(random() * 25),
      beforeAccountSnapshotId: previousSnapshotId,
      afterAccountSnapshotId: snapshotId,
      decisionIds: runDecisionIds,
      orderIds: runOrderIds,
      revision: revision(1),
    });
    observations.push({
      id: observationId,
      benchmarkId: WORKSPACE_DEMO_IDS.spyBenchmark,
      portfolioId,
      runId,
      observedAt: completedAt,
      normalizedValue: round2((100_000 * spyLevelAt(scheduledMs)) / spyAtLaunch),
      revision: revision(1),
    });
    previousSnapshotId = snapshotId;
  });

  return {
    runs,
    observations,
    accountSnapshots,
    decisions,
    orders,
    fills,
    positions: currentPositions,
  };
}

function createMaraStrategy(
  maximumPositions: number,
  title = "Lower-volatility momentum"
): StructuredStrategy {
  return createStrategy({
    title,
    objective:
      "Participate in durable U.S. equity momentum with controlled concentration.",
    schedule: {
      cadence: "weekly",
      weekday: 5,
      timezone: "America/New_York",
      localTime: "16:15",
      holidayPolicy: "next-business-day",
    },
    definitions: [
      [
        "universe",
        "Eligible assets",
        "40 liquid U.S. large-cap equities",
        "Long only · $50M minimum median daily value",
      ],
      [
        "selection",
        "Momentum rank",
        "Top quartile by 6-month momentum",
        "Price must remain above its 100-day average",
      ],
      [
        "exit",
        "Trend invalidation",
        "Exit on trend break or hard-risk breach",
        "Rules evaluated at every scheduled run",
      ],
      [
        "portfolio",
        "Position sizing",
        `Equal weight · ${maximumPositions} positions maximum`,
        "15% per asset · 10% minimum cash",
      ],
      [
        "risk",
        "Execution guardrails",
        "No leverage, shorts, or stale-data orders",
        "Block orders when price freshness fails",
      ],
      [
        "schedule",
        "Decision cadence",
        "Friday after market close",
        "Model orders at the next session open",
      ],
    ],
  });
}

function createIrisStrategy(): StructuredStrategy {
  return createStrategy({
    title: "Quality income compounders",
    objective:
      "Build durable income from profitable U.S. companies without reaching for leverage or distressed yield.",
    schedule: {
      cadence: "monthly-first-business-day",
      timezone: "America/New_York",
      localTime: "16:15",
      holidayPolicy: "next-business-day",
    },
    definitions: [
      [
        "universe",
        "Eligible assets",
        "60 profitable U.S. dividend-paying companies",
        "Long only · five years of uninterrupted dividends",
      ],
      [
        "selection",
        "Quality rank",
        "Top third by return on invested capital",
        "Free-cash-flow payout ratio must remain below 70%",
      ],
      [
        "exit",
        "Quality invalidation",
        "Exit after a dividend cut or two failed quality reviews",
        "Rules evaluated at every scheduled run",
      ],
      [
        "portfolio",
        "Position sizing",
        "Quality weighted · 12 positions maximum",
        "10% per asset · 8% minimum cash",
      ],
      [
        "risk",
        "Income guardrails",
        "No leverage, options, or uncovered currency exposure",
        "Reject candidates with unresolved accounting flags",
      ],
      [
        "schedule",
        "Decision cadence",
        "First business day of each month",
        "Model orders at the following session open",
      ],
    ],
  });
}

function createStrategy({
  title,
  objective,
  schedule,
  definitions,
}: {
  title: string;
  objective: string;
  schedule: StructuredStrategy["schedule"];
  definitions: Array<
    readonly [
      "universe" | "selection" | "exit" | "portfolio" | "risk" | "schedule",
      string,
      string,
      string,
    ]
  >;
}): StructuredStrategy {
  return {
    schemaVersion: STRATEGY_SCHEMA_VERSION,
    title,
    objective,
    sections: definitions.map(([kind, label, value, constraint]) => ({
      id: `section-${kind}`,
      kind,
      title: kind[0].toUpperCase() + kind.slice(1),
      rules: [
        {
          id: entityId("strategy-rule", `rule_${kind}`),
          semanticKey: kind,
          label,
          value,
          constraint,
          dataRequirementIds:
            kind === "schedule" ? [] : [`capability_${kind}`],
        },
      ],
    })),
    assumptions: ["Long-only U.S. equities", "No real capital is connected"],
    exclusions: ["Leverage", "Short selling"],
    schedule,
  };
}

function createSeedEvaluations({
  maraStrategy,
  maraHash,
  irisStrategy,
  irisHash,
}: {
  maraStrategy: StructuredStrategy;
  maraHash: Awaited<ReturnType<typeof hashStrategy>>;
  irisStrategy: StructuredStrategy;
  irisHash: Awaited<ReturnType<typeof hashStrategy>>;
}) {
  const maraDecisionIds = [
    entityId("decision", "decision_mara_msft"),
    entityId("decision", "decision_mara_tsm"),
  ];
  const irisDecisionIds = [
    entityId("decision", "decision_iris_pg"),
    entityId("decision", "decision_iris_vz"),
  ];
  const maraEventIds = [
    entityId("evaluation-event", "event_mara_preflight"),
    entityId("evaluation-event", "event_mara_complete"),
  ];
  const irisEventIds = [
    entityId("evaluation-event", "event_iris_preflight"),
    entityId("evaluation-event", "event_iris_complete"),
  ];
  const maraCompleted = isoTimestamp("2026-07-14T20:26:18.000Z");
  const irisCompleted = isoTimestamp("2026-01-15T21:31:21.000Z");

  const evaluations: EvaluationRecord[] = [
    {
      id: WORKSPACE_DEMO_IDS.mara.evaluation,
      championId: WORKSPACE_DEMO_IDS.mara.champion,
      draftId: WORKSPACE_DEMO_IDS.mara.draftV10,
      checkpointId: WORKSPACE_DEMO_IDS.mara.checkpointV102,
      strategyHash: maraHash,
      setup: {
        window: { start: "2019-01-01", end: "2026-06-30" },
        benchmarkId: WORKSPACE_DEMO_IDS.mara.benchmark,
        startingCapital: 100_000,
        transactionCostBps: 10,
        fillModel: "next-session-open",
        dataCutoff: isoTimestamp("2026-06-30T20:00:00.000Z"),
        timezone: "America/New_York",
        source: {
          provider: "Demo consolidated market data",
          dataset: "U.S. large-cap total-return history",
        },
      },
      status: "completed",
      ruleEvaluations: ruleResults(maraStrategy, WORKSPACE_DEMO_IDS.mara.source),
      decisionIds: maraDecisionIds,
      orderIds: [],
      eventIds: maraEventIds,
      sourceArtifactIds: [WORKSPACE_DEMO_IDS.mara.source],
      summary: {
        decisions: 2,
        proposedOrders: 0,
        submittedOrders: 0,
        nearMisses: 1,
      },
      startedAt: isoTimestamp("2026-07-14T20:26:00.000Z"),
      completedAt: maraCompleted,
      revision: revision(1),
    },
    {
      id: WORKSPACE_DEMO_IDS.iris.evaluation,
      championId: WORKSPACE_DEMO_IDS.iris.champion,
      draftId: WORKSPACE_DEMO_IDS.iris.draftV1,
      checkpointId: WORKSPACE_DEMO_IDS.iris.checkpointV11,
      strategyHash: irisHash,
      setup: {
        window: { start: "2014-01-01", end: "2025-12-31" },
        benchmarkId: WORKSPACE_DEMO_IDS.iris.benchmark,
        startingCapital: 100_000,
        transactionCostBps: 8,
        fillModel: "next-session-open",
        dataCutoff: isoTimestamp("2026-01-15T21:00:00.000Z"),
        timezone: "America/New_York",
        source: {
          provider: "Demo consolidated market data",
          dataset: "U.S. quality and dividend history",
        },
      },
      status: "completed",
      ruleEvaluations: ruleResults(irisStrategy, WORKSPACE_DEMO_IDS.iris.source),
      decisionIds: irisDecisionIds,
      orderIds: [],
      eventIds: irisEventIds,
      sourceArtifactIds: [WORKSPACE_DEMO_IDS.iris.source],
      summary: {
        decisions: 2,
        proposedOrders: 0,
        submittedOrders: 0,
        nearMisses: 1,
      },
      startedAt: isoTimestamp("2026-01-15T21:31:00.000Z"),
      completedAt: irisCompleted,
      revision: revision(1),
    },
  ];

  const events: EvaluationEventRecord[] = [
    ...eventPair(
      WORKSPACE_DEMO_IDS.mara.evaluation,
      maraEventIds,
      isoTimestamp("2026-07-14T20:26:00.000Z"),
      maraCompleted
    ),
    ...eventPair(
      WORKSPACE_DEMO_IDS.iris.evaluation,
      irisEventIds,
      isoTimestamp("2026-01-15T21:31:00.000Z"),
      irisCompleted
    ),
  ];

  const decisions: DecisionRecord[] = [
    {
      id: maraDecisionIds[0],
      evaluationId: WORKSPACE_DEMO_IDS.mara.evaluation,
      symbol: "MSFT",
      outcome: "eligible",
      evidence: "Momentum and trend rules passed; no order was submitted.",
      ruleIds: [entityId("strategy-rule", "rule_universe"), entityId("strategy-rule", "rule_selection")],
      createdAt: maraCompleted,
      revision: revision(1),
    },
    {
      id: maraDecisionIds[1],
      evaluationId: WORKSPACE_DEMO_IDS.mara.evaluation,
      symbol: "TSM",
      outcome: "rejected",
      evidence: "Position-cap constraint rejected the candidate.",
      ruleIds: [entityId("strategy-rule", "rule_portfolio")],
      createdAt: maraCompleted,
      revision: revision(1),
    },
    {
      id: irisDecisionIds[0],
      evaluationId: WORKSPACE_DEMO_IDS.iris.evaluation,
      symbol: "PG",
      outcome: "eligible",
      evidence: "Quality and payout-coverage rules passed; no order was submitted.",
      ruleIds: [entityId("strategy-rule", "rule_universe"), entityId("strategy-rule", "rule_selection")],
      createdAt: irisCompleted,
      revision: revision(1),
    },
    {
      id: irisDecisionIds[1],
      evaluationId: WORKSPACE_DEMO_IDS.iris.evaluation,
      symbol: "VZ",
      outcome: "rejected",
      evidence: "Position-cap constraint rejected the candidate.",
      ruleIds: [entityId("strategy-rule", "rule_portfolio")],
      createdAt: irisCompleted,
      revision: revision(1),
    },
  ];

  return { evaluations, events, decisions };
}

function ruleResults(
  strategy: StructuredStrategy,
  sourceArtifactId: SourceArtifactRecord["id"]
) {
  return strategy.sections.flatMap((section) =>
    section.rules.map((rule) => ({
      ruleId: rule.id,
      status: "passed" as const,
      observedValue: "Evaluated against the bounded demo window",
      sourceArtifactId,
    }))
  );
}

function eventPair(
  evaluationId: EvaluationRecord["id"],
  ids: EvaluationEventRecord["id"][],
  startedAt: EvaluationEventRecord["occurredAt"],
  completedAt: EvaluationEventRecord["occurredAt"]
): EvaluationEventRecord[] {
  return [
    {
      id: ids[0],
      evaluationId,
      sequence: 1,
      phase: "preflight",
      status: "completed",
      message: "Validated the exact checkpoint, strategy hash, and data cutoff.",
      occurredAt: startedAt,
      revision: revision(1),
    },
    {
      id: ids[1],
      evaluationId,
      sequence: 2,
      phase: "complete",
      status: "completed",
      message: "Recorded decisions separately from orders.",
      occurredAt: completedAt,
      revision: revision(1),
    },
  ];
}

function createIrisMonthlyEvidence() {
  const occurrences = [
    ["2026-02-02T21:15:00.000Z", "2026-02-02T21:24:00.000Z", 20_000, 80_000, 0, 0, 0, 100_000],
    ["2026-03-02T21:15:00.000Z", "2026-03-02T21:24:00.000Z", 20_100, 80_800, 100, 800, 900, 100_500],
    ["2026-04-01T20:15:00.000Z", "2026-04-01T20:24:00.000Z", 20_500, 81_300, 500, 1_300, 900, 101_100],
    ["2026-05-01T20:15:00.000Z", "2026-05-01T20:24:00.000Z", 21_000, 80_400, 1_000, 400, -400, 100_900],
    ["2026-06-01T20:15:00.000Z", "2026-06-01T20:24:00.000Z", 22_000, 80_700, 2_000, 700, 1_300, 102_100],
    ["2026-07-01T20:15:00.000Z", "2026-07-01T20:24:00.000Z", 22_800, 81_000, 2_800, 1_000, 1_100, 102_900],
  ] as const;
  const runs: PortfolioRunRecord[] = [];
  const observations: BenchmarkObservationRecord[] = [];
  const accountSnapshots: PortfolioAccountSnapshotRecord[] = [
    {
      id: WORKSPACE_DEMO_IDS.iris.launchAccountSnapshot,
      portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
      asOf: isoTimestamp("2026-01-16T14:00:00.000Z"),
      currency: "USD",
      cash: 100_000,
      reservedCash: 0,
      buyingPower: 100_000,
      positionsMarketValue: 0,
      grossExposureValue: 0,
      netExposureValue: 0,
      accountValue: 100_000,
      netContributions: 100_000,
      realizedPnl: 0,
      unrealizedPnl: 0,
      income: 0,
      fees: 0,
      dailyPnlExFlows: 0,
      cumulativeTimeWeightedReturn: 0,
      revision: revision(1),
    },
  ];
  const runIds = occurrences.map((_, index) =>
    entityId(
      "portfolio-run",
      `run_iris_2026_${String(index + 2).padStart(2, "0")}`
    )
  );
  const snapshotIds = occurrences.map((_, index) =>
    index === occurrences.length - 1
      ? WORKSPACE_DEMO_IDS.iris.currentAccountSnapshot
      : entityId(
          "portfolio-account-snapshot",
          `account_iris_2026_${String(index + 2).padStart(2, "0")}`
        )
  );
  const symbols = ["PG", "KO", "JNJ", "PEP"] as const;
  const quantities = [100, 250, 100, 200] as const;
  const fillPrices = [180, 75, 190, 121.25] as const;
  const decisionIds = symbols.map((symbol) =>
    entityId("decision", `decision_iris_run1_${symbol.toLowerCase()}`)
  );
  const orderIds = symbols.map((symbol) =>
    entityId("order", `order_iris_run1_${symbol.toLowerCase()}`)
  );
  const fillIds = symbols.map((symbol) =>
    entityId("fill", `fill_iris_run1_${symbol.toLowerCase()}`)
  );

  occurrences.forEach(
    (
      [
        scheduledFor,
        completedAt,
        cash,
        positionsMarketValue,
        income,
        unrealizedPnl,
        dailyPnlExFlows,
        benchmarkValue,
      ],
      index
    ) => {
      const sequence = index + 1;
      const runId = runIds[index];
      const observationId = entityId(
        "benchmark-observation",
        `benchmark_observation_iris_${sequence}`
      );
      const accountSnapshotId = snapshotIds[index];
      const accountValue = cash + positionsMarketValue;
      accountSnapshots.push({
        id: accountSnapshotId,
        portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
        asOf: isoTimestamp(completedAt),
        currency: "USD",
        cash,
        reservedCash: 0,
        buyingPower: cash,
        positionsMarketValue,
        grossExposureValue: positionsMarketValue,
        netExposureValue: positionsMarketValue,
        accountValue,
        netContributions: 100_000,
        realizedPnl: 0,
        unrealizedPnl,
        income,
        fees: 0,
        dailyPnlExFlows,
        cumulativeTimeWeightedReturn: (accountValue - 100_000) / 100_000,
        sourceRunId: runId,
        revision: revision(1),
      });
      runs.push({
        id: runId,
        portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
        deploymentId: WORKSPACE_DEMO_IDS.iris.deployment,
        strategyId: WORKSPACE_DEMO_IDS.iris.strategyV1,
        scheduleId: WORKSPACE_DEMO_IDS.iris.schedule,
        benchmarkId: WORKSPACE_DEMO_IDS.iris.benchmark,
        benchmarkObservationId: observationId,
        sequence,
        scheduledFor: isoTimestamp(scheduledFor),
        startedAt: isoTimestamp(scheduledFor),
        completedAt: isoTimestamp(completedAt),
        dataCutoff: isoTimestamp(scheduledFor.replace("15:00", "00:00")),
        status: "completed",
        evaluatedUniverseCount: 60,
        beforeAccountSnapshotId:
          index === 0
            ? WORKSPACE_DEMO_IDS.iris.launchAccountSnapshot
            : snapshotIds[index - 1],
        afterAccountSnapshotId: accountSnapshotId,
        decisionIds: index === 0 ? decisionIds : [],
        orderIds: index === 0 ? orderIds : [],
        revision: revision(1),
      });
      observations.push({
        id: observationId,
        benchmarkId: WORKSPACE_DEMO_IDS.iris.benchmark,
        portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
        runId,
        observedAt: isoTimestamp(completedAt),
        normalizedValue: benchmarkValue,
        revision: revision(1),
      });
    }
  );

  const decisions: DecisionRecord[] = symbols.map((symbol, index) => ({
    id: decisionIds[index],
    runId: runIds[0],
    symbol,
    outcome: "eligible",
    evidence: "Opening allocation satisfied the frozen Strategy V1 rules.",
    ruleIds: [entityId("strategy-rule", "rule_selection")],
    createdAt: isoTimestamp("2026-02-02T21:18:00.000Z"),
    revision: revision(1),
  }));
  const orders: OrderRecord[] = symbols.map((symbol, index) => ({
    id: orderIds[index],
    portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
    provenance: {
      kind: "portfolio-run",
      runId: runIds[0],
      decisionId: decisionIds[index],
    },
    symbol,
    side: "buy",
    orderType: "market",
    timeInForce: "day",
    requestedQuantity: quantities[index],
    filledQuantity: quantities[index],
    requestedPrice: fillPrices[index],
    averageFillPrice: fillPrices[index],
    status: "filled",
    createdAt: isoTimestamp("2026-02-02T21:18:00.000Z"),
    submittedAt: isoTimestamp("2026-02-02T21:18:02.000Z"),
    filledAt: isoTimestamp("2026-02-02T21:18:05.000Z"),
    lastUpdatedAt: isoTimestamp("2026-02-02T21:18:05.000Z"),
    revision: revision(1),
  }));
  const fills: FillRecord[] = symbols.map((_, index) => ({
    id: fillIds[index],
    orderId: orderIds[index],
    portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
    runId: runIds[0],
    quantity: quantities[index],
    price: fillPrices[index],
    fees: 0,
    executedAt: isoTimestamp("2026-02-02T21:18:05.000Z"),
    revision: revision(1),
  }));
  const currentAccountSnapshotId =
    WORKSPACE_DEMO_IDS.iris.currentAccountSnapshot;
  const positions: PositionRecord[] = [
    ["PG", "Procter & Gamble", 100, 180, 220, 74],
    ["KO", "Coca-Cola", 250, 75, 82, 42],
    ["JNJ", "Johnson & Johnson", 100, 190, 198, 61],
    ["PEP", "PepsiCo", 200, 121.25, 93.5, 43],
  ].map(([symbol, displayName, quantity, averageCost, markPrice, dailyPnl]) => {
    const numericQuantity = Number(quantity);
    const numericAverageCost = Number(averageCost);
    const numericMarkPrice = Number(markPrice);
    const marketValue = numericQuantity * numericMarkPrice;
    return {
      id: entityId("position", `position_iris_${String(symbol).toLowerCase()}`),
      portfolioId: WORKSPACE_DEMO_IDS.iris.portfolio,
      accountSnapshotId: currentAccountSnapshotId,
      instrumentKey: `US:${symbol}`,
      symbol: String(symbol),
      displayName: String(displayName),
      quantity: numericQuantity,
      averageCost: numericAverageCost,
      markPrice: numericMarkPrice,
      marketValue,
      realizedPnl: 0,
      unrealizedPnl:
        marketValue - numericQuantity * numericAverageCost,
      weight: marketValue / 103_800,
      dailyPnl: Number(dailyPnl),
      availableToClose: numericQuantity,
      revision: revision(1),
    };
  });

  return {
    runs,
    observations,
    accountSnapshots,
    positions,
    decisions,
    orders,
    fills,
  };
}

function table<TRecord extends { id: string }>(records: TRecord[]) {
  return Object.fromEntries(records.map((record) => [record.id, record])) as Record<
    string,
    TRecord
  >;
}

function revision(value: number) {
  return revisionToken(`rev_${String(value).padStart(6, "0")}`);
}
