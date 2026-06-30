/**
 * Mock configuration + request simulation.
 *
 * Lets reviewers force loading / empty / error / slow / flaky states without any
 * code change, purely via URL query params (mock mode only). Examples:
 *   ?mockState=loading        → perpetual loading (verify skeletons)
 *   ?mockState=error          → request rejects (verify error UI + retry)
 *   ?mockState=empty          → returns empty result (verify empty state)
 *   ?mockLatency=3000         → add 3s delay (verify spinners / perceived perf)
 *   ?mockFailRate=0.5         → 50% of calls fail randomly (verify resilience)
 *
 * These are honored ONLY when mock mode is on. With real APIs they are ignored.
 */

/** Whether mock data is active (from runtimeConfig / NUXT_PUBLIC_USE_MOCK). */
export function isUseMock(): boolean {
  try {
    return useRuntimeConfig().public.useMock !== false;
  } catch {
    return import.meta.env.NUXT_PUBLIC_USE_MOCK !== "false";
  }
}

/** @deprecated Use isUseMock() — kept for gradual migration */
export const USE_MOCK = import.meta.env.NUXT_PUBLIC_USE_MOCK !== "false";

export type MockState = "success" | "loading" | "error" | "empty";

const DEFAULT_LATENCY_MS = 600;

interface MockParams {
  state: MockState;
  latency: number;
  failRate: number;
}

function readParams(): MockParams {
  if (typeof window === "undefined") {
    return { state: "success", latency: DEFAULT_LATENCY_MS, failRate: 0 };
  }
  const p = new URLSearchParams(window.location.search);
  const rawState = p.get("mockState");
  const state: MockState =
    rawState === "loading" ||
    rawState === "error" ||
    rawState === "empty" ||
    rawState === "success"
      ? rawState
      : "success";

  const latencyParam = p.get("mockLatency");
  const latency =
    latencyParam !== null && !Number.isNaN(Number(latencyParam))
      ? Number(latencyParam)
      : DEFAULT_LATENCY_MS;

  const failParam = p.get("mockFailRate");
  const failRate =
    failParam !== null && !Number.isNaN(Number(failParam))
      ? Math.min(Math.max(Number(failParam), 0), 1)
      : 0;

  return { state, latency, failRate };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class MockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MockError";
  }
}

/**
 * Wrap a mock data getter with simulated network behavior.
 * @param getData   produces the success payload
 * @param emptyValue value returned when ?mockState=empty (e.g. [])
 */
export async function simulateRequest<T>(
  getData: () => T,
  emptyValue?: T
): Promise<T> {
  if (!isUseMock()) {
    return getData();
  }

  const { state, latency, failRate } = readParams();

  if (state === "loading") {
    await new Promise<void>(() => {});
  }

  await sleep(latency);

  if (state === "error") {
    throw new MockError("Simulated error (mockState=error)");
  }
  if (failRate > 0 && Math.random() < failRate) {
    throw new MockError(`Simulated random failure (mockFailRate=${failRate})`);
  }
  if (state === "empty" && emptyValue !== undefined) {
    return emptyValue;
  }

  return getData();
}
