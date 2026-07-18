import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

declare const __dirname: string;

export function getRegistrationFormAssetsRoot(): string {
  const candidates = [
    path.join(app.getAppPath(), "assets", "registration-form"),
    path.join(__dirname, "..", "assets", "registration-form"),
    path.join(process.cwd(), "assets", "registration-form"),
  ];

  for (const root of candidates) {
    if (fs.existsSync(path.join(root, "logo.png"))) {
      return root;
    }
  }

  throw new Error(
    `Registration form assets not found. Tried:\n${candidates.map((p) => `- ${p}`).join("\n")}`,
  );
}
