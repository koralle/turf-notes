import { spawn } from "node:child_process";

/** 停止要求を送ってから、待ち切れない分を打ち切るまで。 */
const STOP_TIMEOUT_MS = 2000;

/**
 * Storybook は SIGINT を受けても子プロセスを畳むのに十数秒かかることがあり、
 * 稀に終わらない。独自のプロセスグループで起動して、停止要求をグループごと送り、
 * 待ち切れない分は打ち切る。ポートは Storybook に任せる（占有されていれば自分で選ぶ）。
 */
const child = spawn("storybook", ["dev"], { detached: true, stdio: "inherit" });

const { pid } = child;

if (pid === undefined) {
  console.error("storybook を起動できない");
  process.exit(1);
}

const signalGroup = (signal: NodeJS.Signals) => {
  try {
    process.kill(-pid, signal);
  } catch {
    // すでに終了している
  }
};

let stopping = false;

const stop = (signal: "SIGINT" | "SIGTERM") => {
  signalGroup(stopping ? "SIGKILL" : signal);

  if (stopping) {
    return;
  }

  stopping = true;
  setTimeout(() => {
    signalGroup("SIGKILL");
  }, STOP_TIMEOUT_MS);
};

process.on("SIGINT", stop);

process.on("SIGTERM", stop);

child.on("exit", (code) => process.exit(code ?? 1));
