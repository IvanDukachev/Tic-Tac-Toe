import React, { useState, useCallback, useMemo } from 'react';
import './App.css';

interface SquareProps {
  value: string | null;
  onClick: () => void;
  isWinner?: boolean;
  disabled?: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinner = false, disabled = false }) => (
  <button 
    className={`square ${isWinner ? 'winner' : ''} ${disabled ? 'disabled' : ''}`}
    onClick={onClick}
    disabled={disabled}
  >
    {value}
  </button>
);

interface GameState {
  squares: (string | null)[];
  xIsNext: boolean;
}

const useTicTacToe = (initialSquares: (string | null)[]) => {
  const [gameState, setGameState] = useState<GameState>({
    squares: initialSquares,
    xIsNext: true
  });

  // ✅ ИСПРАВЛЕНИЕ: Правильные типы для readonly массивов
  const winnerInfo = useMemo(() => {
    const winner = calculateWinner(gameState.squares);
    const winningLine = winner ? findWinningLine(gameState.squares) : null;
    return { winner, winningLine };
  }, [gameState.squares]);

  const isDraw = useMemo(() => 
    !winnerInfo.winner && gameState.squares.every(Boolean), 
    [winnerInfo.winner, gameState.squares]
  );

  const handleClick = useCallback((i: number) => {
    if (winnerInfo.winner || gameState.squares[i]) return;
    
    setGameState(prev => ({
      squares: prev.squares.map((sq, idx) => idx === i ? (prev.xIsNext ? 'X' : 'O') : sq),
      xIsNext: !prev.xIsNext
    }));
  }, [gameState.squares, gameState.xIsNext, winnerInfo.winner]);

  const resetGame = useCallback(() => {
    setGameState({ squares: Array(9).fill(null), xIsNext: true });
  }, []);

  const status = winnerInfo.winner 
    ? `Победил: ${winnerInfo.winner}!` 
    : isDraw 
    ? 'Ничья!' 
    : `Ход: ${gameState.xIsNext ? 'X' : 'O'}`;

  return {
    ...gameState,
    status,
    winnerInfo,
    isDraw,
    handleClick,
    resetGame
  };
};

const Board: React.FC = () => {
  const { 
    squares, 
    status, 
    winnerInfo, 
    handleClick, 
    resetGame 
  } = useTicTacToe(Array(9).fill(null));

  const renderSquare = (i: number) => {
    const isWinnerSquare = winnerInfo.winningLine?.includes(i) ?? false;
    const disabled = !!winnerInfo.winner;
    
    return (
      <Square 
        key={i}
        value={squares[i]} 
        onClick={() => handleClick(i)}
        isWinner={isWinnerSquare}
        disabled={disabled}
      />
    );
  };

  return (
    <div className="game">
      <div className="game-board">
        <div className="status">{status}</div>
        <div className="board">
          {Array.from({ length: 3 }, (_, row) => (
            <div key={row} className="board-row">
              {Array.from({ length: 3 }, (_, col) => renderSquare(row * 3 + col))}
            </div>
          ))}
        </div>
        <button className="reset-button" onClick={resetGame}>
          Новая игра
        </button>
      </div>
    </div>
  );
};

// ✅ ИСПРАВЛЕНИЕ: Убрали as const и исправили типы
type WinningLine = readonly [number, number, number];
const WINNING_LINES: WinningLine[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

const calculateWinner = (squares: (string | null)[]): string | null => {
  for (const [a, b, c] of WINNING_LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
};

// ✅ ИСПРАВЛЕНИЕ: Возвращаем правильный тип
const findWinningLine = (squares: (string | null)[]): WinningLine | null => {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return line; // ✅ readonly массив автоматически совместим с WinningLine
    }
  }
  return null;
};

const App: React.FC = () => (
  <div className="App">
    <h1>Крестики-нолики</h1>
    <Board />
  </div>
);

export default App;
