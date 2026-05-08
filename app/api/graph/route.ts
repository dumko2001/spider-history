import { NextRequest } from "next/server";

import { getGraphArtifact } from "@/lib/data";

export async function GET(request: NextRequest) {
  const graph = await getGraphArtifact();
  const types = request.nextUrl.searchParams.get("types")?.split(",").filter(Boolean);
  const timeStartValue = request.nextUrl.searchParams.get("timeStart");
  const timeEndValue = request.nextUrl.searchParams.get("timeEnd");
  const timeStart = timeStartValue ? Number(timeStartValue) : undefined;
  const timeEnd = timeEndValue ? Number(timeEndValue) : undefined;

  const filteredNodes = graph.nodes.filter((node) => {
    const typeMatch = !types?.length || types.includes(node.type);
    const startMatch =
      typeof timeStart !== "number" || Number.isNaN(timeStart) || (node.time.end ?? node.time.start) >= timeStart;
    const endMatch =
      typeof timeEnd !== "number" || Number.isNaN(timeEnd) || node.time.start <= timeEnd;
    return typeMatch && startMatch && endMatch;
  });

  const visibleIds = new Set(filteredNodes.map((node) => node.id));
  const filteredEdges = graph.edges.filter(
    (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
  );

  return Response.json({
    ...graph.meta,
    nodes: filteredNodes,
    edges: filteredEdges,
    guidedStory: graph.guidedStory,
    collections: graph.collections,
  });
}
