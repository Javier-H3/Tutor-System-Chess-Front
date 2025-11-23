
import { useRef, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { sendMove } from "../api/gameApi";

export default function TrainingBoard() {
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [eloTarget, setEloTarget] = useState(1400);
  const [hint, setHint] = useState(null);
  const [evalScore, setEvalScore] = useState(null);
  const [isThinking, setIsThinking] = useState(false);

  async function handlePieceDrop(drop) {
    const { sourceSquare, targetSquare } = drop;
    const game = gameRef.current;

    // 1) FEN ANTES de la jugada del alumno
    const fenBefore = game.fen();

    // 2) Intentar aplicar la jugada localmente
    const move = game.move({
      from: sourceSquare,
      to: targetSquare,
      promotion: "q",
    });

    if (move === null) {
      console.log("Movimiento ilegal:", sourceSquare, targetSquare);
      return false;
    }

    // UCI de la jugada del alumno
    const userMoveUci = `${sourceSquare}${targetSquare}${
      move.promotion ? move.promotion : ""
    }`;

    // Posición después de la jugada del alumno (solo para feedback rápido)
    setFen(game.fen());
    setIsThinking(true);

    try {
      // 3) Llamar al backend con la posición ANTES de la jugada + jugada
      const resp = await sendMove({
        fen: fenBefore,        // 👈 ANTES de la jugada
        lastMove: userMoveUci, // 👈 jugada del alumno
        eloTarget,
      });

      // 4) Actualizar estado con lo que diga el backend (tras jugada de la IA)
      const newGame = new Chess(resp.new_fen);
      gameRef.current = newGame;
      setFen(resp.new_fen);
      setHint(resp.hint);
      setEvalScore(resp.evaluation);
    } catch (err) {
      console.error(err);
    } finally {
      setIsThinking(false);
    }

    return true;
  }

  const chessboardOptions = {
    position: fen,
    onPieceDrop: handlePieceDrop,
  };

  return (
    <div style={{ display: "flex", gap: "1rem", padding: "1rem" }}>
      <div>
        <Chessboard options={chessboardOptions} />
      </div>

      <div style={{ minWidth: "260px" }}>
        <h2>Modo entrenamiento</h2>

        <div style={{ marginBottom: "0.5rem" }}>
          <label>
            Nivel (ELO simulado):{" "}
            <input
              type="number"
              value={eloTarget}
              onChange={(e) => setEloTarget(Number(e.target.value))}
              style={{ width: "100px" }}
            />
          </label>
        </div>

        <p>
          <strong>Evaluación (Oráculo):</strong>{" "}
          {evalScore !== null ? `${evalScore.toFixed(2)} peones` : "-"}
        </p>

        <p>
          <strong>Pista del tutor:</strong>{" "}
          {hint || "Sin intervención del tutor de momento."}
        </p>

        {isThinking && <p>La IA está pensando...</p>}
      </div>
    </div>
  );
}
