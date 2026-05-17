import { useState, useRef, useEffect } from 'react';
import { Chess } from 'chess.js';
import './index.css';

interface GameState {
  fen: string;
  turn: 'white' | 'black';
  status: 'in_progress' | 'white_won' | 'black_won' | 'draw';
  moveCount: number;
  lastMove: string;
  moveHistory: string[];
}

function App(): JSX.Element {
  const [gameState, setGameState] = useState<GameState>({
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    turn: 'white',
    status: 'in_progress',
    moveCount: 0,
    lastMove: '',
    moveHistory: [],
  });

  const [fenInput, setFenInput] = useState('');
  const [uciInput, setUciInput] = useState('');
  const boardRef = useRef<HTMLDivElement>(null);

  const chessRef = useRef(new Chess(gameState.fen));

  useEffect(() => {
    chessRef.current = new Chess(gameState.fen);
  }, [gameState.fen]);

  const deriveStatus = (chess: Chess): 'in_progress' | 'white_won' | 'black_won' | 'draw' => {
    if (chess.isCheckmate()) {
      return chess.turn() === 'w' ? 'black_won' : 'white_won';
    }
    if (chess.isDraw()) {
      return 'draw';
    }
    return 'in_progress';
  };

  const handleApplyFen = (): void => {
    const chess = new Chess();
    try {
      chess.load(fenInput);
    } catch {
      return;
    }
    const fen = chess.fen();
    const newTurn = chess.turn() === 'w' ? 'white' : 'black';
    const newStatus = deriveStatus(chess);

    setGameState({
      fen,
      turn: newTurn,
      status: newStatus,
      moveCount: 0,
      lastMove: '',
      moveHistory: [],
    });
    setFenInput('');
  };

  const handleSubmitMove = (): void => {
    const chess = new Chess(gameState.fen);
    const uci = uciInput.trim();

    if (uci.length < 4) {
      return;
    }

    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length >= 5 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined;

    const moveObj = chess.moves({ verbose: true }).find((m) => {
      return m.from === from && m.to === to && (!promotion || m.promotion === promotion);
    });

    if (!moveObj) {
      return;
    }

    try {
      chess.move(moveObj);
    } catch {
      return;
    }

    const newFen = chess.fen();
    const newTurn = chess.turn() === 'w' ? 'white' : 'black';
    const newStatus = deriveStatus(chess);
    const newMoveHistory = [...gameState.moveHistory, uci];

    setGameState({
      fen: newFen,
      turn: newTurn,
      status: newStatus,
      moveCount: gameState.moveCount + 1,
      lastMove: uci,
      moveHistory: newMoveHistory,
    });
    setUciInput('');
  };

  const handleReset = (): void => {
    setGameState({
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      turn: 'white',
      status: 'in_progress',
      moveCount: 0,
      lastMove: '',
      moveHistory: [],
    });
    setFenInput('');
    setUciInput('');
  };

  const getPieceAt = (square: string): string => {
    const chess = new Chess(gameState.fen);
    const piece = chess.get(square as any);
    if (!piece) return '';
    const symbols: Record<string, string> = {
      P: '♙',
      N: '♘',
      B: '♗',
      R: '♖',
      Q: '♕',
      K: '♔',
      p: '♟',
      n: '♞',
      b: '♝',
      r: '♜',
      q: '♛',
      k: '♚',
    };
    return symbols[piece.color === 'w' ? piece.type.toUpperCase() : piece.type] || '';
  };

  const renderBoard = (): JSX.Element[] => {
    const squares: JSX.Element[] = [];
    for (let row = 7; row >= 0; row--) {
      for (let col = 0; col < 8; col++) {
        const file = String.fromCharCode(97 + col);
        const rank = String(row + 1);
        const square = file + rank;
        const isLight = (col + row) % 2 === 0;
        const piece = getPieceAt(square);

        squares.push(
          <div
            key={square}
            className={`square ${isLight ? 'light' : 'dark'}`}
            data-testid={`square-${square}`}
          >
            {piece}
          </div>
        );
      }
    }
    return squares;
  };

  return (
    <div className="container">
      <h1>Chess Game</h1>

      <div className="board-section">
        <div
          ref={boardRef}
          data-testid="board"
          data-fen={gameState.fen}
          data-turn={gameState.turn}
          data-status={gameState.status}
          data-move-count={gameState.moveCount}
          data-last-move={gameState.lastMove}
          data-move-history={gameState.moveHistory.join(' ')}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(8, 1fr)',
            width: '400px',
            height: '400px',
            border: '2px solid #333',
            backgroundColor: '#8B7355',
          }}
        >
          {renderBoard()}
        </div>
      </div>

      <div className="controls">
        <div className="control-group">
          <input
            data-testid="fen-input"
            type="text"
            placeholder="Enter FEN..."
            value={fenInput}
            onChange={(e) => setFenInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleApplyFen()}
          />
          <button data-testid="apply-fen" onClick={handleApplyFen}>
            Set Position
          </button>
        </div>

        <div className="control-group">
          <input
            data-testid="uci-input"
            type="text"
            placeholder="Enter move (UCI format, e.g., e2e4)..."
            value={uciInput}
            onChange={(e) => setUciInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmitMove()}
          />
          <button data-testid="submit-move" onClick={handleSubmitMove}>
            Submit
          </button>
        </div>

        <button data-testid="reset-startpos" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className="info" style={{ marginTop: '20px' }}>
        <div className="info-row">
          <span className="info-label">FEN:</span>
          <code>{gameState.fen}</code>
        </div>
        <div className="info-row">
          <span className="info-label">Turn:</span>
          <span>{gameState.turn}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Status:</span>
          <span>{gameState.status}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Move Count:</span>
          <span>{gameState.moveCount}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Last Move:</span>
          <span>{gameState.lastMove || '(none)'}</span>
        </div>
        <div className="info-row">
          <span className="info-label">History:</span>
          <span>{gameState.moveHistory.join(' ') || '(none)'}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
