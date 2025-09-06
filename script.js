
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreElement = document.getElementById('score');
        const highScoreElement = document.getElementById('highScore');
        const gameOverDiv = document.getElementById('gameOver');
        const finalScoreElement = document.getElementById('finalScore');
        const highScoreMessageElement = document.getElementById('highScoreMessage');
        const pauseOverlay = document.getElementById('pauseOverlay');

        // Game variables
        const gridSize = 20;
        const tileCount = canvas.width / gridSize;

        let snake = [
            {x: 10, y: 10}
        ];
        let food = {};
        let dx = 0;
        let dy = 0;
        let score = 0;
        let highScore = 0;
        let gameRunning = false;
        let gamePaused = false;

        // Initialize game
        function initGame() {
            // Load high score from localStorage
            highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
            highScoreElement.textContent = highScore;
            
            // Reset game state
            snake = [{x: 10, y: 10}];
            dx = 0;
            dy = 0;
            score = 0;
            scoreElement.textContent = score;
            gameRunning = false;
            gamePaused = false;
            
            // Hide overlays
            gameOverDiv.style.display = 'none';
            pauseOverlay.style.display = 'none';
            
            // Reset pause button text
            const pauseBtn = document.getElementById('pauseBtn');
            if (pauseBtn) {
                pauseBtn.textContent = '⏸️ Pause';
            }
            
            // Generate food and draw initial state
            generateFood();
            drawGame();
        }

        // Generate random food position
        function generateFood() {
            food = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            
            // Make sure food doesn't spawn on snake
            for (let segment of snake) {
                if (segment.x === food.x && segment.y === food.y) {
                    generateFood();
                    return;
                }
            }
        }

        // Draw game elements
        function drawGame() {
            // Clear canvas
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw snake with emoji-like appearance
            for (let i = 0; i < snake.length; i++) {
                const segment = snake[i];
                
                if (i === 0) {
                    // Snake head - draw as a circle with eyes
                    ctx.fillStyle = '#00ff00';
                    ctx.beginPath();
                    ctx.arc(
                        segment.x * gridSize + gridSize/2, 
                        segment.y * gridSize + gridSize/2, 
                        gridSize/2 - 1, 
                        0, 
                        2 * Math.PI
                    );
                    ctx.fill();
                    
                    // Draw eyes
                    ctx.fillStyle = '#000';
                    const eyeSize = 3;
                    
                    // Determine eye position based on direction
                    let eyeX1, eyeY1, eyeX2, eyeY2;
                    if (dx === 1) { // Moving right
                        eyeX1 = segment.x * gridSize + gridSize/2 + 3;
                        eyeY1 = segment.y * gridSize + gridSize/2 - 3;
                        eyeX2 = segment.x * gridSize + gridSize/2 + 3;
                        eyeY2 = segment.y * gridSize + gridSize/2 + 3;
                    } else if (dx === -1) { // Moving left
                        eyeX1 = segment.x * gridSize + gridSize/2 - 3;
                        eyeY1 = segment.y * gridSize + gridSize/2 - 3;
                        eyeX2 = segment.x * gridSize + gridSize/2 - 3;
                        eyeY2 = segment.y * gridSize + gridSize/2 + 3;
                    } else if (dy === -1) { // Moving up
                        eyeX1 = segment.x * gridSize + gridSize/2 - 3;
                        eyeY1 = segment.y * gridSize + gridSize/2 - 3;
                        eyeX2 = segment.x * gridSize + gridSize/2 + 3;
                        eyeY2 = segment.y * gridSize + gridSize/2 - 3;
                    } else { // Moving down or stationary
                        eyeX1 = segment.x * gridSize + gridSize/2 - 3;
                        eyeY1 = segment.y * gridSize + gridSize/2 + 3;
                        eyeX2 = segment.x * gridSize + gridSize/2 + 3;
                        eyeY2 = segment.y * gridSize + gridSize/2 + 3;
                    }
                    
                    ctx.beginPath();
                    ctx.arc(eyeX1, eyeY1, eyeSize, 0, 2 * Math.PI);
                    ctx.fill();
                    
                    ctx.beginPath();
                    ctx.arc(eyeX2, eyeY2, eyeSize, 0, 2 * Math.PI);
                    ctx.fill();
                    
                } else {
                    // Snake body - draw as circles with pattern
                    const bodyColor = i % 2 === 1 ? '#00dd00' : '#00ff00';
                    ctx.fillStyle = bodyColor;
                    ctx.beginPath();
                    ctx.arc(
                        segment.x * gridSize + gridSize/2, 
                        segment.y * gridSize + gridSize/2, 
                        gridSize/2 - 2, 
                        0, 
                        2 * Math.PI
                    );
                    ctx.fill();
                    
                    // Add scale pattern
                    ctx.fillStyle = '#008800';
                    ctx.beginPath();
                    ctx.arc(
                        segment.x * gridSize + gridSize/2, 
                        segment.y * gridSize + gridSize/2, 
                        gridSize/3, 
                        0, 
                        2 * Math.PI
                    );
                    ctx.fill();
                }
            }

            // Draw food as an apple emoji-like
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(food.x * gridSize + gridSize/2, food.y * gridSize + gridSize/2, gridSize/2 - 1, 0, 2 * Math.PI);
            ctx.fill();
            
            // Apple highlight
            ctx.fillStyle = '#ff6666';
            ctx.beginPath();
            ctx.arc(food.x * gridSize + gridSize/2 - 3, food.y * gridSize + gridSize/2 - 3, gridSize/4, 0, 2 * Math.PI);
            ctx.fill();
            
            // Apple stem
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(food.x * gridSize + gridSize/2 - 1, food.y * gridSize + 2, 2, 4);
        }

        // Move snake
        function moveSnake() {
            const head = {x: snake[0].x + dx, y: snake[0].y + dy};

            // Check wall collision
            if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
                gameOver();
                return;
            }

            // Check self collision
            for (let segment of snake) {
                if (head.x === segment.x && head.y === segment.y) {
                    gameOver();
                    return;
                }
            }

            snake.unshift(head);

            // Check food collision
            if (head.x === food.x && head.y === food.y) {
                score += 10;
                scoreElement.textContent = score;
                generateFood();
                
                // Play eating sound effect (visual feedback)
                canvas.style.boxShadow = 'inset 0 0 30px rgba(255,255,0,0.5)';
                setTimeout(() => {
                    canvas.style.boxShadow = 'inset 0 0 20px rgba(0,255,0,0.3)';
                }, 100);
            } else {
                snake.pop();
            }
        }

        // Game over
        function gameOver() {
            gameRunning = false;
            gamePaused = false;
            finalScoreElement.textContent = score;
            
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
                highScoreMessageElement.textContent = '🎉 New High Score!';
                highScoreMessageElement.style.color = '#f1c40f';
            } else {
                highScoreMessageElement.textContent = 'High Score: ' + highScore;
                highScoreMessageElement.style.color = '#bdc3c7';
            }
            
            gameOverDiv.style.display = 'block';
        }

        // Restart game
        function restartGame() {
            console.log('Restarting game...'); // Debug log
            initGame();
        }

        // Toggle pause
        function togglePause() {
            if (!gameRunning) return;
            
            gamePaused = !gamePaused;
            pauseOverlay.style.display = gamePaused ? 'block' : 'none';
            
            // Update pause button text
            const pauseBtn = document.getElementById('pauseBtn');
            if (pauseBtn) {
                pauseBtn.textContent = gamePaused ? '▶️ Resume' : '⏸️ Pause';
            }
        }

        // Mobile touch controls
        function handleMobileMove(direction) {
            // Start game if not running
            if (!gameRunning && gameOverDiv.style.display !== 'block') {
                gameRunning = true;
            }
            
            if (!gameRunning || gamePaused) return;
            
            switch(direction) {
                case 'up':
                    if (dy !== 1) { // Can't reverse into itself
                        dx = 0;
                        dy = -1;
                    }
                    break;
                case 'down':
                    if (dy !== -1) { // Can't reverse into itself
                        dx = 0;
                        dy = 1;
                    }
                    break;
                case 'left':
                    if (dx !== 1) { // Can't reverse into itself
                        dx = -1;
                        dy = 0;
                    }
                    break;
                case 'right':
                    if (dx !== -1) { // Can't reverse into itself
                        dx = 1;
                        dy = 0;
                    }
                    break;
            }
        }

        // Handle keyboard input
        document.addEventListener('keydown', (e) => {
            // Prevent default for arrow keys and space
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
            
            // Handle movement keys
            switch(e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    if (dy !== 1) { // Can't reverse into itself
                        dx = 0;
                        dy = -1;
                        if (!gameRunning) gameRunning = true;
                    }
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    if (dy !== -1) { // Can't reverse into itself
                        dx = 0;
                        dy = 1;
                        if (!gameRunning) gameRunning = true;
                    }
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    if (dx !== 1) { // Can't reverse into itself
                        dx = -1;
                        dy = 0;
                        if (!gameRunning) gameRunning = true;
                    }
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    if (dx !== -1) { // Can't reverse into itself
                        dx = 1;
                        dy = 0;
                        if (!gameRunning) gameRunning = true;
                    }
                    break;
                case ' ':
                    if (gameRunning) togglePause();
                    break;
                case 'r':
                case 'R':
                    restartGame();
                    break;
            }
        });

        // Game loop
        function gameLoop() {
            if (gameRunning && !gamePaused) {
                moveSnake();
                drawGame();
            }
        }

        // Initialize game on page load
        window.addEventListener('load', () => {
            initGame();
            // Start game loop
            setInterval(gameLoop, 150);
        });
    