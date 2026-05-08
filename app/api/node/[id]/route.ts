import { getNodeBundle } from "@/lib/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const bundle = await getNodeBundle(id);

  if (!bundle) {
    return Response.json({ error: "Node not found" }, { status: 404 });
  }

  return Response.json(bundle);
}
