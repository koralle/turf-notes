// sindresorhus/get-port (MIT) をもとにしています。出どころと変更点は ../README.md を参照。
import { once } from "node:events";
import net from "node:net";
import os from "node:os";

const MIN_PORT = 1024;
const MAX_PORT = 65_535;

/** 直前に返した番号を、この時間だけ候補から外す。 */
const RELEASE_LOCKED_PORTS_INTERVAL_MS = 15_000;

export interface GetPortOptions {
  /** 順に試す候補。どれも使えなければ OS に任せる。 */
  readonly port?: number | Iterable<number>;
  /** 空きの判定に使うアドレス。省略するとローカルの全アドレスで確かめる。 */
  readonly host?: string;
}

/** 同じプロセスで返した番号。`young` は直近、`old` はその前の期間のもの。 */
const lockedPorts = {
  old: new Set<number>(),
  young: new Set<number>(),
};

let releaseTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * `undefined`（OS の既定）と `0.0.0.0` に加えて、ネットワークインターフェースの
 * アドレスでも listen できるかを見る。元の実装と同じ組み合わせ。
 */
const localHosts = (): (string | undefined)[] => {
  const hosts = new Set<string | undefined>([undefined, "0.0.0.0"]);

  for (const configs of Object.values(os.networkInterfaces())) {
    for (const config of configs ?? []) {
      hosts.add(config.address);
    }
  }

  return [...hosts];
};

const closeServer = async (server: net.Server): Promise<void> => {
  if (!server.listening) {
    return;
  }

  const closed = once(server, "close");

  server.close();
  await closed;
};

type ListenResult =
  | { readonly kind: "ok"; readonly port: number }
  | { readonly kind: "busy" }
  | { readonly kind: "unusable" };

/** `server.address()` の戻り値からポート番号を取る。Unix ソケットなら `undefined`。 */
const assignedPort = (
  address: string | net.AddressInfo | null
): number | undefined => {
  if (address === null) {
    return undefined;
  }

  // I/O の境界なので、ここでだけ実行時に分ける。
  // oxlint-disable-next-line anti-slop/no-runtime-typeof
  if (typeof address === "string") {
    return undefined;
  }

  return address.port;
};

/** そのアドレスでは listen のしようがないエラーか（元の実装が読み飛ばす 2 つ）。 */
const isAddressUnusable = (error: Error): boolean =>
  "code" in error &&
  (error.code === "EADDRNOTAVAIL" || error.code === "EINVAL");

/**
 * `options` で listen して、すぐ閉じる。
 *
 * - 使えた: 割り当てられた番号
 * - その番号が埋まっている: `busy`
 * - そのアドレスでは試せない: `unusable`（元の実装はこの 2 つだけ読み飛ばす）
 *
 * `busy` と `unusable` 以外の理由で失敗した場合も `busy` として次へ進む
 * （元の実装は投げる。README の「元から変えた点」を参照）。
 */
const tryListen = async (options: net.ListenOptions): Promise<ListenResult> => {
  const server = net.createServer();

  server.unref();

  try {
    server.listen(options);
    await once(server, "listening");

    const port = assignedPort(server.address());

    return port === undefined ? { kind: "busy" } : { kind: "ok", port };
  } catch (error) {
    if (error instanceof Error && isAddressUnusable(error)) {
      return { kind: "unusable" };
    }

    return { kind: "busy" };
  } finally {
    await closeServer(server);
  }
};

/**
 * すべての host で listen できるかを、順に確かめる。
 * そのアドレスを持っていない host は、失敗ではなく読み飛ばす。
 */
const usableOnHosts = async (
  hosts: readonly (string | undefined)[],
  port: number,
  index = 0
): Promise<boolean> => {
  if (index >= hosts.length) {
    return true;
  }

  const result = await tryListen({ host: hosts[index], port });

  if (result.kind === "busy") {
    return false;
  }

  return await usableOnHosts(hosts, port, index + 1);
};

