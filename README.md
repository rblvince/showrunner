<!-- rblvince showcase README: the "film sheet". Same sections, same order, in every project. -->
<p align="center">
  <img src="docs/brand/banner.png" alt="SHOWRUNNER: One board for the whole series." width="100%">
</p>

<p align="center">
  <img alt="React 19 and TypeScript" src="https://img.shields.io/badge/React%2019-TypeScript-3446c4">
  <img alt="Vite and Tailwind" src="https://img.shields.io/badge/Vite-Tailwind%20v4-3446c4">
  <img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-3446c4">
  <img alt="42 tests" src="https://img.shields.io/badge/tests-42%20passing-1e7a4f">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-3a4166">
</p>

> **Logline.** A production stripboard for a vertical anime series made with AI tools: every
> episode is a strip, every stage a row, and a red ring marks what to do next. It runs the chain of
> gears that guard the series against slop, follows the run live, and leaves the calls that matter,
> which notes to keep, which shot plan, which voice take, to a human.

## On screen

![The board: episode 1 of the demo series, its script partly done, critique failed, 4 of 7 shots rendered](docs/screens/board.png)

The board, on the invented demo series. Each cell says what is done and, when it is not, why.

![The episode page: run options, past runs with their reports, Red Pen's notes, the shot plan and voice takes](docs/screens/episode.png)

The episode page: run the chain, read what each gear wrote, then make your calls.

## Cast

| Role | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind v4, React Router |
| Backend | [Backlot](https://github.com/rblvince/backlot), a FastAPI service that runs the gears and streams progress over server-sent events |
| Gears | Chekhov (continuity), Red Pen (critique), Shot Caller (shot plan), Take Two (voice takes), Puntata (render) |
| Archive | [Moviola](https://github.com/rblvince/moviola), scene search over a film archive with pgvector |
| Serving | nginx behind Docker Compose |
| Tests | Vitest and Testing Library, with Backlot faked behind `fetch` |

## Behind the scenes

- **A stripboard, not a dashboard.** Film productions already plan on strips and boards; reading an
  episode as a column of stages makes the next step visible without a single chart.
- **The gears suggest, you decide.** Red Pen's notes, the shot plan and the voice takes each wait
  for a human call, and those calls are kept with the episode so the next run respects them.
- **Nothing leaves the machine by default.** Red Pen's judge sends the script to an outside model,
  so it stays off until you tick it. The Archive uses Moviola's search only; its paid `/ask` is not
  wired in.
- **Backlot is never published.** It has no authentication and a run starts real processes, so in
  Docker only the board reaches it, and the board itself binds to `127.0.0.1`.
- **A demo series ships with it.** The real series stays private; the board shows an invented one,
  *Low Signal*, unless you point it at your own.

## Shoot it yourself

With Docker, from a full checkout of the lab (Backlot builds from the folder above, next to its gears):

```sh
docker compose up --build     # then open http://127.0.0.1:8080
```

`SERIES_DIR` (the Puntata folder to read, mounted read-only) and `SERIES` (its name) switch from the
demo series to your own. `MOVIOLA_URL` points the Archive at Moviola, by default on the host's port
8000. Voice takes need Take Two's local voices, which the Docker image does not carry: picking a
take works only in the dev setup below.

For development:

```sh
# in ../backlot
uv run backlot serve                          # API on 127.0.0.1:8100
# in ../moviola, only for the Archive
docker compose --profile app up -d --wait     # API on 127.0.0.1:8000
# here
pnpm install
pnpm dev                                      # http://127.0.0.1:5173
```

Vite proxies `/api` to Backlot and `/moviola` to Moviola; `BACKLOT_URL` and `MOVIOLA_URL` move them.

## Dailies

```sh
pnpm test        # 42 tests: the board, the episode page, your calls, live progress, the Archive
pnpm coverage    # 98% of statements
pnpm lint        # oxlint
pnpm typecheck
```

CI runs all four, builds the app and builds the Docker image.

## Credits

Written and directed by **Vincent** ([@rblvince](https://github.com/rblvince)), built with Claude Code as an AI pair programmer.
MIT license.

<p align="center"><img src="docs/brand/logo.png" alt="rblvince clapperboard mark" width="32"></p>
