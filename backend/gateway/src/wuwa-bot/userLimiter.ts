// 게이트웨이 전역 rate limit은 IP 기준이라 Discord 서버 IP가 한 묶음이 된다.
// 그래서 Discord 요청은 Discord 유저 id 기준으로 따로 센다.
export class UserLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
    private readonly maxUsers = 10_000,
  ) {}

  allow(userId: string, now = Date.now()): boolean {
    const entry = this.hits.get(userId);
    if (!entry || entry.resetAt <= now) {
      if (this.hits.size >= this.maxUsers) this.prune(now);
      this.hits.set(userId, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= this.max;
  }

  private prune(now: number): void {
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
    // 만료된 항목이 없으면 가장 오래된 것부터 버려 메모리 상한을 지킨다.
    for (const key of this.hits.keys()) {
      if (this.hits.size < this.maxUsers) break;
      this.hits.delete(key);
    }
  }
}
