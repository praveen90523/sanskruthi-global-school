import { spawn, type ChildProcess } from "node:child_process";

const npm = process.env.npm_execpath;
if (!npm) throw new Error("Start both applications using npm run dev.");
const children: ChildProcess[] = ["frontend", "backend"].map(folder =>
  spawn(process.execPath, [npm, "--prefix", folder, "run", "dev"], { stdio: "inherit" }));
let stopping = false;
function stop(code: number) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) if (child.exitCode === null) child.kill();
}
process.once("SIGINT", () => stop(0));
process.once("SIGTERM", () => stop(0));
for (const child of children) {
  child.once("error", () => stop(1));
  child.once("exit", code => stop(code ?? 0));
}
