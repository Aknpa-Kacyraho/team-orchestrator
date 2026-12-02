---
name: Team Orchestrator
description: 在任意仓库运行或恢复 1+N 多 agent 长期团队（总设计师 + 长期下属），包括状态检查、派活、验收、会话失联恢复、加人与文件记忆纪律。当用户输入 /team、/team-check、/team-recover，提到「团队恢复」「下属失联」「SESSION-LOST」「长期下属」，或项目已有 docs/team/PROTOCOL.md 时使用。
license: MIT
---

# Team Orchestrator

给 OpenCode 用的 1+N 长期团队协议：一个总设计师会话 + 若干长期下属会话，靠文件而不是会话记忆协作。

## 硬规则

1. **项目协议优先**：先读 `docs/team/PROTOCOL.md`；与本 skill 冲突时以项目为准。
2. **一个事实一个权威位置**：任务状态只在 `BOARD.md` / `archive/`；`STATUS.md` 只是角色汇报快照；`sessions.json` 只存身份。
3. **下属不直接改 BOARD**：下属提交结果、证据、建议状态；总设计师验收后写入。
4. **会话不是记忆**：结论没写进文件，等于没发生。
5. **恢复默认只读**：`/team` 不 ping、不改文件、不跑测试、不 commit。
6. **一个任务一个下属**：文件所有权重叠时先拆单。
7. **不猜角色**：角色数量、名称、agent ID 以 `sessions.json` 为准。

## 何时使用

- 项目已有 `docs/team/`：`PROTOCOL.md`、`BOARD.md`、`sessions.json`、`ARCHITECT.md`、`<role>/` 或 `roles/<role>/` 下的 `CHARTER|MEMORY|STATUS.md`
- 用户要检查团队状态、恢复团队、派活、验收、加人、处理下属失联
- 用户输入 `/team`、`/team-check`、`/team-recover`

不适用：一次性任务；没有长期下属；普通功能开发（按项目 `AGENTS.md` 走，不要为了用 skill 而建团队）。

## 读取顺序

按顺序读，项目文件优先于本 skill：

1. `docs/team/PROTOCOL.md` — 项目协议
2. `docs/team/BOARD.md` — 活跃任务唯一真相
3. `docs/team/sessions.json` — 角色、agent ID、sessionID
4. `docs/team/ARCHITECT.md` / `HANDOFF.md` — 总设计师长期记忆与当前交接（如有）
5. 各角色 `STATUS.md` — 只看固定头，不读全量 `MEMORY.md`

如果项目没有 `docs/team/`：不要擅自创建。说明模板位置，询问是否初始化。

## 文件权威边界

| 文件 | 职责 | 谁写 |
|---|---|---|
| `BOARD.md` | 活跃任务：ID、目标、Owner、状态、验收标准、证据、依赖 | 总设计师 |
| `archive/YYYY-MM.md` | DONE / CANCELLED，一行一条 | 总设计师 |
| `sessions.json` | 角色、agent ID、sessionID、注册/最后确认日期 | 总设计师 |
| `<role>/STATUS.md` | 最近汇报快照（固定头 + 最近 3 条） | 对应角色 |
| `<role>/MEMORY.md` | 长期知识；不写流水 | 对应角色 |
| `HANDOFF.md` | 总设计师当前交接点 | 总设计师 |
| `RECOVERY.log.md` | 只记异常与人工修复 | 总设计师 |

`STATUS` 与 `BOARD` 冲突时，BOARD 是任务权威；先报告冲突，不自动改 BOARD。

## 三种入口

### `/team` — 状态检查（默认）

1. 读 `BOARD.md`、各 `STATUS.md` 固定头、`sessions.json`、`ARCHITECT.md` / `HANDOFF.md`（如有）。
2. 运行 `node scripts/team-check.mjs <项目根目录>`。
3. 汇报：活跃任务、阻塞、在线风险、需要用户决策的事项。
4. 不 ping、不改文件、不跑测试、不 commit。

### `/team-check` — 轻量检查

只读 `BOARD.md`、`archive/`、`sessions.json`，跑结构检查；不读 STATUS、不 ping。

### `/team-recover` — 完整恢复

只在需要继续执行中的任务、父会话上下文丢失、或用户明确要求时使用：

1. 读权威状态（不读全量 MEMORY、不读 archive）。
2. 跑检查器，列出不一致。
3. 只 ping `DOING` / `BLOCKED` 和必要的 `REVIEW` owner；`TODO` 不 ping。
4. ping 严格只读：只报告当前任务、最近产出、阻塞、未完成的长操作；不执行任务、不改文件、不重试命令。
5. 可并行 ping；单个超时先标 `UNRESPONSIVE`，二次确认仍失败才 `SUSPECTED_LOST`；不要因一次失败丢掉 sessionID。
6. 续接成功不写日志；只有失联/替换/状态冲突/人工修复才写 `RECOVERY.log.md`。
7. 汇报：在线/未响应/疑似失联、活跃任务、阻塞、风险、需要用户决策。

## 新项目初始化

