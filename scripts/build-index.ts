import fs from "node:fs/promises";
import path from "node:path";

import { DirectedGraph } from "graphology";
import YAML from "yaml";

import { nodeSchema } from "@/lib/schema";
import type {
  BacklinkRecord,
  CollectionRecord,
  EvidenceRecord,
  GraphArtifact,
  GraphEdgeRecord,
  GraphNodeRecord,
  ManifestRecord,
  NeighborhoodRecord,
  NodeType,
  RelationTone,
  SearchRecord,
  TimelineArtifact,
} from "@/lib/types";

const ROOT = process.cwd();
const VAULT_ROOT = path.join(ROOT, "vault");
const GENERATED_ROOT = path.join(ROOT, "generated");
const TODAY = "2026-05-08";

type LoadedNode = GraphNodeRecord & {
  filePath: string;
  dirPath: string;
  note?: string;
};

async function listYamlFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return listYamlFiles(entryPath);
      if (entry.isFile() && entry.name.endsWith(".yml") && !entry.name.startsWith("_manifest")) {
        return [entryPath];
      }
      return [];
    }),
  );

  return nested.flat();
}

function relationTone(relation: GraphEdgeRecord["relation"]): RelationTone {
  if (["caused", "triggered", "accelerated", "preceded", "responded_to"].includes(relation)) {
    return "causal";
  }
  if (["member_of", "led_by", "organized", "authored", "implemented"].includes(relation)) {
    return "membership";
  }
  if (["occurred_in", "centered_on"].includes(relation)) {
    return "place";
  }
  if (["references", "constitutionalized"].includes(relation)) {
    return "reference";
  }
  if (["contested"].includes(relation)) {
    return "tension";
  }
  return "time";
}

function temporalStatus(node: LoadedNode): GraphNodeRecord["temporalStatus"] {
  if (node.time.ongoing) return node.time.start >= 2014 ? "recent" : "ongoing";
  if ((node.time.end ?? node.time.start) >= 2019 || node.time.start >= 2014) return "recent";
  return "historical";
}

async function loadNodes() {
  const files = await listYamlFiles(VAULT_ROOT);
  const loaded = await Promise.all(
    files.map(async (filePath) => {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = nodeSchema.parse(YAML.parse(raw));
      const dirPath = path.dirname(filePath);
      const notePath = path.join(dirPath, "note.md");
      let note: string | undefined;

      try {
        note = (await fs.readFile(notePath, "utf8")).trim();
      } catch {
        note = undefined;
      }

      const record: LoadedNode = {
        ...parsed,
        degree: 0,
        hybridImportance: 0,
        temporalStatus: "historical",
        eraId: parsed.parents.find((parent) => parent.includes("era") || parent.includes("foundation") || parent.includes("crisis")),
        notePath: note ? path.relative(ROOT, notePath) : undefined,
        note,
        filePath,
        dirPath,
      };

      record.temporalStatus = temporalStatus(record);
      return record;
    }),
  );

  return loaded;
}

function dedupeEdges(nodes: LoadedNode[]) {
  const edgeMap = new Map<string, GraphEdgeRecord>();

  for (const node of nodes) {
    for (const link of node.links) {
      const edge: GraphEdgeRecord = {
        id: `${node.id}__${link.relation}__${link.to}`,
        source: node.id,
        target: link.to,
        relation: link.relation,
        tone: relationTone(link.relation),
        weight: link.weight ?? 1,
        note: link.note,
      };
      edgeMap.set(edge.id, edge);
    }

    for (const parent of node.parents) {
      const edge: GraphEdgeRecord = {
        id: `${node.id}__member_of__${parent}`,
        source: node.id,
        target: parent,
        relation: "member_of",
        tone: relationTone("member_of"),
        weight: 0.7,
      };
      edgeMap.set(edge.id, edge);
    }
  }

  return Array.from(edgeMap.values()).filter(
    (edge) => nodes.some((node) => node.id === edge.source) && nodes.some((node) => node.id === edge.target),
  );
}

