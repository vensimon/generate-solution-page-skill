#!/usr/bin/env node
import { runProjectScript } from "./project-runner.mjs";

process.exitCode = runProjectScript("validate-page-spec.mjs");
