const container = document.getElementById('entities-container');
const canvas = document.getElementById('effectsCanvas');
const ctx = canvas.getContext('2d');

let width = window.innerWidth;
let height = window.innerHeight;
canvas.width = width;
canvas.height = height;

window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
});

let entities = [];
let projectiles = [];
let particles = [];
let isBattling = false;
let lastTime = performance.now();

// Stats
const stats = {
    ally: { tanks: 0, soldiers: 0 },
    axis: { tanks: 0, soldiers: 0 }
};

const ENTITY_TYPES = {
    TANK: {
        width: 150, height: 100,
        hp: 300, speed: 20, damage: 50, range: 400, cooldown: 2000,
        class: 'tank'
    },
    SOLDIER: {
        width: 40, height: 40,
        hp: 50, speed: 40, damage: 10, range: 250, cooldown: 1000,
        class: 'soldier'
    }
};

class Entity {
    constructor(type, team) {
        this.typeStr = type;
        this.type = ENTITY_TYPES[type];
        this.team = team;
        this.hp = this.type.hp;
        this.maxHp = this.type.hp;
        this.cooldownTimer = 0;
        this.dead = false;

        // Positioning
        const startX = team === 'ally' ? -this.type.width : width + this.type.width;
        const randomY = Math.random() * (height - this.type.height - 200) + 100;
        
        this.x = startX;
        this.y = randomY;

        // DOM Element
        this.element = document.createElement('div');
        this.element.className = `entity ${this.type.class} ${team}`;
        
        // Health Bar
        this.hpContainer = document.createElement('div');
        this.hpContainer.className = 'health-bar-container';
        this.hpBar = document.createElement('div');
        this.hpBar.className = 'health-bar';
        this.hpContainer.appendChild(this.hpBar);
        this.element.appendChild(this.hpContainer);

        this.updatePosition();
        container.appendChild(this.element);

        // Update stats
        if (type === 'TANK') stats[team].tanks++;
        else stats[team].soldiers++;
        updateUI();
    }

    updatePosition() {
        this.element.style.left = this.x + 'px';
        this.element.style.top = this.y + 'px';
    }

    update(dt) {
        if (this.dead) return;

        if (this.cooldownTimer > 0) {
            this.cooldownTimer -= dt * 1000;
        }

        // Find target
        let target = null;
        let closestDist = Infinity;

        for (let other of entities) {
            if (other.dead || other.team === this.team) continue;
            
            // Calculate center distance
            const dx = (this.x + this.type.width/2) - (other.x + other.type.width/2);
            const dy = (this.y + this.type.height/2) - (other.y + other.type.height/2);
            const dist = Math.sqrt(dx*dx + dy*dy);

            if (dist < closestDist) {
                closestDist = dist;
                target = other;
            }
        }

        if (target && closestDist <= this.type.range) {
            // In range, shoot
            if (this.cooldownTimer <= 0) {
                this.shoot(target);
                this.cooldownTimer = this.type.cooldown + (Math.random() * 500); // Add some randomness
            }
        } else {
            // Move forward
            const dir = this.team === 'ally' ? 1 : -1;
            this.x += dir * this.type.speed * dt;
            this.updatePosition();
        }
    }

    shoot(target) {
        // Create projectile
        const startX = this.x + this.type.width/2 + (this.team === 'ally' ? 20 : -20);
        const startY = this.y + this.type.height/2;
        const targetX = target.x + target.type.width/2;
        const targetY = target.y + target.type.height/2;

        projectiles.push(new Projectile(startX, startY, targetX, targetY, this.type.damage, target, this.typeStr === 'TANK'));
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.hpBar.style.width = Math.max(0, (this.hp / this.maxHp) * 100) + '%';
        if (this.hp <= 0 && !this.dead) {
            this.die();
        }
    }

    die() {
        this.dead = true;
        this.element.remove();
        
        // Spawn big explosion
        spawnExplosion(this.x + this.type.width/2, this.y + this.type.height/2, this.typeStr === 'TANK' ? 50 : 20);

        if (this.typeStr === 'TANK') stats[this.team].tanks--;
        else stats[this.team].soldiers--;
        updateUI();
    }
}

