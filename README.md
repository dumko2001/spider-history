# Spider History

Spider History is a public, read-only demo for exploring historical causality as a legible web instead of an overwhelming global graph.

The current seed corpus is `India, 1857-2025`. The product intent is to let someone open the app and understand, in seconds, how events, people, organizations, places, concepts, eras, and years connect across time.

## Core Idea

This project is intentionally not trying to show "everything at once."

The main interface is a `node-centered causal web`:

- Pick one thing.
- Recenter the graph around it.
- Make parents, grandparents, consequences, references, and neighbors obvious.
- Keep chronology visible through a secondary `timeline spine`.
- Let chat stay grounded inside the local graph instead of pretending to know the whole world.

That tradeoff is the heart of the demo:

- `Taste`: choose legibility over infinite noise.
- `Judgment`: build one strong country slice well before expanding scope.
- `Shipping ability`: keep the demo deployable, browsable, and understandable.
- `Originality`: make historical structure feel alive, not like a static encyclopedia.

## What Exists Today

The current implementation ships:

- A `Next.js` App Router frontend
- A `YAML-backed` canonical vault
- Generated graph artifacts for fast read-only serving
- A `node-centered causal web` as the primary view
- A `timeline spine` as the secondary view
- A `guided story` entry path plus free exploration
- A right-side inspector with summaries, backlinks, and sources
- A grounded chat route using `Vercel AI SDK`, with a deterministic fallback when no AI key is present
- Mobile-first layout with simple mode tabs and a desktop research cockpit layout

Current generated corpus:

- `221` nodes
- `746` edges
- `5` guided story anchor steps
- `4` top-level collections
- `8` eras

## Product Shape

### First-use experience

The app opens with a guided narrative path and immediate free-explore access.

The intended mental model is:

1. Start from a strong historical anchor.
2. See the local web around it.
3. Follow causality, institutions, and memory outward.
4. Use the timeline only to stay oriented, not as the only way to navigate.

### Main UI

- `Center`: spiderweb graph around the selected node
- `Left rail`: filters, collections, guided story, search, and scope controls
- `Right rail`: node details, metadata, backlinks, sources, and chat
- `Bottom rail / mobile panel`: compact timeline spine

### Visual rules

- Every thing can be a node
- Nodes with more ties and importance appear larger
- Ongoing and recent nodes are visually distinct
- Edges use different tones for causal, membership, place, time, reference, and tension relationships
- Selection reduces complexity by spotlighting the most relevant local neighborhood

## Architecture

### Stack

- `Next.js 15`
- `React 19`
- `TypeScript`
- `YAML`
- `Graphology`
- `Vercel AI SDK`
- `AI Gateway` compatible chat route

### Canonical data model

The source of truth is the file vault under [`vault/`](/Volumes/Crucial_X9/DEV/spider-history/vault).

Each node is a YAML file with this shape:

- `id`
- `type`
- `label`
- `summary`
- `time.start`
- `time.end`
- `time.display`
- `time.ongoing`
- `geo`
- `parents`
- `links`
- `sources`
- `aliases`
- `tags`
- `updated_at`
- `confidence`

Optional `note.md` files add extra human-readable context without changing the canonical structured record.

Every folder also has a `_manifest.yml` file so agents and future tooling can understand a collection without opening every child file.

### Current node types

- `country`
- `era`
- `event`
- `person`
- `place`
- `org`
- `concept`
- `year`

### Current relation types

- `caused`
- `influenced`
- `organized`
- `responded_to`
- `preceded`
- `occurred_in`
- `centered_on`
- `member_of`
- `led_by`
- `authored`
- `governed_by`
- `shaped`
- `references`
- `constitutionalized`
- `contested`
- `expanded_to`
- `coalition_with`
- `implemented`
- `accelerated`
- `triggered`

### Generated artifact layer

The deployed app reads prebuilt files from [`generated/`](/Volumes/Crucial_X9/DEV/spider-history/generated):

