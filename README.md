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

The red ring marks the next step: the first stage that is not done.

## Run it

```bash
# in progetti/backlot
uv run backlot serve          # API on 127.0.0.1:8100

# here
pnpm install
pnpm dev                      # http://127.0.0.1:5173, /api is proxied to Backlot
```

`BACKLOT_URL` points the proxy somewhere else. Both servers bind to localhost only: Backlot has no
authentication, and a run starts real processes on this machine.

Red Pen's judge is off unless you tick it, because it sends the script to an outside model.

## Develop

```bash
pnpm test       # Vitest + Testing Library, Backlot faked behind fetch
pnpm coverage
pnpm lint       # oxlint
pnpm typecheck
```

Status: v0.2, the board, the episode page and your calls: keep or dismiss Red Pen's notes, approve the shot
plan, pick voice takes. Next: live progress and a search across Cineteca and Moviola.
