import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";

import {
  getEvidenceArtifact,
  getGraphArtifact,
  getNeighborhoodsArtifact,
  getSearchArtifact,
} from "@/lib/data";

const payloadSchema = z.object({
  query: z.string().min(2),
  selectedId: z.string().optional(),
  activeTypes: z.array(z.string()).optional(),
});

function scoreSearch(query: string, label: string, aliases: string[]) {
  const lowered = query.toLowerCase();
  const terms = lowered.split(/\s+/).filter(Boolean);
  const text = `${label} ${aliases.join(" ")}`.toLowerCase();
  return terms.reduce((score, term) => (text.includes(term) ? score + 1 : score), 0);
}

function buildFallbackResponse(
  query: string,
  focusLabel: string,
  evidenceLines: string[],
  citedIds: string[],
) {
  const opening = `Based on the linked graph context around ${focusLabel}, here is the strongest grounded answer to "${query}":`;
  const middle = evidenceLines.slice(0, 4).join(" ");
  const closing = `Cited nodes: ${citedIds.slice(0, 6).join(", ")}. If you want, ask for causes, consequences, people, or neighboring events and I can stay inside this local graph.`;
  return `${opening}\n\n${middle}\n\n${closing}`;
}

function streamPlainText(text: string) {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(text));
        controller.close();
      },
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}

export async function POST(request: Request) {
  const body = payloadSchema.parse(await request.json());
  const [graph, search, neighborhoods, evidence] = await Promise.all([
    getGraphArtifact(),
    getSearchArtifact(),
    getNeighborhoodsArtifact(),
    getEvidenceArtifact(),
  ]);

  const selectedId =
    body.selectedId ??
    search
      .map((entry) => ({ entry, score: scoreSearch(body.query, entry.label, entry.aliases) }))
      .sort((a, b) => b.score - a.score)
      .find((entry) => entry.score > 0)?.entry.id ??
    graph.guidedStory[0]?.id;

  const focusNode = graph.nodes.find((node) => node.id === selectedId) ?? graph.nodes[0];
  const neighborhood = neighborhoods[focusNode.id];
  const contextIds = [focusNode.id, ...(neighborhood?.primary ?? [])].slice(0, 8);
  const contextPackets = contextIds
    .map((id) => {
      const node = graph.nodes.find((entry) => entry.id === id);
      const packet = evidence[id];
      if (!node || !packet) return null;
      return {
        id,
        label: node.label,
        summary: packet.summary,
        note: packet.note,
        linkedIds: packet.linkedIds,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const evidenceLines = contextPackets.map(
    (packet) =>
      `${packet.label} [${packet.id}] - ${packet.summary}${packet.note ? ` ${packet.note}` : ""}`,
  );

  const citations = contextPackets.map((packet) => packet.id);
  const apiKey = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;

  if (!apiKey) {
    return streamPlainText(buildFallbackResponse(body.query, focusNode.label, evidenceLines, citations));
  }

  const gateway = createOpenAI({
    apiKey,
    baseURL: "https://ai-gateway.vercel.sh/v1",
  });

  const result = streamText({
    model: gateway("openai/gpt-5.4-mini"),
    system:
      "You answer only from the supplied Spider History evidence pack. Be concise, mention uncertainty, and always end with a short 'Cited nodes:' line listing ids you actually used.",
    prompt: [
      `User query: ${body.query}`,
      `Focus node: ${focusNode.label} [${focusNode.id}]`,
      "Evidence pack:",
      ...evidenceLines,
    ].join("\n"),
  });

  return result.toTextStreamResponse();
}
