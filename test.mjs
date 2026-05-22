import { Chess } from 'chess.js';

console.log('Testing chess.js integration...\n');

// Test 1: Kingside castling
console.log('Test 1: Kingside castling');
const game1 = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
console.log('Before:', game1.fen());
game1.move({ from: 'e1', to: 'g1' });
console.log('After e1g1:', game1.fen());
console.log('Expected: r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1');
console.log('Match:', game1.fen() === 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1', '\n');

// Test 2: Illegal move (no castling rights)
console.log('Test 2: Illegal kingside castle (no K-right)');
const game2 = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
const beforeFen = game2.fen();
console.log('Before:', beforeFen);
try {
  game2.move({ from: 'e1', to: 'g1' });
  console.log('ERROR: Should have thrown');
} catch (e) {
  console.log('Correctly rejected e1g1');
  console.log('After:', game2.fen());
  console.log('FEN unchanged:', game2.fen() === beforeFen, '\n');
}

// Test 3: En passant
console.log('Test 3: En passant');
const game3 = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
console.log('Before:', game3.fen());
game3.move({ from: 'e5', to: 'd6' });
console.log('After e5d6:', game3.fen());
console.log('Expected: 4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
console.log('Match:', game3.fen() === '4k3/8/3P4/8/8/8/8/4K3 b - - 0 2', '\n');

// Test 4: Promotion
console.log('Test 4: Promotion to queen');
const game4 = new Chess('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
console.log('Before:', game4.fen());
game4.move({ from: 'b7', to: 'b8', promotion: 'q' });
console.log('After b7b8q:', game4.fen());
console.log('Expected: 1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
console.log('Match:', game4.fen() === '1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1', '\n');

// Test 5: Checkmate
console.log('Test 5: Checkmate detection');
const game5 = new Chess('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
console.log('Before:', game5.fen());
game5.move({ from: 'a1', to: 'a8' });
console.log('After a1a8:', game5.fen());
console.log('Is checkmate:', game5.isCheckmate());
console.log('Turn:', game5.turn());
console.log('Winner should be white (black is in checkmate):', game5.turn() === 'b' ? 'white_won' : 'black_won', '\n');

// Test 6: Stalemate
console.log('Test 6: Stalemate detection');
const game6 = new Chess('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1');
console.log('Before:', game6.fen());
game6.move({ from: 'f5', to: 'f7' });
console.log('After f5f7:', game6.fen());
console.log('Is stalemate:', game6.isStalemate());
console.log('Is draw:', game6.isDraw(), '\n');

// Test 7: 50-move rule
console.log('Test 7: 50-move rule');
const game7 = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 99 60');
console.log('Before:', game7.fen());
game7.move({ from: 'a1', to: 'a2' });
console.log('After a1a2:', game7.fen());
console.log('Is draw:', game7.isDraw(), '\n');

console.log('All tests completed!');
