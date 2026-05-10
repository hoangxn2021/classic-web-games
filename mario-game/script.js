const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set virtual resolution
const V_WIDTH = 800;
const V_HEIGHT = 450;
canvas.width = V_WIDTH;
canvas.height = V_HEIGHT;

const GRAVITY = 0.8;
const JUMP_FORCE = -15;
const SPEED = 5;

// Game State
let score = 0;
let coins = 0;
let time = 400;
let gameActive = false;
let cameraX = 0;

const keys = {
    left: false,
    right: false,
    space: false
};

class Player {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 100;
        this.y = 300;
        this.width = 32;
        this.height = 48;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.isBig = false;
    }

    update() {
        if (keys.left) this.vx = -SPEED;
        else if (keys.right) this.vx = SPEED;
        else this.vx *= 0.8; // Friction

        if (keys.space && this.onGround) {
            this.vy = JUMP_FORCE;
            this.onGround = false;
        }

        this.vy += GRAVITY;
        this.x += this.vx;
        this.y += this.vy;

        // Level boundaries
        if (this.x < 0) this.x = 0;
        
        // Floor collision (fallback)
        if (this.y > V_HEIGHT - this.height - 40) {
            this.y = V_HEIGHT - this.height - 40;
            this.vy = 0;
            this.onGround = true;
        }

        this.checkCollisions();
        
        // Update Camera
        if (this.x > cameraX + V_WIDTH / 2) {
            cameraX = this.x - V_WIDTH / 2;
        }
    }

    checkCollisions() {
        platforms.forEach(p => {
            if (this.x < p.x + p.w &&
                this.x + this.width > p.x &&
                this.y < p.y + p.h &&
                this.y + this.height > p.y) {
                
                // Top collision
                if (this.vy > 0 && this.y + this.height - this.vy <= p.y) {
                    this.y = p.y - this.height;
                    this.vy = 0;
                    this.onGround = true;
                }
                // Bottom collision
                else if (this.vy < 0 && this.y - this.vy >= p.y + p.h) {
                    this.y = p.y + p.h;
                    this.vy = 0;
                    if (p.type === 'brick' || p.type === 'question') {
                        this.hitBlock(p);
                    }
                }
                // Side collision
                else if (this.vx > 0 && this.x + this.width - this.vx <= p.x) {
                    this.x = p.x - this.width;
                }
                else if (this.vx < 0 && this.x - this.vx >= p.x + p.w) {
                    this.x = p.x + p.w;
                }
            }
        });

        // Mushroom collection
        mushrooms.forEach((m, index) => {
            if (this.x < m.x + m.w &&
                this.x + this.width > m.x &&
                this.y < m.y + m.h &&
                this.y + this.height > m.y) {
                this.isBig = true;
                this.height = 64;
                mushrooms.splice(index, 1);
                score += 1000;
                updateHUD();
            }
        });
    }

    hitBlock(p) {
        if (p.type === 'question' && !p.hit) {
            p.hit = true;
            coins++;
            score += 200;
            updateHUD();
            // Spawn Mushroom if it's special
            if (Math.random() > 0.5) {
                mushrooms.push({ x: p.x, y: p.y - 32, w: 32, h: 32, vx: 2 });
            }
        }
    }

    draw() {
        ctx.fillStyle = this.isBig ? '#ff4444' : '#ff0000';
        ctx.fillRect(this.x - cameraX, this.y, this.width, this.height);
        // Add "eye"
        ctx.fillStyle = 'white';
        ctx.fillRect(this.x - cameraX + (this.vx >= 0 ? 20 : 5), this.y + 10, 5, 5);
    }
}

const platforms = [];
const mushrooms = [];

function createLevel() {
    platforms.length = 0;
    // Ground
    platforms.push({ x: 0, y: V_HEIGHT - 40, w: 5000, h: 40, type: 'ground' });
    
    // Some random blocks
    for (let i = 0; i < 20; i++) {
        let x = 400 + i * 200 + Math.random() * 100;
        let y = V_HEIGHT - 150 - Math.random() * 100;
        platforms.push({ x, y, w: 40, h: 40, type: 'brick' });
        
        if (i % 3 === 0) {
            platforms.push({ x: x + 40, y, w: 40, h: 40, type: 'question', hit: false });
        }
    }
}

function updateHUD() {
    document.getElementById('score').innerText = score.toString().padStart(6, '0');
    document.getElementById('coins').innerText = 'x' + coins.toString().padStart(2, '0');
}

function draw() {
    // Clear
    ctx.fillStyle = '#5c94fc';
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);

    // Draw Clouds (parallax)
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 10; i++) {
        ctx.fillRect((i * 400 - cameraX * 0.2) % 2000, 50 + i * 20, 100, 40);
    }

    // Draw Platforms
    platforms.forEach(p => {
        if (p.type === 'ground') {
            ctx.fillStyle = '#744800';
            ctx.fillRect(p.x - cameraX, p.y, p.w, p.h);
            ctx.fillStyle = '#00a800';
            ctx.fillRect(p.x - cameraX, p.y, p.w, 10);
        } else if (p.type === 'brick') {
            ctx.fillStyle = '#d82800';
            ctx.fillRect(p.x - cameraX, p.y, p.w, p.h);
            ctx.strokeStyle = 'rgba(0,0,0,0.3)';
            ctx.strokeRect(p.x - cameraX, p.y, p.w, p.h);
        } else if (p.type === 'question') {
            ctx.fillStyle = p.hit ? '#999' : '#fcc200';
            ctx.fillRect(p.x - cameraX, p.y, p.w, p.h);
            if (!p.hit) {
                ctx.fillStyle = 'white';
                ctx.font = '20px Orbitron';
                ctx.fillText('?', p.x - cameraX + 12, p.y + 28);
            }
        }
    });

    // Draw Mushrooms
    mushrooms.forEach(m => {
        m.x += m.vx;
        // Basic ground collision for mushroom
        if (m.y < V_HEIGHT - 40 - m.h) m.y += 2;
        
        ctx.fillStyle = '#ff8888';
        ctx.beginPath();
        ctx.arc(m.x - cameraX + 16, m.y + 16, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.fillRect(m.x - cameraX + 10, m.y + 8, 5, 5);
        ctx.fillRect(m.x - cameraX + 20, m.y + 15, 5, 5);
    });

    player.draw();
}

function loop() {
    if (!gameActive) return;

    player.update();
    draw();
    
    requestAnimationFrame(loop);
}

const player = new Player();

document.addEventListener('keydown', e => {
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'ArrowRight') keys.right = true;
    if (e.code === 'Space') keys.space = true;
});

document.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'Space') keys.space = false;
});

// Mobile Controls
const bindBtn = (id, key) => {
    const btn = document.getElementById(id);
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); keys[key] = true; });
    btn.addEventListener('touchend', (e) => { e.preventDefault(); keys[key] = false; });
    // Mouse fallback
    btn.addEventListener('mousedown', () => keys[key] = true);
    btn.addEventListener('mouseup', () => keys[key] = false);
};

bindBtn('left', 'left');
bindBtn('right', 'right');
bindBtn('jump', 'space');

document.getElementById('start-btn').addEventListener('click', () => {
    gameActive = true;
    cameraX = 0;
    score = 0;
    coins = 0;
    player.reset();
    createLevel();
    updateHUD();
    document.getElementById('overlay').classList.add('hidden');
    loop();
});

// Initial draw
createLevel();
draw();
