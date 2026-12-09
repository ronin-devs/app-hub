# frontend

前端组负责。技术栈、视觉风格、组内分工由前端组在开工会（12/13）上决定，写进 docs/DECISIONS.md。\
Owned by the frontend group. The stack, visual style and roles are decided by the group at the kickoff (12/13) and recorded in docs/DECISIONS.md.

必须满足的约束见 docs/ARCHITECTURE.md 第 4 节；数据只从 docs/API.md 的接口拿。\
Required constraints are in docs/ARCHITECTURE.md section 4; data comes only from the endpoints in docs/API.md.

开发时在 `backend/` 里运行 `npm run dev:api`，就能在 http://localhost:4000/api/apps.json 拿到样例数据。\
While developing, run `npm run dev:api` in `backend/` to get sample data at http://localhost:4000/api/apps.json.