class Projectile {
    constructor(x, y, tx, ty, damage, target, isTankShell) {
        this.x = x;
        this.y = y;
        this.tx = tx;
        this.ty = ty;
        this.damage = damage;
        this.target = target;
        this.isTankShell = isTankShell;
        
        const dx = tx - x;
        const dy = ty - y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const speed = isTankShell ? 800 : 1200; // pixels per second
        
        this.vx = (dx / dist) * speed;
        this.vy = (dy / dist) * speed;
        this.active = true;
    }

    update(dt) {
        if (!this.active) return;
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Check hit
        const dx = this.target.x + this.target.type.width/2 - this.x;
        const dy = this.target.y + this.target.type.height/2 - this.y;
        if (Math.sqrt(dx*dx + dy*dy) < 20) {
            this.active = false;
            if (!this.target.dead) {
                this.target.takeDamage(this.damage);
            }
            spawnExplosion(this.x, this.y, this.isTankShell ? 20 : 5);
        }
    }

    draw() {
        if (!this.active) return;
        ctx.fillStyle = this.isTankShell ? '#ffcc00' : '#ffffaa';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.isTankShell ? 4 : 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Particle {
    constructor(x, y, color, size, speed) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        const angle = Math.random() * Math.PI * 2;
        const v = Math.random() * speed;
        this.vx = Math.cos(angle) * v;
        this.vy = Math.sin(angle) * v;
        this.life = 1.0;
        this.decay = Math.random() * 2 + 1; // decay per second
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= this.decay * dt;
    }

    draw() {
        if (this.life <= 0) return;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

function spawnExplosion(x, y, count) {
    const colors = ['#ff3300', '#ff6600', '#ffcc00', '#555555'];
    for (let i = 0; i < count; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push(new Particle(x, y, color, Math.random() * 5 + 2, 200));
    }
}

function updateUI() {
    document.getElementById('ally-tanks').innerText = stats.ally.tanks;
    document.getElementById('ally-soldiers').innerText = stats.ally.soldiers;
    document.getElementById('axis-tanks').innerText = stats.axis.tanks;
    document.getElementById('axis-soldiers').innerText = stats.axis.soldiers;
}

function gameLoop(time) {
    const dt = (time - lastTime) / 1000;
    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    if (isBattling) {
        // Update entities
        entities.forEach(e => e.update(dt));
        
        // Remove dead entities
        entities = entities.filter(e => !e.dead);

        // Update and draw projectiles
        projectiles.forEach(p => p.update(dt));
        projectiles = projectiles.filter(p => p.active);
        projectiles.forEach(p => p.draw());

        // Update and draw particles
        particles.forEach(p => p.update(dt));
        particles = particles.filter(p => p.life > 0);
        particles.forEach(p => p.draw());
    }

    requestAnimationFrame(gameLoop);
}

// Event Listeners
document.getElementById('spawn-ally').addEventListener('click', () => {
    entities.push(new Entity('TANK', 'ally'));
    for(let i=0; i<3; i++) entities.push(new Entity('SOLDIER', 'ally'));
});

document.getElementById('spawn-axis').addEventListener('click', () => {
    entities.push(new Entity('TANK', 'axis'));
    for(let i=0; i<3; i++) entities.push(new Entity('SOLDIER', 'axis'));
});

document.getElementById('start-battle').addEventListener('click', () => {
    isBattling = !isBattling;
    document.getElementById('start-battle').innerText = isBattling ? 'TẠM DỪNG' : 'TIẾP TỤC';
    document.getElementById('ui-panel').style.opacity = isBattling ? '0.5' : '1';
});

document.getElementById('ui-panel').addEventListener('mouseenter', function() {
    this.style.opacity = '1';
});
document.getElementById('ui-panel').addEventListener('mouseleave', function() {
    if (isBattling) this.style.opacity = '0.5';
});

// Start loop
requestAnimationFrame(gameLoop);
