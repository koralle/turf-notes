import { once } from "node:events";
import net from "node:net";

import { afterEach, describe, expect, test } from "vitest";

import { getPort, portNumbers } from "./index";

const servers: net.Server[] = [];

/** `port` を `0.0.0.0` で listen する。使えなければ `undefined`。 */
const tryListen = async (port: number): Promise<net.Server | undefined> => {
  const server = net.createServer();

  try {
    server.listen({ host: "0.0.0.0", port });
    await once(server, "listening");

    return server;
  } catch {
    server.close();

    return undefined;
  }
};

const closeServer = async (server: net.Server): Promise<void> => {
  if (!server.listening) {
    return;
  }

  const closed = once(server, "close");

  server.close();
  await closed;
};

/**
 * `start` 以降で連続した空きポートを `count` 個確保する。
 * 途中で埋まっていたら、確保した分を閉じて次の番号からやり直す。
 */
const occupyRun = async (
  start: number,
  count: number
): Promise<{ base: number; occupied: net.Server[] }> => {
  const search = async (
    base: number,
    attempt: number
  ): Promise<{ base: number; occupied: net.Server[] }> => {
    if (attempt >= 1000) {
      throw new Error(`no run of ${String(count)} free ports from ${start}`);
    }

    const occupied: net.Server[] = [];

    const fill = async (offset: number): Promise<boolean> => {
      if (offset >= count) {
        return true;
      }

      const server = await tryListen(base + offset);

      if (server === undefined) {
        return false;
      }

      occupied.push(server);

      return await fill(offset + 1);
    };

    const filled = await fill(0);

    if (filled) {
      return { base, occupied };
    }

    await Promise.all(occupied.map(closeServer));

    return await search(base + 1, attempt + 1);
  };

  const result = await search(start, 0);

  servers.push(...result.occupied);

  return result;
};

afterEach(async () => {
  await Promise.all(servers.map(closeServer));
  servers.length = 0;
});

describe("getPort", () => {
  test("指定した番号が空いていればその番号を返す", async () => {
    const { base, occupied } = await occupyRun(41_000, 1);

    // 確保した番号は閉じて空きに戻す。
    await Promise.all(occupied.map(closeServer));

    await expect(getPort({ port: portNumbers(base, base) })).resolves.toBe(
      base
    );
  });

  test("使用中のポートを飛ばして次の候補を返す", async () => {
    const { base, occupied } = await occupyRun(42_000, 2);

    // 1 つ目だけ使用中のまま残し、残りは空きに戻す。
    await Promise.all(occupied.slice(1).map(closeServer));

    await expect(getPort({ port: portNumbers(base, base + 1) })).resolves.toBe(
      base + 1
    );
  });

  test("候補がすべて使用中なら OS に任せた空きポートを返す", async () => {
    const { base } = await occupyRun(43_000, 3);

    const port = await getPort({ port: portNumbers(base, base + 2) });

    expect(port).toBeGreaterThan(0);
    expect([base, base + 1, base + 2]).not.toContain(port);
  });

  test("同じ番号を続けて返さない", async () => {
    const { base, occupied } = await occupyRun(44_000, 2);

    // 2 つとも空きに戻してから、同じ候補を 3 回続けて引く。
    await Promise.all(occupied.map(closeServer));

    const first = await getPort({ port: portNumbers(base, base + 1) });
    const second = await getPort({ port: portNumbers(base, base + 1) });
    const third = await getPort({ port: portNumbers(base, base + 1) });

    expect(first).toBe(base);
    expect(second).toBe(base + 1);
    expect(third).not.toBe(first);
    expect(third).not.toBe(second);
  });

  test("候補を渡さなくても空きポートを返す", async () => {
    const port = await getPort();

    expect(port).toBeGreaterThan(0);
    expect(port).toBeLessThanOrEqual(65_535);
  });

  test("使用中の番号を host 指定で確かめる", async () => {
    const { base } = await occupyRun(45_000, 1);

    await expect(
      getPort({ host: "0.0.0.0", port: portNumbers(base, base) })
    ).resolves.not.toBe(base);
  });
});

describe("portNumbers", () => {
  test("範囲の番号を順に返す", () => {
    expect([...portNumbers(30_000, 30_003)]).toStrictEqual([
      30_000, 30_001, 30_002, 30_003,
    ]);
  });

  test("同じ番号だけの範囲も返す", () => {
    expect([...portNumbers(30_000, 30_000)]).toStrictEqual([30_000]);
  });

  test("整数でなければ TypeError", () => {
    expect(() => portNumbers(30_000.5, 30_001)).toThrow(TypeError);
    expect(() => portNumbers(30_000, Number.NaN)).toThrow(TypeError);
  });

  test("範囲外や逆順は RangeError", () => {
    expect(() => portNumbers(1023, 2000)).toThrow(RangeError);
    expect(() => portNumbers(2000, 65_536)).toThrow(RangeError);
    expect(() => portNumbers(3001, 3000)).toThrow(RangeError);
  });
});

describe("getPort が返した番号", () => {
  test("その番号で listen できる", async () => {
    const port = await getPort({ port: portNumbers(46_000, 46_100) });
    const server = await tryListen(port);

    expect(server?.listening).toBe(true);

    if (server !== undefined) {
      servers.push(server);
    }
  });
});
