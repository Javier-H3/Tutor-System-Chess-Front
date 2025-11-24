const API_URL = "http://127.0.0.1:8000";

export async function sendMove({ gameId, moveIndex, playerId, fen, lastMove, eloTarget }) {
  const res = await fetch(`${API_URL}/game/move`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      game_id: gameId,
      move_index: moveIndex,
      player_id: playerId,
      fen: fen,
      last_move: lastMove,
      elo_target: eloTarget,
    }),
  });

  if (!res.ok) {
    console.error("Error en respuesta del backend", await res.text());
    throw new Error("Error al comunicar con el backend");
  }

  return res.json();
}
