# Agent Guidance

Always run a design phase before writing any implementation code, even when the request does not mention design. The design phase records the goal, gap analysis, schema/workflow changes, and acceptance criteria in `docs/requirements/phase-NN-*.md`, and registers the phase in [PLAN.md](PLAN.md) and [TASKS.md](TASKS.md). Only after that is recorded should implementation begin.

Work phase-by-phase from [PLAN.md](PLAN.md). Before coding a new phase, read the control documents, inspect the current implementation, update tasks, implement only the scoped increment, validate it, review architecture and edge cases, then update progress and changelog.

Keep feature logic independent of infrastructure. Do not introduce secrets or service SDK details into presentation, application, or domain code.
