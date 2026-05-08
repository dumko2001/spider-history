export const NODE_TYPES = [
  "country",
  "era",
  "event",
  "person",
  "place",
  "org",
  "concept",
  "year",
] as const;

export type NodeType = (typeof NODE_TYPES)[number];

export const RELATION_TYPES = [
  "caused",
  "influenced",
  "organized",
  "responded_to",
  "preceded",
  "occurred_in",
  "centered_on",
  "member_of",
  "led_by",
  "authored",
  "governed_by",
  "shaped",
  "references",
  "constitutionalized",
  "contested",
  "expanded_to",
  "coalition_with",
  "implemented",
  "accelerated",
  "triggered",
] as const;

export type RelationType = (typeof RELATION_TYPES)[number];

export type RelationTone =
  | "causal"
  | "membership"
  | "place"
  | "time"
  | "reference"
  | "tension";

export interface NodeGeo {
  country?: string;
  region?: string;
  city?: string;
  coordinates?: [number, number];
}

export interface NodeTime {
  start: number;
  end?: number;
  display: string;
  ongoing?: boolean;
}

export interface NodeSource {
  title: string;
  url: string;
  publisher: string;
  accessed_at: string;
}

export interface NodeLink {
  to: string;
  relation: RelationType;
  note?: string;
  weight?: number;
}

export interface HistoryNode {
  id: string;
  type: NodeType;
  label: string;
  summary: string;
  time: NodeTime;
  geo?: NodeGeo;
  parents: string[];
  links: NodeLink[];
  sources: NodeSource[];
  aliases: string[];
  tags: string[];
  updated_at: string;
  confidence: number;
}

export interface GraphNodeRecord extends HistoryNode {
  degree: number;
  hybridImportance: number;
  temporalStatus: "historical" | "ongoing" | "recent";
  eraId?: string;
  notePath?: string;
}

export interface GraphEdgeRecord {
  id: string;
  source: string;
  target: string;
  relation: RelationType;
  tone: RelationTone;
  weight: number;
  note?: string;
}

export interface GuidedStoryStep {
  id: string;
  title: string;
  prompt: string;
}

export interface CollectionRecord {
  id: string;
  label: string;
  description: string;
  nodeIds: string[];
}

export interface GraphArtifact {
  meta: {
    title: string;
    scope: string;
    totalNodes: number;
    totalEdges: number;
    yearRange: [number, number];
  };
  nodes: GraphNodeRecord[];
  edges: GraphEdgeRecord[];
  guidedStory: GuidedStoryStep[];
  collections: CollectionRecord[];
}

export interface BacklinkRecord {
  from: string;
  relation: RelationType;
  tone: RelationTone;
  weight: number;
}

export interface TimelineArtifact {
  milestones: Array<{
    id: string;
    year: number;
    label: string;
    type: NodeType;
    status: GraphNodeRecord["temporalStatus"];
    importance: number;
  }>;
  eras: Array<{
    id: string;
    label: string;
    start: number;
    end: number;
  }>;
}

export interface SearchRecord {
  id: string;
  label: string;
  type: NodeType;
  summary: string;
  aliases: string[];
  year: number;
  temporalStatus: GraphNodeRecord["temporalStatus"];
}

export interface NeighborhoodRecord {
  focusId: string;
  primary: string[];
  expanded: string[];
}

export interface EvidenceRecord {
  id: string;
  summary: string;
  note?: string;
  sources: NodeSource[];
  linkedIds: string[];
}

export interface ManifestRecord {
  id: string;
  label: string;
  summary: string;
  path: string;
  childIds: string[];
  typeCounts: Partial<Record<NodeType, number>>;
  yearRange?: [number, number];
}
