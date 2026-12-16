const DAILY_SPEND_CAP_USD = 5.0;
const IP_HOURLY_LIMIT = 10;

// Conservative per-call cost ceiling for Gemini 2.5 Flash / GPT-4o-mini
const ESTIMATED_MAX_CALL_COST_USD = 0.002;

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const ipMemory = new Map<string, MemoryBucket>();
const dailySpendMemory = new Map<string, number>();

function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // UTC YYYY-MM-DD
}

async function redisCommand(args: (string | number)[]): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: unknown };
  return data.result ?? null;
}

export async function checkIpRateLimit(
  ip: string,
  namespace = "intake",
  limit = IP_HOURLY_LIMIT
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `rl:${namespace}:${ip}`;
  const hasRedis = Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );

  if (hasRedis) {
    const count = Number(await redisCommand(["INCR", key]));
    if (count === 1) {
      await redisCommand(["EXPIRE", key, 3600]);
    }
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
    };
  }

  const now = Date.now();
  const existing = ipMemory.get(key);
  if (!existing || existing.resetAt < now) {
    ipMemory.set(key, { count: 1, resetAt: now + 3600_000 });
    return { allowed: true, remaining: limit - 1 };
  }
  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    remaining: Math.max(0, limit - existing.count),
  };
}

export async function checkAndReserveDailySpend(): Promise<{
  allowed: boolean;
  spentUsd: number;
}> {
  const key = `spend:${todayKey()}`;
  const hasRedis = Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );

  if (hasRedis) {
    const current = Number((await redisCommand(["GET", key])) ?? 0);
    if (current + ESTIMATED_MAX_CALL_COST_USD > DAILY_SPEND_CAP_USD) {
      return { allowed: false, spentUsd: current };
    }
    const next = Number(
      await redisCommand(["INCRBYFLOAT", key, ESTIMATED_MAX_CALL_COST_USD])
    );
    await redisCommand(["EXPIRE", key, 172800]);
    return { allowed: true, spentUsd: next };
  }

  const current = dailySpendMemory.get(key) ?? 0;
  if (current + ESTIMATED_MAX_CALL_COST_USD > DAILY_SPEND_CAP_USD) {
    return { allowed: false, spentUsd: current };
  }
  const next = current + ESTIMATED_MAX_CALL_COST_USD;
  dailySpendMemory.set(key, next);
  return { allowed: true, spentUsd: next };
}