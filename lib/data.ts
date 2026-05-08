import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

import type {
  BacklinkRecord,
  EvidenceRecord,
  GraphArtifact,
  ManifestRecord,
  NeighborhoodRecord,
  SearchRecord,
  TimelineArtifact,
} from "@/lib/types";

const GENERATED_ROOT = path.join(process.cwd(), "generated");

async function readJsonFile<T>(fileName: string): Promise<T> {
  const filePath = path.join(GENERATED_ROOT, fileName);
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

export const getGraphArtifact = cache(async () => readJsonFile<GraphArtifact>("graph.json"));
export const getBacklinksArtifact = cache(async () =>
  readJsonFile<Record<string, BacklinkRecord[]>>("backlinks.json"),
);
export const getTimelineArtifact = cache(async () => readJsonFile<TimelineArtifact>("timeline.json"));
export const getNeighborhoodsArtifact = cache(async () =>
  readJsonFile<Record<string, NeighborhoodRecord>>("neighborhoods.json"),
);
export const getSearchArtifact = cache(async () => readJsonFile<SearchRecord[]>("search.json"));
export const getEvidenceArtifact = cache(async () =>
  readJsonFile<Record<string, EvidenceRecord>>("evidence.json"),
);
export const getManifestsArtifact = cache(async () =>
  readJsonFile<Record<string, ManifestRecord>>("manifests.json"),
);

export const getNodeBundle = cache(async (id: string) => {
  const [graph, backlinks, neighborhoods, evidence] = await Promise.all([
    getGraphArtifact(),
    getBacklinksArtifact(),
    getNeighborhoodsArtifact(),
    getEvidenceArtifact(),
  ]);

  const node = graph.nodes.find((entry) => entry.id === id);
  if (!node) return null;

  const visibleIds = new Set([id, ...(neighborhoods[id]?.expanded ?? [])]);
  const visibleEdges = graph.edges.filter(
    (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
  );

  return {
    node,
    backlinks: backlinks[id] ?? [],
    neighborhood: neighborhoods[id] ?? { focusId: id, primary: [], expanded: [] },
    evidence: evidence[id],
    edges: visibleEdges,
  };
});
