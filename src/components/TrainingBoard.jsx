// src/components/TrainingBoard.jsx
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

  // highlighting de casillas
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [moveSquares, setMoveSquares] = useState({});

  // IDs / contadores
  const [gameId] = useState(() => `game_${Date.now()}`);
  const playerId = "student_1";
  const moveIndexRef = useRef(1); // 1,3,5,...

  // --- Lógica de movimiento (alumno + llamada al backend) ---
  async function handlePieceDrop({ sourceSquare, targetSquare }) {
    const game = gameRef.current;

    // limpiar highlights
    setSelectedSquare(null);
    setMoveSquares({});

    const fenBefore = game.fen();

    const move = game.move({
      from: sourceSquare,
      to: targetSquare,
      promotion: "q",
    });

    if (move === null) {
      console.log("Movimiento ilegal:", sourceSquare, targetSquare);
      return false;
    }

    const userMoveUci = `${sourceSquare}${targetSquare}${
      move.promotion ? move.promotion : ""
    }`;

    setFen(game.fen());
    setIsThinking(true);

    const currentMoveIndex = moveIndexRef.current;

    try {
      const resp = await sendMove({
        gameId,
        moveIndex: currentMoveIndex,
        playerId,
        fen: fenBefore,
        lastMove: userMoveUci,
        eloTarget,
      });

      // siguiente jugada del alumno será dos plies después
      moveIndexRef.current += 2;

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

  // --- Cálculo de movimientos legales y estilos de puntos ---
  function highlightMoves(square) {
    const game = gameRef.current;
    const piece = game.get(square);

    // si no hay pieza o es del otro color, limpiar
    if (!piece || piece.color !== game.turn()) {
      setSelectedSquare(null);
      setMoveSquares({});
      return;
    }

    const moves = game.moves({ square, verbose: true });
    if (moves.length === 0) {
      setSelectedSquare(null);
      setMoveSquares({});
      return;
    }

    const newSquares = {};

    // destinos con puntos verdes
    moves.forEach((m) => {
      newSquares[m.to] = {
        background:
          "radial-gradient(circle, rgba(34,197,94,0.9) 22%, transparent 23%)",
      };
    });

    // casilla origen resaltada en amarillo
    newSquares[square] = {
      boxShadow: "inset 0 0 0 2px rgba(251,191,36,0.9)",
      backgroundColor: "rgba(251,191,36,0.25)",
    };

    setSelectedSquare(square);
    setMoveSquares(newSquares);
  }

  function handleSquareClick(square) {
    // si hay origen y la casilla clicada es un destino válido → mover
    if (selectedSquare && moveSquares[square] && square !== selectedSquare) {
      handlePieceDrop({ sourceSquare: selectedSquare, targetSquare: square });
      return;
    }

    // si tocas de nuevo la misma casilla → deseleccionar
    if (selectedSquare === square) {
      setSelectedSquare(null);
      setMoveSquares({});
      return;
    }

    // nuevo origen
    highlightMoves(square);
  }

  // props para react-chessboard (tu versión usa options)
  const chessboardOptions = {
    position: fen,
    onPieceDrop: handlePieceDrop,
    onSquareClick: handleSquareClick,
    customSquareStyles: moveSquares,
  };

  return (
    <section className="board-shell">
      <div className="board-card">
        <div className="board-main">
          <div className="board-header">
            <div>
              <p className="board-label">Modo entrenamiento</p>
              <h2 className="board-title">Partida guiada</h2>
            </div>

            <div className="elo-control">
              <label className="elo-label">
                ELO IA
                <input
                  type="number"
                  min={600}
                  max={2600}
                  step={100}
                  value={eloTarget}
                  onChange={(e) => setEloTarget(Number(e.target.value))}
                  className="elo-input"
                />
              </label>
            </div>
          </div>

          <div className="board-content">
            <div className="board-chess-wrapper">
              <Chessboard
                options={chessboardOptions}
                className="board-chessboard"
              />
            </div>

            <aside className="board-sidebar">
              <div className="panel-section">
                <p className="panel-label">Evaluación del oráculo</p>
                <p className="panel-value">
                  {evalScore !== null
                    ? `${evalScore.toFixed(2)} peones`
                    : "Sin datos todavía"}
                </p>
                <p className="panel-helper">
                  Valores positivos favorecen a blancas, negativos a negras.
                </p>
              </div>

              <div className="panel-section">
                <p className="panel-label">Pista del tutor</p>
                <div className="hint-box">
                  <p className="hint-text">
                    {hint || "El tutor no interviene en esta jugada."}
                  </p>
                </div>
              </div>

              <div className="panel-section panel-footer">
                <span className="status-dot" />
                <span className="status-text">
                  {isThinking
                    ? "La IA está calculando..."
                    : "Listo para tu siguiente jugada."}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
