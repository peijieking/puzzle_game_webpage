class PuzzleGame {
    constructor() {
        this.currentImage = null;
        this.boardSize = 3;
        this.pieces = [];
        this.slots = [];
        this.isPlaying = false;
        this.startTime = null;
        this.timerInterval = null;
        this.draggedPiece = null;
        this.dragOffset = { x: 0, y: 0 };
        
        this.initializeElements();
        this.bindEvents();
        this.loadLeaderboard();
    }

    initializeElements() {
        this.imageUpload = document.getElementById('imageUpload');
        this.previewImage = document.getElementById('previewImage');
        this.puzzleBoard = document.getElementById('puzzleBoard');
        this.startBtn = document.getElementById('startBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.leaderboardBtn = document.getElementById('leaderboardBtn');
        this.timerDisplay = document.getElementById('timeDisplay');
        this.leaderboardModal = document.getElementById('leaderboardModal');
        this.closeModal = document.getElementById('closeModal');
        this.leaderboardList = document.getElementById('leaderboardList');
        this.winModal = document.getElementById('winModal');
        this.closeWinModal = document.getElementById('closeWinModal');
        this.finalTime = document.getElementById('finalTime');
        this.finalDifficulty = document.getElementById('finalDifficulty');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.viewLeaderboardBtn = document.getElementById('viewLeaderboardBtn');
        this.difficultyBtns = document.querySelectorAll('.difficulty-btn');
    }

    bindEvents() {
        this.imageUpload.addEventListener('change', (e) => this.handleImageUpload(e));
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.leaderboardBtn.addEventListener('click', () => this.showLeaderboard());
        this.closeModal.addEventListener('click', () => this.closeModalHandler());
        this.closeWinModal.addEventListener('click', () => this.closeWinModalHandler());
        this.playAgainBtn.addEventListener('click', () => this.playAgain());
        this.viewLeaderboardBtn.addEventListener('click', () => {
            this.closeWinModalHandler();
            this.showLeaderboard();
        });

        this.difficultyBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.selectDifficulty(e));
        });

        document.addEventListener('click', (e) => {
            if (e.target === this.leaderboardModal) {
                this.closeModalHandler();
            }
            if (e.target === this.winModal) {
                this.closeWinModalHandler();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModalHandler();
                this.closeWinModalHandler();
            }
        });
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    this.currentImage = img;
                    this.displayPreview(img);
                    this.startBtn.disabled = false;
                    // 图片加载完成后自动开始游戏
                    setTimeout(() => {
                        this.startGame();
                    }, 500);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    displayPreview(img) {
        this.previewImage.innerHTML = '';
        const previewImg = document.createElement('img');
        previewImg.src = img.src;
        previewImg.alt = '预览图片';
        this.previewImage.appendChild(previewImg);
    }

    selectDifficulty(event) {
        this.difficultyBtns.forEach(btn => btn.classList.remove('active'));
        event.target.closest('.difficulty-btn').classList.add('active');
        this.boardSize = parseInt(event.target.closest('.difficulty-btn').dataset.size);
    }

    startGame() {
        if (!this.currentImage) return;

        this.isPlaying = true;
        this.startTime = Date.now();
        this.startBtn.disabled = true;
        this.restartBtn.disabled = false;
        this.imageUpload.disabled = true;
        this.difficultyBtns.forEach(btn => btn.disabled = true);

        this.createPuzzle();
        this.startTimer();
    }

    createPuzzle() {
        this.puzzleBoard.innerHTML = '';
        
        const boardSize = Math.max(this.puzzleBoard.clientWidth || 0, 500);
        this.puzzleBoard.style.width = `${boardSize}px`;
        this.puzzleBoard.style.height = `${boardSize}px`;
        this.puzzleBoard.style.position = 'relative';
        
        const grid = document.createElement('div');
        grid.className = 'puzzle-grid';
        grid.style.gridTemplateColumns = `repeat(${this.boardSize}, 1fr)`;
        grid.style.gridTemplateRows = `repeat(${this.boardSize}, 1fr)`;
        
        this.slots = [];
        this.pieces = [];
        
        const pieceSize = boardSize / this.boardSize;
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const slot = document.createElement('div');
                slot.className = 'puzzle-slot';
                slot.dataset.row = row;
                slot.dataset.col = col;
                grid.appendChild(slot);
                this.slots.push(slot);

                const piece = this.createPuzzlePiece(row, col, pieceSize);
                this.pieces.push(piece);
                this.puzzleBoard.appendChild(piece);
            }
        }
        
        this.puzzleBoard.appendChild(grid);
        this.shufflePieces();
    }

    createPuzzlePiece(row, col, pieceSize) {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.dataset.row = row;
        piece.dataset.col = col;
        piece.dataset.correctRow = row;
        piece.dataset.correctCol = col;
        
        piece.style.width = `${pieceSize}px`;
        piece.style.height = `${pieceSize}px`;
        
        const img = document.createElement('img');
        img.src = this.currentImage.src;
        img.style.width = `${this.boardSize * 100}%`;
        img.style.height = `${this.boardSize * 100}%`;
        img.style.transform = `translate(${-col * 100}%, ${-row * 100}%)`;
        
        piece.appendChild(img);
        
        piece.addEventListener('mousedown', (e) => this.startDrag(e, piece));
        piece.addEventListener('touchstart', (e) => this.startDrag(e, piece));
        
        return piece;
    }

    shufflePieces() {
        const boardRect = this.puzzleBoard.getBoundingClientRect();
        const gridRect = this.puzzleBoard.querySelector('.puzzle-grid').getBoundingClientRect();
        
        this.pieces.forEach(piece => {
            let randomX, randomY;
            
            do {
                randomX = Math.random() * (boardRect.width - piece.offsetWidth);
                randomY = Math.random() * (boardRect.height - piece.offsetHeight);
            } while (
                randomX > gridRect.left - boardRect.left - piece.offsetWidth &&
                randomX < gridRect.right - boardRect.left &&
                randomY > gridRect.top - boardRect.top - piece.offsetHeight &&
                randomY < gridRect.bottom - boardRect.top
            );
            
            piece.style.left = `${randomX}px`;
            piece.style.top = `${randomY}px`;
            piece.style.zIndex = 10;
        });
    }

    startDrag(event, piece) {
        if (!this.isPlaying) return;
        
        event.preventDefault();
        this.draggedPiece = piece;
        piece.style.zIndex = 100;
        
        const clientX = event.type.includes('mouse') ? event.clientX : event.touches[0].clientX;
        const clientY = event.type.includes('mouse') ? event.clientY : event.touches[0].clientY;
        
        const rect = piece.getBoundingClientRect();
        const boardRect = this.puzzleBoard.getBoundingClientRect();
        
        this.dragOffset.x = clientX - rect.left;
        this.dragOffset.y = clientY - rect.top;
        
        document.addEventListener('mousemove', (e) => this.drag(e));
        document.addEventListener('touchmove', (e) => this.drag(e));
        document.addEventListener('mouseup', () => this.endDrag());
        document.addEventListener('touchend', () => this.endDrag());
    }

    drag(event) {
        if (!this.draggedPiece) return;
        
        event.preventDefault();
        
        const clientX = event.type.includes('mouse') ? event.clientX : event.touches[0].clientX;
        const clientY = event.type.includes('mouse') ? event.clientY : event.touches[0].clientY;
        
        const boardRect = this.puzzleBoard.getBoundingClientRect();
        
        let x = clientX - boardRect.left - this.dragOffset.x;
        let y = clientY - boardRect.top - this.dragOffset.y;
        
        x = Math.max(0, Math.min(x, boardRect.width - this.draggedPiece.offsetWidth));
        y = Math.max(0, Math.min(y, boardRect.height - this.draggedPiece.offsetHeight));
        
        this.draggedPiece.style.left = `${x}px`;
        this.draggedPiece.style.top = `${y}px`;
    }

    endDrag() {
        if (!this.draggedPiece) return;
        
        this.snapToSlot(this.draggedPiece);
        this.draggedPiece = null;
        
        document.removeEventListener('mousemove', (e) => this.drag(e));
        document.removeEventListener('touchmove', (e) => this.drag(e));
        document.removeEventListener('mouseup', () => this.endDrag());
        document.removeEventListener('touchend', () => this.endDrag());
    }

    snapToSlot(piece) {
        const pieceRect = piece.getBoundingClientRect();
        const boardRect = this.puzzleBoard.getBoundingClientRect();
        const gridRect = this.puzzleBoard.querySelector('.puzzle-grid').getBoundingClientRect();
        
        const pieceX = pieceRect.left - boardRect.left;
        const pieceY = pieceRect.top - boardRect.top;
        
        const gridX = gridRect.left - boardRect.left;
        const gridY = gridRect.top - boardRect.top;
        
        if (pieceX >= gridX - piece.offsetWidth && pieceX <= gridX + gridRect.width &&
            pieceY >= gridY - piece.offsetHeight && pieceY <= gridY + gridRect.height) {
            
            const slotSize = gridRect.width / this.boardSize;
            const col = Math.round((pieceX - gridX) / slotSize);
            const row = Math.round((pieceY - gridY) / slotSize);
            
            if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize) {
                const targetSlot = this.slots.find(slot => 
                    parseInt(slot.dataset.row) === row && parseInt(slot.dataset.col) === col
                );
                
                if (targetSlot) {
                    const slotRect = targetSlot.getBoundingClientRect();
                    const x = slotRect.left - boardRect.left;
                    const y = slotRect.top - boardRect.top;
                    
                    piece.style.left = `${x}px`;
                    piece.style.top = `${y}px`;
                    piece.style.zIndex = 5;
                    
                    piece.dataset.row = row;
                    piece.dataset.col = col;
                    
                    this.checkWin();
                }
            }
        }
    }

    checkWin() {
        const allCorrect = this.pieces.every(piece => {
            return parseInt(piece.dataset.row) === parseInt(piece.dataset.correctRow) &&
                   parseInt(piece.dataset.col) === parseInt(piece.dataset.correctCol);
        });
        
        if (allCorrect && this.isPlaying) {
            this.endGame();
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            this.timerDisplay.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    endGame() {
        this.isPlaying = false;
        this.stopTimer();
        
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        this.finalTime.textContent = timeString;
        const difficultyNames = { 3: '简单', 4: '中等', 5: '困难' };
        this.finalDifficulty.textContent = difficultyNames[this.boardSize];
        
        this.saveToLeaderboard(elapsed, this.boardSize);
        
        setTimeout(() => {
            this.winModal.classList.add('active');
        }, 300);
    }

    restartGame() {
        this.stopTimer();
        this.timerDisplay.textContent = '00:00';
        this.isPlaying = false;
        this.startBtn.disabled = false;
        this.restartBtn.disabled = true;
        this.imageUpload.disabled = false;
        this.difficultyBtns.forEach(btn => btn.disabled = false);
        this.puzzleBoard.innerHTML = `
            <div class="board-placeholder">
                <i class="fas fa-gamepad"></i>
                <p>选择图片并点击开始游戏</p>
            </div>
        `;
    }

    playAgain() {
        this.closeWinModalHandler();
        this.restartGame();
        this.startGame();
    }

    saveToLeaderboard(timeInSeconds, difficulty) {
        const leaderboard = this.loadLeaderboard();
        const difficultyNames = { 3: '简单', 4: '中等', 5: '困难' };
        
        const entry = {
            time: timeInSeconds,
            timeString: this.formatTime(timeInSeconds),
            difficulty: difficulty,
            difficultyName: difficultyNames[difficulty],
            date: new Date().toLocaleString('zh-CN')
        };
        
        leaderboard.push(entry);
        leaderboard.sort((a, b) => {
            if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
            return a.time - b.time;
        });
        
        if (leaderboard.length > 10) {
            leaderboard.splice(10);
        }
        
        localStorage.setItem('puzzleLeaderboard', JSON.stringify(leaderboard));
    }

    loadLeaderboard() {
        const saved = localStorage.getItem('puzzleLeaderboard');
        return saved ? JSON.parse(saved) : [];
    }

    showLeaderboard() {
        const leaderboard = this.loadLeaderboard();
        this.leaderboardList.innerHTML = '';
        
        if (leaderboard.length === 0) {
            this.leaderboardList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-trophy"></i>
                    <p>暂无记录，快来创造记录吧！</p>
                </div>
            `;
        } else {
            leaderboard.forEach((entry, index) => {
                const item = document.createElement('div');
                item.className = 'leaderboard-item';
                
                let rankClass = 'rank-other';
                if (index === 0) rankClass = 'rank-1';
                else if (index === 1) rankClass = 'rank-2';
                else if (index === 2) rankClass = 'rank-3';
                
                item.innerHTML = `
                    <div class="leaderboard-rank ${rankClass}">#${index + 1}</div>
                    <div class="leaderboard-info">
                        <div class="leaderboard-difficulty">${entry.difficultyName} (${entry.difficulty}×${entry.difficulty})</div>
                        <div class="leaderboard-time">${entry.timeString}</div>
                        <div class="leaderboard-date">${entry.date}</div>
                    </div>
                `;
                
                this.leaderboardList.appendChild(item);
            });
        }
        
        this.leaderboardModal.classList.add('active');
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    closeModalHandler() {
        this.leaderboardModal.classList.remove('active');
    }

    closeWinModalHandler() {
        this.winModal.classList.remove('active');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PuzzleGame();
});