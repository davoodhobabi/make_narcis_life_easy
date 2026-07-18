import { spawnSync } from "node:child_process";

const result = spawnSync("pnpm", ["exec", "electron-builder", "--win", "--x64"], {
  stdio: "inherit",
  shell: true,
});

process.exit(result.status ?? 1);
