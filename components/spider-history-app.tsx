"use client";

import { startTransition, useDeferredValue, useState } from "react";
import clsx from "clsx";
import {
  Bot,
  CalendarRange,
  ChevronRight,
  Compass,
  Filter,
  GitBranch,
  Map as MapIcon,
  MessageSquareText,
  Orbit,
  Search,
} from "lucide-react";

import type {
  BacklinkRecord,
  EvidenceRecord,
  GraphArtifact,
  GraphEdgeRecord,
  GraphNodeRecord,
  ManifestRecord,
  NeighborhoodRecord,
  SearchRecord,
  TimelineArtifact,
} from "@/lib/types";

type Props = {
  graph: GraphArtifact;
  backlinks: Record<string, BacklinkRecord[]>;
  timeline: TimelineArtifact;
  neighborhoods: Record<string, NeighborhoodRecord>;
  search: SearchRecord[];
  evidence: Record<string, EvidenceRecord>;
  manifests: Record<string, ManifestRecord>;
};

type MobileTab = "graph" | "timeline" | "inspect";
type ChatMessage = {
  role: "assistant" | "user";
  content: string;
};

const typeLabels: Record<GraphNodeRecord["type"], string> = {
  country: "Country",
  era: "Era",
  event: "Event",
  person: "Person",
  place: "Place",
  org: "Org",
  concept: "Concept",
  year: "Year",
};

const edgeToneClass: Record<GraphEdgeRecord["tone"], string> = {
  causal: "edge-causal",
  membership: "edge-membership",
  place: "edge-place",
  time: "edge-time",
  reference: "edge-reference",
  tension: "edge-tension",
};

const hash = (value: string) =>
  value.split("").reduce((acc, char) => acc * 31 + char.charCodeAt(0), 7);

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function formatConfidence(value: number) {
  return `${Math.round(value * 100)}%`;
}

function formatTemporalStatus(status: GraphNodeRecord["temporalStatus"]) {
  if (status === "recent") return "Recent / volatile";
  if (status === "ongoing") return "Ongoing";
  return "Historical";
}