1. 把 `templates/` 复制到项目 `docs/team/`，替换 `<...>` 占位符。
2. 为每个角色建 `roles/<role>/{CHARTER,MEMORY,STATUS}.md`，先写清所有权与禁止事项。
3. 建项目 agent 配置（subagent），ID 与 `sessions.json` 的 `agent` 一致。
4. 填 `sessions.json`（v2）；`sessionId` 先留 `null`。
5. 建 `archive/`、`HANDOFF.md`、`RECOVERY.log.md`。
6. 入职任务只读：读三件套、复述边界、盘点现状，不改代码。

## 派活

每条任务必须包含：

| 项 | 要求 |
|---|---|
| 任务 ID 与目标 | 一句话，可验收 |
| 所有权范围 | 允许改哪些路径 |
| 验收标准 | 可执行检查，不写「做好点」 |
| 禁止事项 | 不要碰的路径/命令 |
| 上下文入口 | 读哪几个文件，不让它猜 |
| 已定决策 / 不要重开的问题 / 失败尝试 | 避免下属重复隐性决策 |
| 汇报格式 | 改了什么/验证结果/风险/下一步 |

一个任务一个下属。文件所有权重叠时先拆单，不要让两个人同时改同一文件。

## 验收与状态

- `TODO → DOING → REVIEW → DONE`，任一环节可 `BLOCKED`；取消用 `CANCELLED`。
- 通过 → 移入 `archive/YYYY-MM.md`；不通过 → 退回 `DOING` 并写原因。
- 缺外部条件 → `BLOCKED`，写清缺什么、需要谁决策；不要静默等待。
- 只有总设计师写 `BOARD.md`。下属在汇报里提交状态变更与证据。
- 陈旧汇报防护：报告头写 `task_id` / `reported_by` / `reported_at` / `based_on_status`；`based_on_status` 与当前状态不一致时，先核实再更新。
- 更新 BOARD 前重读当前任务行；更新后跑 `team-check`。

## 文件记忆纪律

- 开工三读：`CHARTER.md` → `MEMORY.md`（相关章节）→ `BOARD.md` 中自己的任务。
- 收工两项必做：提交任务报告/证据；总设计师更新 BOARD。
- 条件触发：只有产生可复用的长期知识才更新 MEMORY。
- `STATUS.md`：固定头 + 最近完成 3 条；不写全量流水。
- `MEMORY.md`：稳定事实写来源；易变事实写「来源 + 最后验证日期 + 失效条件」；推翻旧结论用 `superseded by`。
- 容量：`MEMORY.md` ≤ 200 行、≤ 16 KB、单行 ≤ 500 字符；`BOARD.md` ≤ 16 KB、活跃任务建议 ≤ 15 张。

## 加人 / 减人

只在以下情况加长期下属：

- 现有下属长期排队（同一角色 ≥2 个任务等待）
- 出现新的稳定领域，且与现有所有权不重叠
- 跨项目复用，且项目规则可以隔离

流程：写边界 → 建 `roles/<role>/{CHARTER,MEMORY,STATUS}.md` → 建项目 agent 配置 → 登记 `sessions.json` → 更新 `PROTOCOL`/`AGENTS.md` 的文件所有权 → 入职任务先只读盘点。

退休：停止派新任务 → 确认没有 `DOING` 和未完成长操作 → 标 `retired` → 保留历史。建议上限 4–6 个长期下属。

## 常见错误

- 恢复时直接改业务代码：先把状态对账做完。
- 下属失联后继续用旧 sessionID：先二次确认，仍失败才重建。
- 多人同时改 `BOARD.md`：下属不写 BOARD，由总设计师统一写。
- 恢复时读全量 `MEMORY.md`：只看 `STATUS.md` 固定头。
- 把 DONE 留在活跃板：当天移入 archive，否则 BOARD 会重新膨胀。
- 把项目专属规则写进通用 skill：留在项目 `PROTOCOL.md`/`CHARTER.md`。
- 为了一次性任务建长期团队：直接做，别加调度成本。

## 项目差异（不要写进本 skill）

- 目录所有权、共享文件、红线、验收命令
- 权限、git/部署流程、生产边界
- 产品与设计规范、领域术语
- 角色数量与名称（从 `sessions.json` 读取）

## 模板与脚本

- `templates/PROTOCOL.md`
- `templates/ARCHITECT.md`
- `templates/CHARTER.md`
- `templates/MEMORY.md`
- `templates/STATUS.md`
- `templates/BOARD.md`
- `templates/archive/YYYY-MM.md`
- `templates/HANDOFF.md`
- `templates/RECOVERY.log.md`
- `templates/START.md`
- `templates/sessions.json`

复制到项目 `docs/team/` 后替换 `<...>` 占位符。

检查脚本：

```bash
node scripts/team-check.mjs <项目根目录>
node scripts/team-check.mjs <项目根目录> --json
node scripts/team-check.mjs <项目根目录> --strict
```

脚本路径相对本 skill 目录；不传参数时检查当前目录。`--strict` 让 WARNING 也返回非零退出码。脚本永远不修改文件。
