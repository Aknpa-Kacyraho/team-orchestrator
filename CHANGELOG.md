# Changelog

## 2.0.0 — 2026-12-02

- 确立单一任务真相：`BOARD.md` 只放活跃任务，DONE/CANCELLED 归档到 `archive/YYYY-MM.md`。
- `STATUS.md` 改为固定头汇报快照，不再拥有任务状态；新增 `HANDOFF.md`、`RECOVERY.log.md`。
- `sessions.json` 升级为 v2（`version` + `roles`），不再存 `currentTask`。
- `team-check.mjs` 重写：校验任务状态、Owner、证据、依赖、STATUS 一致性、容量与旧格式。
- `/team` 默认只读状态检查；新增 `/team-check`、`/team-recover`。
- 恢复流程区分 `UNRESPONSIVE` 与 `SUSPECTED_LOST`，不因一次 ping 失败丢弃 sessionID。
- 收工从「三写」改为「两项必做 + MEMORY 条件触发」。
- 新增迁移章节与 fixture 测试。

## 1.0.0 — 2026-11-30

- 初始版本：1+N 协议、模板、`/team` 命令与只读检查脚本。
