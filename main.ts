import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repositoryRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

if (outputRoot === repositoryRoot) {
  throw new Error("MAKEFUN_OUTPUT_DIR must not be the repository root");
}

function copyTree(source: string, destination: string): void {
  const sourceStat = lstatSync(source);
  if (sourceStat.isSymbolicLink()) {
    throw new Error(`Refusing to copy symbolic link: ${source}`);
  }
  if (!sourceStat.isDirectory()) {
    throw new Error(`Expected a directory: ${source}`);
  }

  mkdirSync(destination, { recursive: true });
  const entries = readdirSync(source, { withFileTypes: true })
    .sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));

  for (const entry of entries) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isSymbolicLink()) {
      throw new Error(`Refusing to copy symbolic link: ${from}`);
    }
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
    } else {
      throw new Error(`Unsupported filesystem entry: ${from}`);
    }
  }
}

mkdirSync(outputRoot, { recursive: true });
for (const name of ["game", "screenshots"]) {
  const destination = join(outputRoot, name);
  if (existsSync(destination)) rmSync(destination, { recursive: true, force: true });
  copyTree(join(repositoryRoot, name), destination);
}

const dossier = buildDossier(repositoryRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputRoot, "dossier.json"), dossier);
