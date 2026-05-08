import {
  getBacklinksArtifact,
  getEvidenceArtifact,
  getGraphArtifact,
  getManifestsArtifact,
  getNeighborhoodsArtifact,
  getSearchArtifact,
  getTimelineArtifact,
} from "@/lib/data";
import { SpiderHistoryApp } from "@/components/spider-history-app";

export default async function Page() {
  const [graph, backlinks, timeline, neighborhoods, search, evidence, manifests] =
    await Promise.all([
      getGraphArtifact(),
      getBacklinksArtifact(),
      getTimelineArtifact(),
      getNeighborhoodsArtifact(),
      getSearchArtifact(),
      getEvidenceArtifact(),
      getManifestsArtifact(),
    ]);

  return (
    <SpiderHistoryApp
      graph={graph}
      backlinks={backlinks}
      timeline={timeline}
      neighborhoods={neighborhoods}
      search={search}
      evidence={evidence}
      manifests={manifests}
    />
  );
}
