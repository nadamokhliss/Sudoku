document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('sudoku-board');
    const numBtns = document.querySelectorAll('.num-btn[data-val]');
    const eraseBtn = document.querySelector('.action-btn[data-action="erase"]');
    const modal = document.getElementById('completion-modal');
    const nextLevelBtn = document.getElementById('next-level-btn');
    const levelDisplay = document.getElementById('currentLevel');

    const levels = ['Easy', 'Medium', 'Hard'];
    let currentLevelIndex = 0;
    let selectedCell = null;
    let board = [];

    // Predefined puzzles (0 represents empty cells)
    const puzzles = {
        'Easy': [
            [5,3,0, 0,7,0, 0,0,0],
            [6,0,0, 1,9,5, 0,0,0],
            [0,9,8, 0,0,0, 0,6,0],
            
            [8,0,0, 0,6,0, 0,0,3],
            [4,0,0, 8,0,3, 0,0,1],
            [7,0,0, 0,2,0, 0,0,6],
            
            [0,6,0, 0,0,0, 2,8,0],
            [0,0,0, 4,1,9, 0,0,5],
            [0,0,0, 0,8,0, 0,7,9]
        ],
        // Adding more to difficulty for medium and hard just to illustrate.
        // In a full game, arrays would be distinct fully valid sudoku puzzles.
        'Medium': [
            [0,0,0, 2,6,0, 7,0,1],
            [6,8,0, 0,7,0, 0,9,0],
            [1,9,0, 0,0,4, 5,0,0],
            
            [8,2,0, 1,0,0, 0,4,0],
            [0,0,4, 6,0,2, 9,0,0],
            [0,5,0, 0,0,3, 0,2,8],
            
            [0,0,9, 3,0,0, 0,7,4],
            [0,4,0, 0,5,0, 0,3,6],
            [7,0,3, 0,1,8, 0,0,0]
        ],
        'Hard': [
            [0,2,0, 6,0,8, 0,0,0],
            [5,8,0, 0,0,9, 7,0,0],
            [0,0,0, 0,4,0, 0,0,0],
            
            [3,7,0, 0,0,0, 5,0,0],
            [6,0,0, 0,0,0, 0,0,4],
            [0,0,8, 0,0,0, 0,1,3],
            
            [0,0,0, 0,2,0, 0,0,0],
            [0,0,9, 8,0,0, 0,3,6],
            [0,0,0, 3,0,6, 0,9,0]
        ]
    };

    function initGame() {
        const levelName = levels[currentLevelIndex];
        levelDisplay.textContent = levelName;
        // Deep copy the puzzle
        board = JSON.parse(JSON.stringify(puzzles[levelName]));
        renderBoard();
        modal.classList.add('hidden');
    }

    function renderBoard() {
        boardElement.innerHTML = '';
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = r;
                cell.dataset.col = c;
                
                const val = board[r][c];
                if (val !== 0) {
                    cell.textContent = val;
                    cell.classList.add('fixed');
                } else {
                    cell.addEventListener('click', onCellClick);
                }
                
                boardElement.appendChild(cell);
            }
        }
    }

    function onCellClick(e) {
        if (selectedCell) {
            selectedCell.classList.remove('selected');
        }
        selectedCell = e.target;
        selectedCell.classList.add('selected');
    }

    function handleInput(val) {
        if (!selectedCell || selectedCell.classList.contains('fixed')) return;
        
        const r = parseInt(selectedCell.dataset.row);
        const c = parseInt(selectedCell.dataset.col);
        
        if (val === 0) {
            selectedCell.textContent = '';
            board[r][c] = 0;
            selectedCell.classList.remove('error');
            return;
        }

        board[r][c] = val;
        selectedCell.textContent = val;
        
        if (isValidMove(r, c, val)) {
            selectedCell.classList.remove('error');
            checkWin();
        } else {
            selectedCell.classList.add('error');
        }
    }

    function isValidMove(row, col, value) {
        // Temporarily clear to check validation against rest of board
        board[row][col] = 0; 
        
        // Check row
        for (let i = 0; i < 9; i++) {
            if (board[row][i] === value) {
                board[row][col] = value;
                return false;
            }
        }
        
        // Check col
        for (let i = 0; i < 9; i++) {
            if (board[i][col] === value) {
                board[row][col] = value;
                return false;
            }
        }
        
        // Check 3x3 box
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[startRow + i][startCol + j] === value) {
                    board[row][col] = value;
                    return false;
                }
            }
        }
        
        board[row][col] = value;
        return true;
    }

    function checkWin() {
        let isFull = true;
        let isCorrect = true;

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (board[r][c] === 0) {
                    isFull = false;
                    break;
                }
                
                const val = board[r][c];
                if (!isValidMove(r, c, val)) {
                    isCorrect = false;
                }
            }
        }

        if (isFull && isCorrect) {
            modal.classList.remove('hidden');
        }
    }

    // Event Listeners
    numBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = parseInt(btn.dataset.val);
            handleInput(val);
        });
    });

    eraseBtn.addEventListener('click', () => {
        handleInput(0);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key >= '1' && e.key <= '9') {
            handleInput(parseInt(e.key));
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            handleInput(0);
        } else if (selectedCell) {
            // Arrow key navigation
            let r = parseInt(selectedCell.dataset.row);
            let c = parseInt(selectedCell.dataset.col);
            
            if (e.key === 'ArrowUp') r = Math.max(0, r - 1);
            if (e.key === 'ArrowDown') r = Math.min(8, r + 1);
            if (e.key === 'ArrowLeft') c = Math.max(0, c - 1);
            if (e.key === 'ArrowRight') c = Math.min(8, c + 1);
            
            const newCell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
            if (newCell) {
                selectedCell.classList.remove('selected');
                selectedCell = newCell;
                selectedCell.classList.add('selected');
            }
        }
    });

    nextLevelBtn.addEventListener('click', () => {
        currentLevelIndex = (currentLevelIndex + 1) % levels.length;
        initGame();
    });

    // Start game
    initGame();
});
