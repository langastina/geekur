# Flowcore resources for Leypur

Leypur is being implemented dataflow-first. Flowcore is the canonical event backbone, Flowcore Pathways is the orchestration/projection layer, and the UI must eventually dispatch typed commands and consume read models rather than owning a parallel game state machine.

This document records Task 0 decisions from the Leypur Flowcore Pathways implementation plan.

## Verified resources

Tenant:

- name: `langastina`
- access verified with Flowcore MCP/CLI on 2026-05-01

Data core:

- name: `leypur`
- id: `be939f2f-492e-4d49-a966-b3177bc157be`
- access control: `private`
- purpose: canonical Leypur event backbone for game sessions, bingo slips, wheel decisions, strategy, and projections

Flow types:

| Flow type | ID | Purpose |
|---|---|---|
| `game-session` | `045cbd48-d188-498c-ad49-44fa7501a834` | Game session lifecycle events |
| `bingo-slip` | `b56d6af7-e443-446c-ae94-940eecb54a09` | Slip generation, called numbers, marks, corrections, and bingo detection events |
| `wheel` | `8a5174cc-114c-4843-bb86-3831eeffc2c1` | Wheel rounds, spins, stop/continue decisions, and final prizes |
| `strategy` | `4e39116b-c5db-4f52-9cde-ead2e72f2f6f` | Expected-value and recommendation events |
| `projection` | `88a3514b-e911-4369-9b0e-da8163e28047` | Read-model projection and pathway diagnostic events |

Use hyphenated Flowcore flow type resource names. Application event aliases may still use versioned dot names such as `game_session.created.0`.

## Local Pathways approach

For the first Leypur slices, use a local/development Pathways harness rather than polished UI or production deployment work.

Decisions:

- v1 starts with the existing `langastina/leypur` private data core.
- The first local runtime should be development/in-process Pathways execution for fast tests and replay.
- Production Pathways mode remains open. Do not lock managed vs virtual production mode until the command/event model and projections are stable.
- Command writes must be retry-safe from the first contract slice with `commandId`, `idempotencyKey`, and `correlationId`.
- Browser-facing code must not write arbitrary raw Flowcore events directly.

## Environment variables

Copy `.env.example` and fill only local secrets outside Git.

Required for Flowcore/Pathways work:

- `FLOWCORE_TENANT=langastina`
- `FLOWCORE_DATA_CORE=leypur`
- `FLOWCORE_BASE_URL`
- `FLOWCORE_API_KEY`
- `FLOWCORE_PATHWAY_NAME=leypur`
- `FLOWCORE_PATHWAY_MODE=development`
- `FLOWCORE_RUNTIME_ENV=development`

Existing local services:

- `PORT=3001`
- `FRONTEND_PORT=3002`
- `SYNC_API_PORT=3001`
- `SYNC_API_BASE_URL=http://localhost:3001`

## Verification command

Prerequisites:

- Flowcore CLI installed.
- `flowcore login` completed or an authenticated Flowcore CLI profile is available.

Run:

```bash
bun run verify:flowcore
```

The command verifies that the configured tenant/data core exists and that all required flow types are present.

The script accepts these overrides:

```bash
FLOWCORE_TENANT=langastina FLOWCORE_DATA_CORE=leypur bun run verify:flowcore
```

## Task 0 exit criteria status

- `langastina` tenant access: verified through tenant list permissions.
- `leypur` data core decision: explicit and already provisioned as private.
- Flow types: verified as `game-session`, `bingo-slip`, `wheel`, `strategy`, and `projection`.
- UI work is not blocked on infrastructure naming.