- [`generated/graph.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/graph.json): nodes, edges, guided story, collections
- [`generated/backlinks.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/backlinks.json): incoming references by node
- [`generated/timeline.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/timeline.json): eras and milestones
- [`generated/neighborhoods.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/neighborhoods.json): bounded graph neighborhoods for fast recentering
- [`generated/search.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/search.json): lightweight search index
- [`generated/evidence.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/evidence.json): compact node evidence for chat
- [`generated/manifests.json`](/Volumes/Crucial_X9/DEV/spider-history/generated/manifests.json): summarized folder views

This keeps runtime simple and Vercel-friendly: the app serves a static-derived knowledge layer instead of mutating data in production.

## Repository Layout

```text
app/
  api/
    chat/
    graph/
    node/[id]/
  globals.css
  layout.tsx
  page.tsx
components/
  spider-history-app.tsx
generated/
lib/
  data.ts
  schema.ts
  types.ts
scripts/
  seed-vault.ts
  build-index.ts
vault/
  _manifest.yml
  countries/
    india/
```

## Key Files

- [`components/spider-history-app.tsx`](/Volumes/Crucial_X9/DEV/spider-history/components/spider-history-app.tsx): main UI, graph, timeline, inspector, chat shell, mobile tabs
- [`app/api/chat/route.ts`](/Volumes/Crucial_X9/DEV/spider-history/app/api/chat/route.ts): grounded chat retrieval and streaming response
- [`app/api/graph/route.ts`](/Volumes/Crucial_X9/DEV/spider-history/app/api/graph/route.ts): filtered graph payload
- [`app/api/node/[id]/route.ts`](/Volumes/Crucial_X9/DEV/spider-history/app/api/node/[id]/route.ts): single-node detail payload
- [`scripts/seed-vault.ts`](/Volumes/Crucial_X9/DEV/spider-history/scripts/seed-vault.ts): seed corpus authoring script for India, 1857-2025
- [`scripts/build-index.ts`](/Volumes/Crucial_X9/DEV/spider-history/scripts/build-index.ts): artifact generation, importance scoring, backlinks, manifests, timeline

## How the Chat Layer Works

The chat layer is intentionally narrow and grounded.

Current behavior:

1. Parse the user query and optional selected node.
2. Resolve a focus node from current selection or local search matches.
3. Expand only a bounded neighborhood around that node.
4. Build a compact evidence pack from YAML summaries, note excerpts, and linked ids.
5. Answer only from that local pack.
6. End with cited node ids.

If `AI_GATEWAY_API_KEY` is available, the route streams via `Vercel AI SDK`.

If not, the route still works in demo mode by returning a deterministic local response built from the evidence pack. That means the app remains deployable even before AI credentials are wired in.

## Local Development

### Requirements

- `Node.js 20+`
- `npm`

### Install

```bash
npm install
```

### Generate the vault and indexes

```bash
npm run generate
```

### Start development

```bash
npm run dev
```

### Production build

```bash
npm run build
```

## Environment Variables

The only checked-in env example is:

```bash
AI_GATEWAY_API_KEY=
```

Notes:

- Without `AI_GATEWAY_API_KEY`, chat uses grounded fallback mode.
- The current chat route also accepts `VERCEL_OIDC_TOKEN` as a fallback secret source, but `AI_GATEWAY_API_KEY` is the intended setup for a real hosted demo.

## Deployment

This repo is designed for `Vercel`.

### Intended deployment mode

- Public `vercel.app` URL
- Read-only runtime
- Prebuilt graph artifacts
- GitHub-connected project for auto-deploys

### Current deployment status

The demo is currently live at:

- [spider-history.vercel.app](https://spider-history.vercel.app)

Current production deployment details:

- Project: `dumkoraj-7040s-projects/spider-history`
- Deployment id: `dpl_pDer955b8sdWYFW4D4BCavpapakX`
- Inspector: [vercel.com/dumkoraj-7040s-projects/spider-history/pDer955b8sdWYFW4D4BCavpapakX](https://vercel.com/dumkoraj-7040s-projects/spider-history/pDer955b8sdWYFW4D4BCavpapakX)

### Deploy with CLI

```bash
npx vercel --prod
```

If the project has not been linked locally yet, the CLI will create or connect a Vercel project and write local project metadata.

### Deploy with Git integration

1. Push to the public GitHub repo.
2. Import the repo into Vercel.
3. Add `AI_GATEWAY_API_KEY` if you want hosted streaming chat instead of fallback mode.
4. Deploy.

Current caveat:

- Direct CLI production deploy works.
- GitHub auto-linking did `not` complete during deployment because the Vercel account needs a GitHub `Login Connection` configured first.

## Public Repo

Current public repository:

- [github.com/dumko2001/spider-history](https://github.com/dumko2001/spider-history)

Current public demo:

- [spider-history.vercel.app](https://spider-history.vercel.app)

## What Has Been Done

- Chosen a narrow, strong scope: `India, 1857-2025`
- Implemented a real multi-type graph model
- Built a YAML canonical vault with folder manifests
- Generated artifact indexes for runtime speed
- Implemented guided story plus free exploration
- Implemented graph, timeline, inspector, and mobile tab structure
- Implemented node sizing based on hybrid importance
- Added visual distinction for ongoing and recent nodes
- Added grounded chat with AI SDK compatibility and fallback mode
- Made the app suitable for public Vercel hosting
- Pushed the code to a public GitHub repo
- Linked and deployed the project to Vercel production

## What Is Intentionally Not in v1

- No hosted editing UI
- No multi-country scope
- No raw "whole world" galaxy as the default view
- No automated ingestion pipeline exposed to users
- No long-term persistence for chat logs, saved views, or user accounts
- No claim that the current dataset is exhaustive

These are omissions by design, not missing polish.

## What Still Needs Work

### Product / UX

- The timeline is still denser than ideal and could be made calmer
- The graph is already legible, but the opening story path could be even more dramatic and self-explanatory
- Search relevance is lightweight and can be improved
- Some mobile interactions can be made smoother

### Data / knowledge layer

- Expand beyond the current `221` seeded nodes without losing clarity
- Improve provenance depth for modern and recent nodes
- Add stronger review workflows for imported or updated facts
- Add better note coverage across more key nodes

### Chat / retrieval

- Make retrieval filters respect relation types and time ranges more explicitly
- Return richer source citations, not just node ids
- Add more explicit refusal behavior for weak evidence cases
- Add support for scoped prompts such as "causes only" or "constitutional chain only"

### Platform / infra

- Add a GitHub Login Connection inside Vercel so repo-based auto-deploys can complete cleanly
- Add production environment variables in Vercel
- Optionally add analytics, saved scopes, or export features after the core interaction is proven

## Next Recommended Steps

If someone picks this up next, the best order is:

1. Verify the public URL on mobile and desktop.
2. Add the GitHub Login Connection in Vercel so auto-deploys work from the public repo.
3. Add `AI_GATEWAY_API_KEY` in Vercel for hosted streaming chat.
4. Improve the timeline density and labeling.
5. Strengthen the guided story into a sharper opening narrative.
6. Expand the seed graph carefully toward `300-400` high-quality nodes before adding broader world scope.
7. Improve citation rendering in the chat layer.

## Decision Log

Important decisions made so far:

- `YAML is the source of truth`
- `Generated artifacts are the runtime layer`
- `Node-centered graph` is the primary visualization
- `Timeline spine` is secondary, not primary
- `Grounded chat` is bounded to local graph evidence
- `Read-only hosted demo` is the right v1 scope
- `Mobile-first tabs + desktop cockpit` is the right layout split
- `India, 1857-2025` is the launch corpus

## Notes for Future Contributors

When changing this project, protect these properties:

- Do not turn the default view into an unreadable full-galaxy graph
- Do not let chat answer outside the evidence pack
- Do not replace the YAML vault with a hidden opaque store unless the editability story improves
- Do not expand scope faster than the visualization can stay legible
- Do not optimize for polish at the expense of the core interaction

The point of Spider History is not just to look clever. The point is to make historical structure feel obvious, explorable, and memorable.