function buildGraph(nodes: LoadedNode[], edges: GraphEdgeRecord[]) {
  const graph = new DirectedGraph();

  for (const node of nodes) {
    graph.addNode(node.id, { type: node.type });
  }

  for (const edge of edges) {
    if (!graph.hasEdge(edge.source, edge.target)) {
      graph.addDirectedEdge(edge.source, edge.target, edge);
    }
  }

  return graph;
}

function computeImportance(nodes: LoadedNode[], graph: DirectedGraph) {
  const byId = new Map(nodes.map((node) => [node.id, node]));

  for (const node of nodes) {
    const degree = graph.inDegree(node.id) + graph.outDegree(node.id);
    const anchorBoost = node.tags.includes("anchor") ? 7 : 0;
    const recentBoost = node.temporalStatus === "recent" ? 3 : node.temporalStatus === "ongoing" ? 2 : 0;
    const typeBoost =
      node.type === "event"
        ? 2.6
        : node.type === "person"
          ? 1.8
          : node.type === "concept"
            ? 1.5
            : node.type === "org"
              ? 1.35
              : node.type === "country"
                ? 5
                : 1;
    const confidenceBoost = node.confidence * 2.5;

    node.degree = degree;
    node.hybridImportance = Number((degree * 0.8 + anchorBoost + recentBoost + typeBoost + confidenceBoost).toFixed(2));
    node.eraId = node.parents.find((parent) => byId.get(parent)?.type === "era");
  }
}

function compareNodeWeight(a: LoadedNode, b: LoadedNode) {
  return b.hybridImportance - a.hybridImportance || a.label.localeCompare(b.label);
}

function neighborhoods(nodes: LoadedNode[], graph: DirectedGraph) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const result: Record<string, NeighborhoodRecord> = {};

  for (const node of nodes) {
    const firstHop = new Set<string>();
    const secondHop = new Set<string>();

    graph.forEachNeighbor(node.id, (neighbor) => {
      firstHop.add(neighbor);
      graph.forEachNeighbor(neighbor, (second) => {
        if (second !== node.id && !firstHop.has(second)) secondHop.add(second);
      });
    });

    result[node.id] = {
      focusId: node.id,
      primary: Array.from(firstHop)
        .map((id) => byId.get(id))
        .filter((entry): entry is LoadedNode => Boolean(entry))
        .sort(compareNodeWeight)
        .slice(0, 18)
        .map((entry) => entry.id),
      expanded: Array.from(new Set([...firstHop, ...secondHop]))
        .map((id) => byId.get(id))
        .filter((entry): entry is LoadedNode => Boolean(entry))
        .sort(compareNodeWeight)
        .slice(0, 32)
        .map((entry) => entry.id),
    };
  }

  return result;
}

function backlinks(edges: GraphEdgeRecord[]) {
  const result: Record<string, BacklinkRecord[]> = {};

  for (const edge of edges) {
    result[edge.target] ??= [];
    result[edge.target].push({
      from: edge.source,
      relation: edge.relation,
      tone: edge.tone,
      weight: edge.weight,
    });
  }

  return result;
}

function evidence(nodes: LoadedNode[], graph: DirectedGraph) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const result: Record<string, EvidenceRecord> = {};

  for (const node of nodes) {
    const linkedIds = new Set<string>();
    graph.forEachNeighbor(node.id, (neighbor) => linkedIds.add(neighbor));

    result[node.id] = {
      id: node.id,
      summary: node.summary,
      note: node.note,
      sources: node.sources,
      linkedIds: Array.from(linkedIds)
        .map((id) => byId.get(id))
        .filter((entry): entry is LoadedNode => Boolean(entry))
        .sort(compareNodeWeight)
        .slice(0, 12)
        .map((entry) => entry.id),
    };
  }

  return result;
}

