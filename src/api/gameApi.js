const API_URL = "http://127.0.0.1:8000";

export async function sendMove({ fen, lastMove, eloTarget }) {
  const res = await fetch(`${API_URL}/game/move`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fen,
      last_move: lastMove,
      elo_target: eloTarget,
    }),
  });

  if (!res.ok) {
    throw new Error("Error al comunicar con el backend");
  }

  return res.json();
}
