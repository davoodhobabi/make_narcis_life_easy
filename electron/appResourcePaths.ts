import { app } from "electron";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

declare const __dirname: string;

function getUnpackedAppPath(): string | null {
  const appPath = app.getAppPath();
  if (!appPath.toLowerCase().endsWith(".asar")) {
    return null;
  }
  return `${appPath.slice(0, -5)}.unpacked`;
}

export function resolvePackagedFile(relativePaths: string[]): string {
  const unpacked = getUnpackedAppPath();
  const searchRoots: string[] = [];

  if (unpacked) {
    searchRoots.push(unpacked);
  }

  if (app.isPackaged) {
    searchRoots.push(app.getAppPath());
  } else {
    searchRoots.push(path.join(__dirname, ".."));
  }

  searchRoots.push(__dirname, process.cwd());

  const tried: string[] = [];
  const seen = new Set<string>();

  for (const relative of relativePaths) {
    for (const root of searchRoots) {
      const full = path.normalize(path.join(root, relative));
      if (seen.has(full)) {
        continue;
      }
      seen.add(full);
      tried.push(full);
      if (fs.existsSync(full)) {
        return full;
      }
    }
  }

  throw new Error(`File not found. Tried:\n${tried.map((p) => `- ${p}`).join("\n")}`);
}

export function resolvePythonExecutable(): string {
  const candidates =
    process.platform === "win32" ? ["python", "py", "python3"] : ["python3", "python"];

  for (const cmd of candidates) {
    const result = spawnSync(cmd, ["--version"], {
      encoding: "utf8",
      windowsHide: true,
    });
    if (!result.error && result.status === 0) {
      return cmd;
    }
  }

  throw new Error(
    process.platform === "win32"
      ? "Python not found. Install Python 3 from python.org and enable Add to PATH."
      : "Python 3 not found. Install python3.",
  );
}