function searchIndex(nodes: LoadedNode[]): SearchRecord[] {
  return nodes
    .map((node) => ({
      id: node.id,
      label: node.label,
      type: node.type,
      summary: node.summary,
      aliases: node.aliases,
      year: node.time.start,
      temporalStatus: node.temporalStatus,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function timeline(nodes: LoadedNode[]): TimelineArtifact {
  const milestones = nodes
    .filter((node) => node.type !== "country")
    .sort((a, b) => a.time.start - b.time.start || compareNodeWeight(a, b))
    .slice()
    .map((node) => ({
      id: node.id,
      year: node.time.start,
      label: node.label,
      type: node.type,
      status: node.temporalStatus,
      importance: node.hybridImportance,
    }));

  const eras = nodes
    .filter((node): node is LoadedNode => node.type === "era")
    .map((node) => ({
      id: node.id,
      label: node.label,
      start: node.time.start,
      end: node.time.end ?? node.time.start,
    }))
    .sort((a, b) => a.start - b.start);

  return { milestones, eras };
}

function collections(nodes: LoadedNode[]): CollectionRecord[] {
  const idsByType = (type: NodeType, limit = 12) =>
    nodes
      .filter((node) => node.type === type)
      .sort(compareNodeWeight)
      .slice(0, limit)
      .map((node) => node.id);

  return [
    {
      id: "guided-story",
      label: "Guided Story",
      description: "The smallest path through the corpus that still reveals the whole thesis of the product.",
      nodeIds: [
        "revolt-1857",
        "congress-founded-1885",
        "jallianwala-bagh-1919",
        "independence-1947",
        "constitution-1950",
        "emergency-1975",
        "economic-liberalization-1991",
        "aadhaar-launch-2009",
        "general-election-2014",
        "india-2025-state",
      ],
    },
    {
      id: "state-power",
      label: "State Power",
      description: "Nodes that explain how institutions, centralization, and constitutional structure evolved.",
      nodeIds: idsByType("org", 10).concat(["constitution-1950", "states-reorganisation-1956", "article-370-abrogation-2019"]),
    },
    {
      id: "economic-turn",
      label: "Economic Turn",
      description: "The line from planning to liberalization to platform governance.",
      nodeIds: [
        "planning-commission",
        "planned-economy",
        "economic-liberalization-1991",
        "liberalization",
        "aadhaar-launch-2009",
        "upi-launch-2016",
      ],
    },
    {
      id: "present-tense",
      label: "Present Tense",
      description: "Recent and ongoing nodes that show the graph reaching fully into 2025.",
      nodeIds: nodes
        .filter((node) => node.temporalStatus === "recent")
        .sort(compareNodeWeight)
        .slice(0, 14)
        .map((node) => node.id),
    },
  ];
}

async function writeManifests(nodes: LoadedNode[]) {
  const manifests: Record<string, ManifestRecord> = {};
  const byDir = new Map<string, LoadedNode[]>();

  for (const node of nodes) {
    const parentDir = path.dirname(node.dirPath);
    const current = byDir.get(parentDir) ?? [];
    current.push(node);
    byDir.set(parentDir, current);

    const ownCurrent = byDir.get(node.dirPath) ?? [];
    ownCurrent.push(node);
    byDir.set(node.dirPath, ownCurrent);
  }

  const dirs = new Set<string>([VAULT_ROOT, path.join(ROOT, "vault")]);
  for (const node of nodes) {
    let currentDir = node.dirPath;
    while (currentDir.startsWith(path.join(ROOT, "vault"))) {
      dirs.add(currentDir);
      const nextDir = path.dirname(currentDir);
      if (nextDir === currentDir) break;
      currentDir = nextDir;
      if (currentDir === ROOT) break;
    }
  }

  const sortedDirs = Array.from(dirs).sort((a, b) => a.split(path.sep).length - b.split(path.sep).length);

  for (const dir of sortedDirs) {
    const relPath = path.relative(ROOT, dir) || "vault";
    const entries = nodes.filter((node) => node.dirPath.startsWith(dir));
    if (!entries.length) continue;

    const typeCounts = entries.reduce<Partial<Record<NodeType, number>>>((acc, node) => {
      acc[node.type] = (acc[node.type] ?? 0) + 1;
      return acc;
    }, {});

    const yearRange: [number, number] = [
      Math.min(...entries.map((node) => node.time.start)),
      Math.max(...entries.map((node) => node.time.end ?? node.time.start)),
    ];

    const childIds = entries
      .filter((node) => path.dirname(node.dirPath) === dir || node.dirPath === dir)
      .map((node) => node.id)
      .sort();

    const label = path.basename(dir) === "vault" ? "Vault" : path.basename(dir).replaceAll("-", " ");
    const summary =
      dir === VAULT_ROOT
        ? "Canonical India corpus for the first Spider History demo."
        : `Manifest for ${label}, summarizing local nodes before deeper file reads.`;

    const manifest: ManifestRecord = {
      id: relPath.replaceAll(path.sep, "/"),
      label,
      summary,
      path: relPath.replaceAll(path.sep, "/"),
      childIds,
      typeCounts,
      yearRange,
    };

    manifests[manifest.id] = manifest;
    await fs.writeFile(path.join(dir, "_manifest.yml"), YAML.stringify(manifest), "utf8");
  }

  return manifests;
}

async function main() {
  const nodes = await loadNodes();
  const edges = dedupeEdges(nodes);
  const graph = buildGraph(nodes, edges);
  computeImportance(nodes, graph);

  const graphArtifact: GraphArtifact = {
    meta: {
      title: "Spider History",
      scope: "India, 1857-2025",
      totalNodes: nodes.length,
      totalEdges: edges.length,
      yearRange: [1857, 2025],
    },
    nodes: nodes
      .sort(compareNodeWeight)
      .map(({ filePath, dirPath, note, ...node }) => node),
    edges,
    guidedStory: [
      {
        id: "revolt-1857",
        title: "Empire breaks into memory",
        prompt: "Start with rebellion and follow how imperial response becomes long-term political memory.",
      },
      {
        id: "congress-founded-1885",
        title: "A movement finds its institution",
        prompt: "See how diffuse anti-colonial sentiment became organized nationalism.",
      },
      {
        id: "independence-1947",
        title: "Freedom becomes statecraft",
        prompt: "Watch the graph pivot from liberation to institution-building and partition trauma.",
      },
      {
        id: "economic-liberalization-1991",
        title: "The republic rewires itself",
        prompt: "Trace the chain from crisis to markets, services, and a new policy imagination.",
      },
      {
        id: "india-2025-state",
        title: "The present sits on deep rails",
        prompt: "Land in 2025 and fan outward into digital platforms, ideology, and constitutional tension.",
      },
    ],
    collections: collections(nodes),
  };

  const backlinksArtifact = backlinks(edges);
  const neighborhoodsArtifact = neighborhoods(nodes, graph);
  const evidenceArtifact = evidence(nodes, graph);
  const timelineArtifact = timeline(nodes);
  const searchArtifact = searchIndex(nodes);
  const manifestsArtifact = await writeManifests(nodes);

  await fs.mkdir(GENERATED_ROOT, { recursive: true });
  await fs.writeFile(path.join(GENERATED_ROOT, "graph.json"), JSON.stringify(graphArtifact, null, 2));
  await fs.writeFile(path.join(GENERATED_ROOT, "backlinks.json"), JSON.stringify(backlinksArtifact, null, 2));
  await fs.writeFile(path.join(GENERATED_ROOT, "timeline.json"), JSON.stringify(timelineArtifact, null, 2));
  await fs.writeFile(path.join(GENERATED_ROOT, "neighborhoods.json"), JSON.stringify(neighborhoodsArtifact, null, 2));
  await fs.writeFile(path.join(GENERATED_ROOT, "search.json"), JSON.stringify(searchArtifact, null, 2));
  await fs.writeFile(path.join(GENERATED_ROOT, "evidence.json"), JSON.stringify(evidenceArtifact, null, 2));
  await fs.writeFile(path.join(GENERATED_ROOT, "manifests.json"), JSON.stringify(manifestsArtifact, null, 2));

  console.log(`Built graph with ${graphArtifact.meta.totalNodes} nodes and ${graphArtifact.meta.totalEdges} edges on ${TODAY}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
