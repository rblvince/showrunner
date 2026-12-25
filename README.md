# Showrunner

The series, from script to render, on one board. Showrunner is the web front of
[Backlot](../backlot): it shows every episode as a strip on a production stripboard, one row per
stage, and lets you run the chain of gears and read what each one wrote.

| Stage | Gear |
|---|---|
| Continuity | Chekhov |
| Critique | Red Pen |
| Shot plan | Shot Caller |
| Voice takes | Take Two |
| Render | Puntata |

The red ring marks the next step: the first stage that is not done. While a run goes, the board
follows it stage by stage (Backlot streams it over server-sent events).

**Archive** searches [Moviola](../moviola), the scene archive behind Cineteca: describe a moment
and it lists the scenes from its films that come closest. Search only: Moviola's `/ask`, which
calls a paid model, is not wired in.

## Run it

```bash
# in progetti/backlot
uv run backlot serve          # API on 127.0.0.1:8100

# in progetti/moviola, only for the Archive
docker compose --profile app up -d --wait   # API on 127.0.0.1:8000

# here
pnpm install
pnpm dev                      # http://127.0.0.1:5173, /api goes to Backlot, /moviola to Moviola
```

`BACKLOT_URL` and `MOVIOLA_URL` point the proxies somewhere else. Both servers bind to localhost only: Backlot has no
authentication, and a run starts real processes on this machine.

Red Pen's judge is off unless you tick it, because it sends the script to an outside model.

## Develop

```bash
pnpm test       # Vitest + Testing Library, Backlot faked behind fetch
pnpm coverage
pnpm lint       # oxlint
pnpm typecheck
```

Status: v0.3, the board, the episode page, your calls (keep or dismiss Red Pen's notes, approve the
shot plan, pick voice takes), live run progress and the Archive. Next: Docker Compose and CI.
