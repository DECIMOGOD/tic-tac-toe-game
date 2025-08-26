'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trophy, RotateCcw, Users } from 'lucide-react';

const TicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [winningLine, setWinningLine] = useState([]);

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
  ];

  const checkWinner = (currentBoard) => {
    for (let combination of winningCombinations) {
      const [a, b, c] = combination;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: combination };
      }
    }
    return { winner: null, line: [] };
  };

  const handleClick = (index) => {
    if (board[index] || gameOver) return;

    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    
    const { winner: gameWinner, line } = checkWinner(newBoard);
    
    if (gameWinner) {
      setWinner(gameWinner);
      setGameOver(true);
      setWinningLine(line);
      setScores(prev => ({
        ...prev,
        [gameWinner]: prev[gameWinner] + 1
      }));
    } else if (newBoard.every(cell => cell !== null)) {
      setGameOver(true);
      setScores(prev => ({
        ...prev,
        draws: prev.draws + 1
      }));
    } else {
      setIsXNext(!isXNext);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setGameOver(false);
    setWinningLine([]);
  };

  const resetScores = () => {
    setScores({ X: 0, O: 0, draws: 0 });
  };

  // Memoize the cell style calculation
  const getCellStyle = React.useCallback((index) => {
    const baseStyle = "w-20 h-20 border-2 border-gray-300 text-3xl font-bold transition-all duration-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500";
    
    if (winningLine.includes(index)) {
      return `${baseStyle} bg-green-100 border-green-400 text-green-700`;
    }
    
    if (board[index]) {
      return `${baseStyle} ${board[index] === 'X' ? 'text-blue-600' : 'text-red-600'}`;
    }
    
    return `${baseStyle} hover:scale-105`;
  }, [winningLine, board]);

  useEffect(() => {
    const savedScores = localStorage.getItem('ticTacToeScores');
    if (savedScores) {
      setScores(JSON.parse(savedScores));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ticTacToeScores', JSON.stringify(scores));
  }, [scores]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <Users className="w-8 h-8 text-indigo-600" />
            Tic-Tac-Toe
          </h1>
          <p className="text-gray-600">Challenge your friend to a classic game!</p>
        </div>

        {/* Score Board */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-600">X</div>
            <div className="text-lg font-semibold text-gray-700">{scores.X}</div>
            <div className="text-xs text-gray-500">Wins</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-gray-600">—</div>
            <div className="text-lg font-semibold text-gray-700">{scores.draws}</div>
            <div className="text-xs text-gray-500">Draws</div>
          </div>
          <div className="bg-red-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-red-600">O</div>
            <div className="text-lg font-semibold text-gray-700">{scores.O}</div>
            <div className="text-xs text-gray-500">Wins</div>
          </div>
        </div>

        {/* Game Status */}
        <div className="mb-6">
          {winner ? (
            <Alert className="border-green-200 bg-green-50">
              <Trophy className="w-4 h-4 text-green-600" />
              <AlertDescription className="text-green-800 font-semibold">
                🎉 Player {winner} wins!
              </AlertDescription>
            </Alert>
          ) : gameOver ? (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertDescription className="text-yellow-800 font-semibold">
                🤝 It's a draw!
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-indigo-200 bg-indigo-50">
              <AlertDescription className="text-indigo-800 font-semibold">
                Player {isXNext ? 'X' : 'O'}'s turn
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Game Board */}
        <div className="grid grid-cols-3 gap-2 mb-8 justify-items-center">
          {board.map((cell, index) => (
            <button
              key={index}
              aria-label={`Cell ${index + 1}, ${cell || 'empty'}`}
              className={getCellStyle(index)}
              onClick={() => handleClick(index)}
              disabled={gameOver || cell !== null}
            >
              {cell}
            </button>
          ))}
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center">
          <Button 
            onClick={resetGame}
            variant="outline"
            className="flex items-center gap-2 hover:bg-indigo-50 hover:border-indigo-300"
          >
            <RotateCcw className="w-4 h-4" />
            New Game
          </Button>
          
          <Button 
            onClick={resetScores}
            variant="outline"
            className="flex items-center gap-2 hover:bg-red-50 hover:border-red-300 text-red-600 border-red-200"
          >
            Reset Scores
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          Built with React & Tailwind CSS
        </div>
      </div>
    </div>
  );
};

export default TicTacToe;