/** 一定時間ごとに `young` を `old` へ移し、`young` を作り直す。 */
const scheduleRelease = (): void => {
  if (releaseTimer !== undefined) {
    return;
  }

  const timer = setTimeout(() => {
    releaseTimer = undefined;
    lockedPorts.old = lockedPorts.young;
    lockedPorts.young = new Set();
  }, RELEASE_LOCKED_PORTS_INTERVAL_MS);

  // タイマーだけでプロセスを生かし続けない。
  timer.unref();
  releaseTimer = timer;
};

const isLockedPort = (port: number): boolean =>
  lockedPorts.old.has(port) || lockedPorts.young.has(port);

/** 候補の番号を、使えるかどうか確かめて返す。使えなければ `undefined`。 */
const availablePort = async (
  port: number,
  hosts: readonly (string | undefined)[],
  host: string | undefined
): Promise<number | undefined> => {
  if (host !== undefined || port === 0) {
    const result = await tryListen(
      host === undefined ? { port } : { host, port }
    );

    return result.kind === "ok" ? result.port : undefined;
  }

  if (await usableOnHosts(hosts, port)) {
    return port;
  }

  return undefined;
};

/**
 * 候補の番号が使えて、かつ直近に返していない番号なら返す。
 *
 * `port` が `0`（OS 任せ）のときは、返ってきた番号がロックされていたら
 * 引き直す。候補を指定したときは、ロックされていれば次の候補へ進む。
 */
const resolvePort = async (
  port: number,
  hosts: readonly (string | undefined)[],
  host: string | undefined
): Promise<number | undefined> => {
  const found = await availablePort(port, hosts, host);

  if (found === undefined || !isLockedPort(found)) {
    return found;
  }

  if (port !== 0) {
    return undefined;
  }

  return await resolvePort(port, hosts, host);
};

/**
 * 候補を順に見て、`0`（OS 任せ）を最後に足した列。
 *
 * @yields {number} 試す順のポート番号。
 */
const candidateSequence = function* candidateSequence(
  candidates: Iterable<number> | undefined
): Generator<number> {
  if (candidates !== undefined) {
    yield* candidates;
  }

  yield 0;
};

/** `number | Iterable<number>` を `Iterable<number>` にそろえる。 */
const toCandidates = (port: number | Iterable<number>): Iterable<number> =>
  // 公開 API の union を実行時に分ける。TS はこの union を typeof 以外で絞れない。
  // oxlint-disable-next-line anti-slop/no-runtime-typeof
  typeof port === "number" ? [port] : port;

/** 空いている TCP ポートを 1 つ返す。 */
export const getPort = async (
  options: GetPortOptions = {}
): Promise<number> => {
  const candidates =
    options.port === undefined ? undefined : toCandidates(options.port);

  const hosts = localHosts();
  const iterator = candidateSequence(candidates)[Symbol.iterator]();

  scheduleRelease();

  const attempt = async (): Promise<number> => {
    const next = iterator.next();

    if (next.done === true) {
      throw new Error("No available ports found");
    }

    const port = await resolvePort(next.value, hosts, options.host);

    if (port !== undefined) {
      lockedPorts.young.add(port);

      return port;
    }

    return await attempt();
  };

  return await attempt();
};

/** `from`...`to` の番号を順に返す。 */
export const portNumbers = (from: number, to: number): Iterable<number> => {
  if (!Number.isInteger(from) || !Number.isInteger(to)) {
    throw new TypeError("`from` and `to` must be integer numbers");
  }

  if (from < MIN_PORT || from > MAX_PORT) {
    throw new RangeError(`'from' must be between ${MIN_PORT} and ${MAX_PORT}`);
  }

  if (to < MIN_PORT || to > MAX_PORT) {
    throw new RangeError(`'to' must be between ${MIN_PORT} and ${MAX_PORT}`);
  }

  if (from > to) {
    throw new RangeError("`to` must be greater than or equal to `from`");
  }

  const numbers = {
    *[Symbol.iterator](): Generator<number> {
      for (let port = from; port <= to; port += 1) {
        yield port;
      }
    },
  };

  return numbers;
};