function GraphCanvas({
  nodes,
  edges,
  selectedId,
  primaryIds,
  guidedIds,
  onSelect,
}: {
  nodes: GraphNodeRecord[];
  edges: GraphEdgeRecord[];
  selectedId: string;
  primaryIds: Set<string>;
  guidedIds: Set<string>;
  onSelect: (id: string) => void;
}) {
  const focus = nodes.find((node) => node.id === selectedId) ?? nodes[0];
  const primaryNodes = nodes.filter((node) => primaryIds.has(node.id) && node.id !== selectedId);
  const outerNodes = nodes.filter((node) => !primaryIds.has(node.id) && node.id !== selectedId);
  const positions = new Map<string, { x: number; y: number; radius: number }>();
  const typeAngle: Record<GraphNodeRecord["type"], number> = {
    country: -Math.PI * 0.92,
    era: -Math.PI * 0.65,
    event: -Math.PI * 0.18,
    person: Math.PI * 0.12,
    place: Math.PI * 0.42,
    org: Math.PI * 0.7,
    concept: Math.PI * 0.9,
    year: Math.PI * 1.18,
  };

  positions.set(focus.id, { x: 0, y: 0, radius: 34 });

  primaryNodes.forEach((node, index) => {
    const spread = primaryNodes.length > 1 ? index / primaryNodes.length - 0.5 : 0;
    const angle = typeAngle[node.type] + spread * 1.6 + (hash(node.id) % 19) * 0.008;
    const radius = 168 + (hash(node.id) % 23);
    const yearOffset = ((node.time.start - 1857) / (2025 - 1857) - 0.5) * 110;
    positions.set(node.id, {
      x: Math.cos(angle) * radius + yearOffset * 0.18,
      y: Math.sin(angle) * radius,
      radius: clamp(node.hybridImportance * 0.72, 10, 24),
    });
  });

  outerNodes.forEach((node, index) => {
    const spread = outerNodes.length > 1 ? index / outerNodes.length - 0.5 : 0;
    const angle = typeAngle[node.type] + spread * 2.2 + (hash(node.id) % 37) * 0.01;
    const radius = 284 + (hash(node.id) % 41);
    const timeNorm = (node.time.start - 1857) / (2025 - 1857);
    const x = Math.cos(angle) * radius + (timeNorm - 0.5) * 160;
    const y = Math.sin(angle) * radius * 0.82 + (guidedIds.has(node.id) ? -34 : 0);
    positions.set(node.id, {
      x,
      y,
      radius: clamp(node.hybridImportance * 0.52, 8, 18),
    });
  });

  return (
    <div className="graph-shell">
      <div className="graph-caption">
        <Orbit size={16} />
        <span>The web recenters around the selected node so causality stays legible.</span>
      </div>
      <svg viewBox="-470 -360 940 720" className="graph-canvas" role="img" aria-label="Historical causal web">
        <defs>
          <radialGradient id="focusGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="rgba(242, 205, 113, 0.36)" />
            <stop offset="100%" stopColor="rgba(242, 205, 113, 0)" />
          </radialGradient>
          <radialGradient id="canvasMist" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="rgba(33, 44, 48, 0.34)" />
            <stop offset="100%" stopColor="rgba(4, 8, 10, 0)" />
          </radialGradient>
        </defs>

        <circle cx="0" cy="0" r="340" fill="url(#canvasMist)" />
        <circle cx="0" cy="0" r="194" className="graph-ring graph-ring-primary" />
        <circle cx="0" cy="0" r="315" className="graph-ring graph-ring-secondary" />
        <circle cx="0" cy="0" r="84" className="graph-ring graph-ring-focus" />

        {edges.map((edge) => {
          const source = positions.get(edge.source);
          const target = positions.get(edge.target);
          if (!source || !target) return null;
          const curveLift = edge.tone === "causal" ? -22 : edge.tone === "tension" ? 18 : 6;
          const midX = (source.x + target.x) / 2;
          const midY = (source.y + target.y) / 2 + curveLift;

          return (
            <path
              key={edge.id}
              d={`M ${source.x} ${source.y} Q ${midX} ${midY} ${target.x} ${target.y}`}
              className={clsx("graph-edge", edgeToneClass[edge.tone])}
            />
          );
        })}

        {nodes.map((node) => {
          const position = positions.get(node.id);
          if (!position) return null;
          const isSelected = node.id === selectedId;
          const showLabel =
            isSelected ||
            primaryIds.has(node.id) ||
            guidedIds.has(node.id) ||
            (node.tags.includes("anchor") && node.type !== "year");

          return (
            <g key={node.id} transform={`translate(${position.x} ${position.y})`}>
              {isSelected ? <circle cx="0" cy="0" r={58} className="node-focus-glow" /> : null}
              <circle
                role="button"
                tabIndex={0}
                aria-label={`Select ${node.label}`}
                className={clsx("graph-node", `type-${node.type}`, {
                  "is-selected": isSelected,
                  "is-primary": primaryIds.has(node.id),
                  "is-guided": guidedIds.has(node.id),
                  "is-recent": node.temporalStatus === "recent",
                })}
                r={position.radius}
                onClick={() => onSelect(node.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") onSelect(node.id);
                }}
              />
              <circle
                className="graph-node-core"
                r={Math.max(position.radius - 5, 4)}
              />
              {showLabel ? (
                <text
                  x="0"
                  y={position.radius + 18}
                  textAnchor="middle"
                  className={clsx("graph-label", {
                    "is-selected": isSelected,
                  })}
                >
                  {node.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TimelineRail({
  timeline,
  selectedId,
  onSelect,
  expanded = false,
  visibleIds,
}: {
  timeline: TimelineArtifact;
  selectedId: string;
  onSelect: (id: string) => void;
  expanded?: boolean;
  visibleIds: Set<string>;
}) {
  const milestones = timeline.milestones
    .filter((milestone) => {
      if (expanded) {
        return milestone.type !== "year" || milestone.id === selectedId;
      }

      if (milestone.id === selectedId) return true;
      if (milestone.type === "year") return false;
      if (milestone.importance >= 14) return true;
      return visibleIds.has(milestone.id) && milestone.importance >= 10;
    })
    .slice(0, expanded ? 64 : 22);

  return (
    <div className={clsx("timeline-shell", { expanded })}>
      <div className="timeline-header">
        <div>
          <p className="eyebrow">Timeline spine</p>
          <h3>Chronology without forcing the whole graph into a line</h3>
        </div>
        <div className="timeline-range">
          <CalendarRange size={16} />
          <span>1857 → 2025</span>
        </div>
      </div>
      <div className="timeline-track-wrap">
        <div className="timeline-track">
          {timeline.eras.map((era) => {
            const left = ((era.start - 1857) / (2025 - 1857)) * 100;
            const width = (((era.end ?? era.start) - era.start + 1) / (2025 - 1857 + 1)) * 100;
            return (
              <div
                key={era.id}
                className="timeline-era"
                style={{ left: `${left}%`, width: `${Math.max(width, 5)}%` }}
              >
                <span>{era.label}</span>
              </div>
            );
          })}

          {milestones.map((milestone) => {
            const left = ((milestone.year - 1857) / (2025 - 1857)) * 100;
            return (
              <button
                key={milestone.id}
                className={clsx("timeline-marker", {
                  "is-selected": milestone.id === selectedId,
                  "is-recent": milestone.status === "recent",
                })}
                style={{ left: `${left}%` }}
                onClick={() => onSelect(milestone.id)}
              >
                <span className="timeline-dot" />
                <span className="timeline-label">
                  <strong>{milestone.year}</strong>
                  <em>{milestone.label}</em>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ChatPanel({
  selectedNode,
  activeTypes,
}: {
  selectedNode: GraphNodeRecord;
  activeTypes: string[];
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Ask about causes, consequences, neighboring people, or why this node matters. I stay grounded in the linked graph context rather than pretending to know the whole world.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function submitChat(query: string) {
    if (!query.trim()) return;
    setMessages((current) => [...current, { role: "user", content: query }, { role: "assistant", content: "" }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          selectedId: selectedNode.id,
          activeTypes,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Chat request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((current) => {
          const next = [...current];
          next[next.length - 1] = { role: "assistant", content: acc };
          return next;
        });
      }
    } catch {
      setMessages((current) => {
        const next = [...current];
        next[next.length - 1] = {
          role: "assistant",
          content:
            "The chat stream did not complete, but the rest of the graph is still live. Try a shorter question or keep exploring from the inspector.",
        };
        return next;
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="panel chat-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Grounded chat</p>
          <h3>Ask from the web, not the whole internet</h3>
        </div>
        <Bot size={18} />
      </div>

      <div className="chat-context">
        <strong>Current focus</strong>
        <span>{selectedNode.label}</span>
      </div>

      <div className="chat-thread">
        {messages.map((message, index) => (
          <article
            key={`${message.role}-${index}`}
            className={clsx("chat-message", {
              "is-user": message.role === "user",
            })}
          >
            <span className="chat-role">{message.role === "user" ? "You" : "Graph"}</span>
            <p>{message.content || (isLoading ? "Tracing linked context..." : "")}</p>
          </article>
        ))}
      </div>

      <div className="prompt-grid">
        {[
          `Why does ${selectedNode.label} matter?`,
          `What are the main causes behind ${selectedNode.label}?`,
          `Which people and institutions connect most strongly to ${selectedNode.label}?`,
        ].map((prompt) => (
          <button key={prompt} className="prompt-chip" onClick={() => void submitChat(prompt)}>
            {prompt}
          </button>
        ))}
      </div>

      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          void submitChat(input);
        }}
      >
        <label className="sr-only" htmlFor="chat-input">
          Ask the graph
        </label>
        <textarea
          id="chat-input"
          value={input}
          rows={3}
          placeholder="Ask about causes, consequences, or neighboring nodes"
          onChange={(event) => setInput(event.target.value)}
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          <MessageSquareText size={16} />
          <span>{isLoading ? "Tracing..." : "Ask the graph"}</span>
        </button>
      </form>
    </section>
  );
}

export function SpiderHistoryApp({
  graph,
  backlinks,
  timeline,
  neighborhoods,
  search,
  evidence,
  manifests,
}: Props) {
  const [selectedId, setSelectedId] = useState(graph.guidedStory[0]?.id ?? graph.nodes[0]?.id ?? "india");
  const [mobileTab, setMobileTab] = useState<MobileTab>("graph");
  const [storyMode, setStoryMode] = useState(true);
  const [activeCollectionId, setActiveCollectionId] = useState(graph.collections[0]?.id ?? "guided-story");
  const [query, setQuery] = useState("");
  const [activeTypes, setActiveTypes] = useState<Set<string>>(
    new Set(["event", "person", "place", "org", "concept", "year", "era", "country"]),
  );
  const deferredQuery = useDeferredValue(query);

  const nodeById = new Map(graph.nodes.map((node) => [node.id, node]));

  const selectedNode = nodeById.get(selectedId) ?? graph.nodes[0];
  const selectedNeighborhood = neighborhoods[selectedNode.id] ?? {
    focusId: selectedNode.id,
    primary: [],
    expanded: [],
  };
  const currentCollection =
    graph.collections.find((collection) => collection.id === activeCollectionId) ??
    graph.collections[0];

  const searchResults = deferredQuery
    ? search
        .filter((entry) => activeTypes.has(entry.type))
        .map((entry) => ({
          ...entry,
          score: [entry.label, entry.summary, entry.aliases.join(" ")]
            .join(" ")
            .toLowerCase()
            .includes(deferredQuery.toLowerCase())
            ? (entry.label.toLowerCase().includes(deferredQuery.toLowerCase()) ? 2 : 1)
            : 0,
        }))
        .filter((entry) => entry.score > 0)
        .slice(0, 8)
    : [];

  const visibleIdSet = new Set<string>([
    selectedNode.id,
    ...selectedNeighborhood.primary,
    ...selectedNeighborhood.expanded,
    ...(storyMode ? graph.guidedStory.map((step) => step.id) : currentCollection?.nodeIds ?? []),
  ]);

  const filteredVisibleNodes = graph.nodes.filter(
    (node) => visibleIdSet.has(node.id) && activeTypes.has(node.type),
  );

  const filteredVisibleIds = new Set(filteredVisibleNodes.map((node) => node.id));
  const visibleEdges = graph.edges.filter(
    (edge) => filteredVisibleIds.has(edge.source) && filteredVisibleIds.has(edge.target),
  );
  const primaryIdSet = new Set(
    selectedNeighborhood.primary.filter((id) => filteredVisibleIds.has(id)),
  );
  const guidedIdSet = new Set(graph.guidedStory.map((step) => step.id));
  const selectedBacklinks = backlinks[selectedNode.id] ?? [];
  const selectedEvidence = evidence[selectedNode.id];
  const relevantManifests = Object.values(manifests)
    .filter((manifest) => manifest.path.includes("india"))
    .slice(0, 4);

  function selectNode(nextId: string, options?: { exitStory?: boolean; tab?: MobileTab }) {
    startTransition(() => {
      setSelectedId(nextId);
      if (options?.exitStory) setStoryMode(false);
      if (options?.tab) setMobileTab(options.tab);
    });
  }

  function toggleType(type: string) {
    setActiveTypes((current) => {
      const next = new Set(current);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next.size ? next : current;
    });
  }

  return (
    <main className="spider-app">
      <div className="ambient-grid" />
      <div className="app-shell">
        <aside className="left-rail panel">
          <div className="brand-lockup">
            <span className="brand-mark">SH</span>
            <div>
              <p className="eyebrow">Public demo</p>
              <h1>Spider History</h1>
            </div>
          </div>

          <p className="intro-copy">
            A readable web of India&apos;s history from 1857 to 2025. Start with a guided causal line, then break into free exploration without losing the thread.
          </p>

          <div className="mode-toggle">
            <button
              className={clsx({ active: storyMode })}
              onClick={() => setStoryMode(true)}
            >
              Guided story
            </button>
            <button
              className={clsx({ active: !storyMode })}
              onClick={() => setStoryMode(false)}
            >
              Explore freely
            </button>
          </div>

          <label className="search-field">
            <Search size={16} />
            <input
              value={query}
              placeholder="Search nodes, years, people, ideas"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          {searchResults.length ? (
            <div className="search-results">
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  className="search-result"
                  onClick={() => selectNode(result.id, { exitStory: true, tab: "graph" })}
                >
                  <span>
                    <strong>{result.label}</strong>
                    <em>{typeLabels[result.type]}</em>
                  </span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          ) : null}

          <section className="rail-section">
            <div className="section-header">
              <Filter size={15} />
              <h2>Types in view</h2>
            </div>
            <div className="type-grid">
              {Object.entries(typeLabels).map(([type, label]) => (
                <button
                  key={type}
                  className={clsx("type-chip", { active: activeTypes.has(type) })}
                  onClick={() => toggleType(type)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="rail-section">
            <div className="section-header">
              <Compass size={15} />
              <h2>Scopes</h2>
            </div>
            <div className="collection-list">
              {graph.collections.map((collection) => (
                <button
                  key={collection.id}
                  className={clsx("collection-card", {
                    active: collection.id === activeCollectionId,
                  })}
                  onClick={() => {
                    setActiveCollectionId(collection.id);
                    setStoryMode(false);
                  }}
                >
                  <strong>{collection.label}</strong>
                  <p>{collection.description}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rail-section">
            <div className="section-header">
              <GitBranch size={15} />
              <h2>Anchor path</h2>
            </div>
            <div className="story-list">
              {graph.guidedStory.map((step) => (
                <button
                  key={step.id}
                  className={clsx("story-step", {
                    active: selectedId === step.id,
                  })}
                  onClick={() => selectNode(step.id, { tab: "graph" })}
                >
                  <span className="story-title">{step.title}</span>
                  <span className="story-prompt">{step.prompt}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="rail-section manifest-section">
            <div className="section-header">
              <MapIcon size={15} />
              <h2>Memory manifests</h2>
            </div>
            <div className="manifest-list">
              {relevantManifests.map((manifest) => (
                <article key={manifest.id} className="manifest-card">
                  <strong>{manifest.label}</strong>
                  <p>{manifest.summary}</p>
                  <span>
                    {manifest.yearRange ? `${manifest.yearRange[0]}-${manifest.yearRange[1]}` : "Curated scope"}
                  </span>
                </article>
              ))}
            </div>
          </section>
        </aside>

        <section className="center-stage">
          <header className="hero-strip panel">
            <div className="hero-copy">
              <p className="eyebrow">India, 1857-2025</p>
              <h2>History as a web you can read at a glance</h2>
              <p>
                Big nodes matter because they tie more things together. Recent and ongoing nodes glow differently so the graph visibly reaches the present rather than stopping in the safe past.
              </p>
            </div>
            <div className="hero-stats">
              <div>
                <strong>{graph.meta.totalNodes}</strong>
                <span>nodes</span>
              </div>
              <div>
                <strong>{graph.meta.totalEdges}</strong>
                <span>edges</span>
              </div>
              <div>
                <strong>{filteredVisibleNodes.length}</strong>
                <span>in view</span>
              </div>
            </div>
          </header>

          <nav className="mobile-tabs" role="tablist" aria-label="Mobile sections">
            {([
              ["graph", "Web"],
              ["timeline", "Timeline"],
              ["inspect", "Inspect"],
            ] as const).map(([tabId, label]) => (
              <button
                key={tabId}
                role="tab"
                aria-selected={mobileTab === tabId}
                className={clsx({ active: mobileTab === tabId })}
                onClick={() => setMobileTab(tabId)}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="content-grid">
            <div className={clsx("graph-column", { "mobile-hidden": mobileTab !== "graph" })}>
              <GraphCanvas
                nodes={filteredVisibleNodes}
                edges={visibleEdges}
                selectedId={selectedNode.id}
                primaryIds={primaryIdSet}
                guidedIds={guidedIdSet}
                onSelect={(id) => selectNode(id, { tab: "graph" })}
              />
              <TimelineRail
                timeline={timeline}
                selectedId={selectedNode.id}
                onSelect={(id) => selectNode(id, { tab: "graph" })}
                visibleIds={filteredVisibleIds}
              />
            </div>

            <div className={clsx("mobile-timeline-panel panel", { "mobile-hidden": mobileTab !== "timeline" })}>
              <TimelineRail
                timeline={timeline}
                selectedId={selectedNode.id}
                onSelect={(id) => selectNode(id, { tab: "timeline" })}
                expanded
                visibleIds={new Set(graph.nodes.map((node) => node.id))}
              />
            </div>

            <aside className={clsx("right-rail", { "mobile-hidden": mobileTab !== "inspect" })}>
              <section className="panel inspector-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Node inspector</p>
                    <h3>{selectedNode.label}</h3>
                  </div>
                  <span className={clsx("status-pill", selectedNode.temporalStatus)}>
                    {formatTemporalStatus(selectedNode.temporalStatus)}
                  </span>
                </div>

                <p className="summary-text">{selectedNode.summary}</p>

                <div className="metadata-grid">
                  <div>
                    <span>Type</span>
                    <strong>{typeLabels[selectedNode.type]}</strong>
                  </div>
                  <div>
                    <span>Time</span>
                    <strong>{selectedNode.time.display}</strong>
                  </div>
                  <div>
                    <span>Confidence</span>
                    <strong>{formatConfidence(selectedNode.confidence)}</strong>
                  </div>
                  <div>
                    <span>Connections</span>
                    <strong>{selectedNode.degree}</strong>
                  </div>
                </div>

                {selectedNode.aliases.length ? (
                  <div className="token-row">
                    {selectedNode.aliases.map((alias) => (
                      <span key={alias} className="token">
                        {alias}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="inspector-block">
                  <h4>Linked context</h4>
                  <div className="link-list">
                    {(selectedEvidence?.linkedIds ?? []).map((id) => {
                      const related = nodeById.get(id);
                      if (!related) return null;
                      return (
                        <button key={id} className="link-chip" onClick={() => selectNode(id, { tab: "inspect" })}>
                          <span>{related.label}</span>
                          <em>{typeLabels[related.type]}</em>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="inspector-block">
                  <h4>Backlinks</h4>
                  <div className="backlink-list">
                    {selectedBacklinks.slice(0, 10).map((backlink) => {
                      const source = nodeById.get(backlink.from);
                      if (!source) return null;
                      return (
                        <button
                          key={`${backlink.from}-${backlink.relation}`}
                          className="backlink-row"
                          onClick={() => selectNode(source.id, { tab: "inspect" })}
                        >
                          <strong>{source.label}</strong>
                          <span>{backlink.relation.replaceAll("_", " ")}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="inspector-block">
                  <h4>Sources</h4>
                  <div className="source-list">
                    {selectedNode.sources.slice(0, 3).map((source) => (
                      <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                        <strong>{source.publisher}</strong>
                        <span>{source.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </section>

              <ChatPanel selectedNode={selectedNode} activeTypes={Array.from(activeTypes)} />
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
