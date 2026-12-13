# Gantry Fleet OS

Concept for a multi-tenant construction fleet and equipment platform: live map, machine telemetry, fleet dashboard, vehicles, drivers, maintenance, alerts with ranked alternative plans, and a rental hours ledger.

All tenants, assets, people and figures are simulated. Nothing here is connected to real devices.

## View

- Prototype: `index.html` (desktop, 1280 px and wider)
- Presentation board: `board.html`, exported to `board/gantry-fleet-os-board.png`
- Individual screens: `board/screens/`

![Presentation board](board/gantry-fleet-os-board.png)

## Run locally

```
python3 -m http.server 8765
```

Open http://localhost:8765. No build step. The map uses MapLibre GL with OpenFreeMap tiles (© OpenStreetMap contributors) and needs a network connection.

Use the Live / Loading / Empty / Error switch in the top bar to see each state on every screen.

## Regenerate the board images

```
pip install playwright
python3 -m http.server 8765 &
CHROME=/path/to/chrome python3 tools/capture.py
```

## Structure

- `assets/css/tokens.css`: colour roles, type, spacing, radius, motion
- `assets/css/app.css`: components and screen layout
- `assets/js/data.js`: simulated data, deterministic
- `assets/js/app.js`: screens and routing
- `assets/js/system.js`: foundations, components and states, shared by the app and the board

## Proposal

[docs/PROPOSAL.md](docs/PROPOSAL.md) covers architecture and stack, data model, device integration, billing formulas, alerts and plan ranking, RBAC, audit, 2FA, API plan, scaling, roadmap, effort and risks. Board sections 07 to 11 summarise it.
