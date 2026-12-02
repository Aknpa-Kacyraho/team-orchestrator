---
description: 团队结构轻量检查（不读 STATUS）
---

使用 skill 工具加载 `team-orchestrator`，然后用 skill 提供的 `scripts/team-check.mjs` 检查当前项目：

- 只读 `BOARD.md`、`archive/`、`sessions.json` 与角色目录结构。
- 不读各角色 `STATUS.md`，不 ping 下属，不改文件。
- 汇报 ERROR / WARNING 摘要；`--strict` 可作为提交前门禁。

如果检查器报告旧格式看板，提示用户按 `docs/team/migration/` 迁移，不要自动改写。
