const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Virtual Resolution
const V_SIZE = 600;
canvas.width = V_SIZE;
canvas.height = V_SIZE;

const GRID_SIZE = 20;
const TILE_COUNT = V_SIZE / GRID_SIZE;

// Game State
let score = 0;
let highScore = 0;
let gameActive = false;
let speedMultiplier = 1.0;
let lastTime = 0;

// Snake & Logic
let snake = [];
let food = { x: 5, y: 5 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let moveTimer = 0;
const BASE_MOVE_SPEED = 0.15; // Lower is faster

// Effects
let particles = [];
let shakeTime = 0;

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 0.5) * 10;
        this.alpha = 1;
        this.color = color;
        this.size = Math.random() * 4 + 2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= 0.02;
    }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    speedMultiplier = 1.0;
    moveTimer = 0;
    particles = [];
    generateFood();
    updateUI();
}

function generateFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    // Don't spawn on snake
    if (snake.some(s => s.x === food.x && s.y === food.y)) {
        generateFood();
    }
}

function update(time) {
    if (!gameActive) return;

    const deltaTime = (time - lastTime) / 1000;
    lastTime = time;

    // Move Logic
    moveTimer += deltaTime;
    const currentSpeed = BASE_MOVE_SPEED / speedMultiplier;
    
    if (moveTimer >= currentSpeed) {
        moveTimer = 0;
        moveSnake();
    }

    // Update Particles
    particles = particles.filter(p => p.alpha > 0);
    particles.forEach(p => p.update());

    // Update Shake
    if (shakeTime > 0) shakeTime -= deltaTime;

    draw();
    requestAnimationFrame(update);
}

function moveSnake() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Collisions
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT || 
        snake.some(s => s.x === head.x && s.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        onEat();
    } else {
        snake.pop();
    }
}

function onEat() {
    score += 10;
    if (score > highScore) highScore = score;
    speedMultiplier += 0.02;
    generateFood();
    updateUI();
    
    // Spawn Particles
    for (let i = 0; i < 15; i++) {
        particles.push(new Particle(
            food.x * GRID_SIZE + GRID_SIZE / 2,
            food.y * GRID_SIZE + GRID_SIZE / 2,
            '#00ff88'
        ));
    }
    
    shakeTime = 0.2;
}

function gameOver() {
    gameActive = false;
    document.getElementById('overlay-title').innerText = 'THẤT BẠI';
    document.getElementById('overlay').classList.remove('hidden');
    shakeTime = 0.5;
}

function updateUI() {
    document.getElementById('score').innerText = score;
    document.getElementById('highScore').innerText = highScore;
    document.getElementById('speed-val').innerText = speedMultiplier.toFixed(1) + 'x';
}

function draw() {
    ctx.save();
    
    // Apply Shake
    if (shakeTime > 0) {
        const intensity = 5;
        ctx.translate((Math.random() - 0.5) * intensity, (Math.random() - 0.5) * intensity);
    }

    // Clear with slight trail
    ctx.fillStyle = 'rgba(8, 10, 18, 0.4)';
    ctx.fillRect(0, 0, V_SIZE, V_SIZE);

    // Draw Subtle Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, V_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(V_SIZE, i * GRID_SIZE);
        ctx.stroke();
    }

    // Draw Food
    const pulse = Math.sin(Date.now() / 200) * 5;
    ctx.shadowBlur = 15 + pulse;
    ctx.shadowColor = '#00ff88';
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.arc(food.x * GRID_SIZE + GRID_SIZE / 2, food.y * GRID_SIZE + GRID_SIZE / 2, 6 + pulse/2, 0, Math.PI * 2);
    ctx.fill();

    // Draw Snake
    snake.forEach((s, index) => {
        const isHead = index === 0;
        const color = isHead ? '#00ff88' : '#00d4ff';
        
        ctx.shadowBlur = isHead ? 20 : 5;
        ctx.shadowColor = color;
        ctx.fillStyle = color;
        
        const padding = 2;
        const size = GRID_SIZE - padding * 2;
        const x = s.x * GRID_SIZE + padding;
        const y = s.y * GRID_SIZE + padding;

        // Draw body segments with rounding
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, isHead ? 6 : 4);
        ctx.fill();

        if (isHead) {
            // Glow Eye
            ctx.fillStyle = 'white';
            ctx.shadowBlur = 0;
            const eyeSize = 4;
            const offset = 4;
            if (direction.x === 1) {
                ctx.fillRect(x + size - eyeSize - 2, y + 3, eyeSize, eyeSize);
                ctx.fillRect(x + size - eyeSize - 2, y + size - eyeSize - 3, eyeSize, eyeSize);
            } else if (direction.x === -1) {
                ctx.fillRect(x + 2, y + 3, eyeSize, eyeSize);
                ctx.fillRect(x + 2, y + size - eyeSize - 3, eyeSize, eyeSize);
            } else if (direction.y === 1) {
                ctx.fillRect(x + 3, y + size - eyeSize - 2, eyeSize, eyeSize);
                ctx.fillRect(x + size - eyeSize - 3, y + size - eyeSize - 2, eyeSize, eyeSize);
            } else {
                ctx.fillRect(x + 3, y + 2, eyeSize, eyeSize);
                ctx.fillRect(x + size - eyeSize - 3, y + 2, eyeSize, eyeSize);
            }
        }
    });

    // Draw Particles
    particles.forEach(p => p.draw());

    ctx.restore();
}

// Input Handling
window.addEventListener('keydown', e => {
    if (!gameActive) return;
    const key = e.key.toLowerCase();
    if ((key === 'arrowup' || key === 'w') && direction.y !== 1) nextDirection = { x: 0, y: -1 };
    if ((key === 'arrowdown' || key === 's') && direction.y !== -1) nextDirection = { x: 0, y: 1 };
    if ((key === 'arrowleft' || key === 'a') && direction.x !== 1) nextDirection = { x: -1, y: 0 };
    if ((key === 'arrowright' || key === 'd') && direction.x !== -1) nextDirection = { x: 1, y: 0 };
});

// Mobile Controls
const bindNav = (id, x, y) => {
    const btn = document.getElementById(id);
    const handler = (e) => {
        e.preventDefault();
        if ((x !== 0 && direction.x !== -x) || (y !== 0 && direction.y !== -y)) {
            nextDirection = { x, y };
        }
    };
    btn.addEventListener('touchstart', handler);
    btn.addEventListener('mousedown', handler);
};

bindNav('up', 0, -1);
bindNav('down', 0, 1);
bindNav('left', -1, 0);
bindNav('right', 1, 0);

document.getElementById('start-btn').addEventListener('click', () => {
    initGame();
    gameActive = true;
    lastTime = performance.now();
    document.getElementById('overlay').classList.add('hidden');
    requestAnimationFrame(update);
});

// Initial Render
draw();
updateUI();
