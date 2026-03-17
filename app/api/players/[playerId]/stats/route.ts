import { NextResponse } from "next/server";
import { getPlayerModalStats } from "@/lib/nhl";

type RouteContext = {
  params: Promise<{
    playerId: string;
  }>;
};

export async function GET(_: Request, context: RouteContext) {
  const { playerId } = await context.params;
  const numericPlayerId = Number(playerId);

  if (!Number.isInteger(numericPlayerId)) {
    return NextResponse.json({ error: "Invalid player id." }, { status: 400 });
  }

  try {
    const stats = await getPlayerModalStats(numericPlayerId);
    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ error: "Unable to load player stats." }, { status: 404 });
  }
}
