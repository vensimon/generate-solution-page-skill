#!/usr/bin/env node
import { accessSync, constants } from "node:fs";
import { dirname, parse, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const skillDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const exists = (path) => {
  try {
    accessSync(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
};

const ancestors = (start) => {
  const paths = [];
  let current = resolve(start);
  const root = parse(current).root;
  while (true) {
    paths.push(current);
    if (current === root) return paths;
    current = dirname(current);
  }
};

const isSolutionPageProject = (directory) =>
  exists(resolve(directory, "data/component-registry.json")) &&
  exists(resolve(directory, "solution-page-renderer.js"));

export const findProjectRoot = () => {
  const candidates = [...ancestors(process.cwd()), ...ancestors(skillDirectory)];
  return candidates.find(isSolutionPageProject) || null;
};

export const runProjectScript = (scriptName, args = process.argv.slice(2)) => {
  const projectRoot = findProjectRoot();
  if (!projectRoot) {
    console.error(
      [
        "Could not locate the solution-page generator project.",
        "Open the intelligent generation system folder as the workspace,",
        "or run this command from that folder. Required markers:",
        "data/component-registry.json and solution-page-renderer.js."
      ].join(" ")
    );
    return 1;
  }

  const projectScript = resolve(projectRoot, "scripts", scriptName);
  if (!exists(projectScript)) {
    console.error(`Required project script is missing: ${projectScript}`);
    return 1;
  }

  const result = spawnSync(process.execPath, [projectScript, ...args], {
    cwd: projectRoot,
    stdio: "inherit"
  });
  if (result.error) throw result.error;
  return result.status ?? 1;
};
