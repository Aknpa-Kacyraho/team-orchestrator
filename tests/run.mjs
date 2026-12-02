import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const check = join(root, "scripts", "team-check.mjs");

function run(project, extra = []) {
  return spawnSync(process.execPath, [check, project, "--now", "2026-12-02", ...extra], {
    encoding: "utf8",
    cwd: root,
  });
}

let failed = 0;
function assert(condition, message) {
  if (condition) {
    console.log(`ok - ${message}`);
  } else {
    failed++;
    console.error(`not ok - ${message}`);
  }
}

const good = run(join(here, "fixture"), ["--strict"]);
assert(good.status === 0, "fixture --strict 应通过");
assert(!/FAIL/.test(good.stdout), "fixture 不应输出 FAIL");

const bad = run(join(here, "fixture-bad"));
assert(bad.status === 1, "fixture-bad 应返回 1");
for (const code of [
  "E_TASK_DUPLICATE",
  "E_STATUS",
  "E_REVIEW_EVIDENCE",
  "E_BLOCKED_REASON",
  "E_DEP_MISSING",
  "E_DEP_CYCLE",
  "E_STATUS_TASK_MISSING",
  "E_ROLE_MISSING",
]) {
  assert(bad.stdout.includes(code), `fixture-bad 应报告 ${code}`);
}

const templateSessions = JSON.parse(readFileSync(join(root, "templates", "sessions.json"), "utf8"));
assert(templateSessions.version === 2, "sessions 模板应为 v2");
assert(templateSessions.roles && typeof templateSessions.roles === "object", "sessions 模板应有 roles");

if (failed) {
  console.error(`\n${failed} 项失败`);
  process.exit(1);
}
console.log("\n全部通过");
