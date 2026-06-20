interface IRateLimitRecord {
  tokens: number;
  lastRefill: number;
}

const limiters = new Map<string, IRateLimitRecord>();

const BUCKET_CAPACITY = 60; // Max requests burst
const REFILL_RATE = 2; // Refills 2 tokens per second (120/min)

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  let record = limiters.get(ip);
  
  if (!record) {
    record = { tokens: BUCKET_CAPACITY, lastRefill: now };
  } else {
    // Refill tokens based on elapsed time
    const elapsedSeconds = (now - record.lastRefill) / 1000;
    record.tokens = Math.min(BUCKET_CAPACITY, record.tokens + elapsedSeconds * REFILL_RATE);
    record.lastRefill = now;
  }
  
  if (record.tokens >= 1) {
    record.tokens -= 1;
    limiters.set(ip, record);
    return false; // Not limited
  }
  
  return true; // Rate limited
}
