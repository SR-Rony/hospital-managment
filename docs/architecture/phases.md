# Development Phases

This project is built sequentially, phase by phase, per the approved
Phase 0 architecture (`PHASE-0-ARCHITECTURE.md` and
`PHASE-0-ARCHITECTURE-REVISED.md` in this directory). Each phase has
explicit acceptance criteria and is verified (typecheck, lint, tests,
build) before the next phase begins.

| Phase | Scope |
|---|---|
| 0 | Architecture & planning (approved) |
| **1** | **Project foundation — current phase** |
| 2 | Design system |
| 3 | Authentication |
| 4 | RBAC & authorization |
| 5 | Healthcare governance engine |
| 6 | Public website (full content/CMS-ready) |
| 7 | Patient management |
| 8 | Doctor & staff management |
| 9 | Appointments |
| 10 | Medical records |
| 11 | Prescriptions & pharmacy |
| 12 | Laboratory |
| 13 | Radiology |
| 14 | Admissions & beds |
| 15 | Billing & payments |
| 16 | Notifications & messaging |
| 17 | CMS |
| 18 | Reports & analytics |
| 19 | Security hardening |
| 20 | Testing (comprehensive) |
| 21 | Performance optimization |
| 22 | Production readiness |

Do not implement functionality from a later phase inside an earlier one,
even if it looks convenient — this keeps each phase's acceptance criteria
meaningful and reviewable.
