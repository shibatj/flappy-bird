const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('scoreDisplay');
const message = document.getElementById('message');

// UI Element References
const gameOverCard = document.getElementById('gameOverCard');
const currentScoreDisplay = document.getElementById('currentScoreDisplay');
const highScoreDisplay = document.getElementById('highScoreDisplay');
const restartButton = document.getElementById('restartButton');

// Game Constants
canvas.width = 360;
canvas.height = 640;

// Load Bird Image
const birdImg = new Image();
birdImg.src = 'images/flappy-bird.png'; 

// Physics Settings 
const GRAVITY = 0.1;       
const JUMP_STRENGTH = -5.5; 
const PIPE_SPEED = 0.9;     
const PIPE_GAP = 350;       

// Game State (Bird scaled up by 40%)
let bird = { x: 50, y: 300, w: 48, h: 34, velocity: 0 }; 
let pipes = [];
let score = 0;
let gameActive = false;
let isGameOver = false; 
let frameCount = 0;

// Local Storage for High Score
let highScore = localStorage.getItem('flappyHighScore') || 0;

// Input Handling
function flap() {
    if (isGameOver) return; 

    if (!gameActive) {
        gameActive = true;
        message.style.display = 'none';
    }
    bird.velocity = JUMP_STRENGTH;
}

window.addEventListener('keydown', (e) => { 
    if (e.code === 'Space') {
        if (isGameOver) prepareNewGame();
        else flap();
    } 
});

canvas.addEventListener('mousedown', () => {
    if (isGameOver) prepareNewGame();
    else flap();
});

restartButton.addEventListener('click', prepareNewGame);

function prepareNewGame() {
    bird.y = 300;
    bird.velocity = 0;
    pipes = [];
    score = 0;
    scoreDisplay.innerText = score;
    frameCount = 0; 

    isGameOver = false;
    gameActive = false; 
    
    gameOverCard.style.display = 'none';
    message.style.display = 'block';
    message.innerText = "Press Space or Click to Start";
}

function createPipe() {
    const minPipeHeight = 50;
    const maxPipeHeight = canvas.height - PIPE_GAP - minPipeHeight;
    const topHeight = Math.floor(Math.random() * (maxPipeHeight - minPipeHeight + 1)) + minPipeHeight;

    pipes.push({
        x: canvas.width,
        top: topHeight,
        passed: false
    });
}

function update() {
    if (!gameActive) return;

    // Bird Physics
    bird.velocity += GRAVITY;
    bird.y += bird.velocity;

    // Floor/Ceiling Collision
    if (bird.y + bird.h > canvas.height || bird.y < 0) {
        endGame();
    }

    if (frameCount % 160 === 0) createPipe();

    pipes.forEach((pipe, index) => {
        pipe.x -= PIPE_SPEED;

        // AABB Collision Detection
        if (
            bird.x < pipe.x + 50 &&
            bird.x + bird.w > pipe.x &&
            (bird.y < pipe.top || bird.y + bird.h > pipe.top + PIPE_GAP)
        ) {
            endGame();
        }

        // Score Tracking
        if (!pipe.passed && bird.x > pipe.x + 50) {
            score++;
            scoreDisplay.innerText = score;
            pipe.passed = true;
        }

        // Memory Management
        if (pipe.x + 50 < 0) pipes.splice(index, 1);
    });

    frameCount++;
}

// --- UPDATED DRAW FUNCTION FOR TEXTURES AND SHADOWS ---
function draw() {
    // 1. Draw Background (Gradient Sky)
    // We must disable shadows here so the sky doesn't cast a giant shadow
    ctx.shadowColor = 'transparent'; 
    const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGradient.addColorStop(0, '#4ec0ca'); // Darker blue at top
    bgGradient.addColorStop(1, '#87CEFA'); // Lighter blue at bottom
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Turn on Drop Shadows for Game Objects
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)'; // 40% opaque black
    ctx.shadowBlur = 6;                     // Softness of the shadow
    ctx.shadowOffsetX = 4;                  // Push shadow to the right
    ctx.shadowOffsetY = 4;                  // Push shadow down

    // 3. Draw Bird
    ctx.drawImage(birdImg, bird.x, bird.y, bird.w, bird.h);

    // 4. Draw Pipes with 3D Textures and Caps
    pipes.forEach(pipe => {
        const pipeWidth = 50;

        // Create a horizontal gradient for a cylindrical 3D look
        const pipeGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipeWidth, 0);
        pipeGradient.addColorStop(0, '#74c02a');   // Base green
        pipeGradient.addColorStop(0.5, '#9ee353'); // Highlight in the middle
        pipeGradient.addColorStop(1, '#5aa018');   // Dark shadow on the right

        ctx.fillStyle = pipeGradient;
        ctx.strokeStyle = '#2c5e0e'; // Dark outline color
        ctx.lineWidth = 2;           // Outline thickness

        // --- TOP PIPE ---
        // Main pipe body
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
        ctx.strokeRect(pipe.x, 0, pipeWidth, pipe.top); 

        // Top Pipe Cap (The wider rim at the opening)
        const capHeight = 24;
        ctx.fillRect(pipe.x - 4, pipe.top - capHeight, pipeWidth + 8, capHeight);
        ctx.strokeRect(pipe.x - 4, pipe.top - capHeight, pipeWidth + 8, capHeight);

        // --- BOTTOM PIPE ---
        const bottomY = pipe.top + PIPE_GAP;
        const bottomHeight = canvas.height - bottomY;
        
        // Main pipe body
        ctx.fillRect(pipe.x, bottomY, pipeWidth, bottomHeight);
        ctx.strokeRect(pipe.x, bottomY, pipeWidth, bottomHeight); 

        // Bottom Pipe Cap
        ctx.fillRect(pipe.x - 4, bottomY, pipeWidth + 8, capHeight);
        ctx.strokeRect(pipe.x - 4, bottomY, pipeWidth + 8, capHeight);
    });

    // Request next frame
    requestAnimationFrame(() => {
        update();
        draw();
    });
}

function endGame() {
    gameActive = false;
    isGameOver = true;
    message.style.display = 'none'; 

    // Update and Save High Score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('flappyHighScore', highScore);
    }

    currentScoreDisplay.innerText = score;
    highScoreDisplay.innerText = highScore;

    gameOverCard.style.display = 'block';
}

// Initialize Game Loop
draw();