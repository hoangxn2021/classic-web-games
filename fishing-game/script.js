const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const scoreElement = document.getElementById('score');

let score = 0;
let fishes = [];
let foods = [];
let particles = [];
let bubbles = [];
let isGameOver = false;

// Cấu hình màu sắc Neon
const neonColors = [
    '#ff0055', // Pink Red
    '#00ffcc', // Cyan
    '#00ff00', // Green
    '#ffff00', // Yellow
    '#ff00ff', // Magenta
    '#ffaa00'  // Orange
];

class Fish {
    constructor() {
        this.y = Math.random() * (canvas.height - 100) + 50;
        this.direction = Math.random() > 0.5 ? 1 : -1;
        this.x = this.direction === 1 ? -100 : canvas.width + 100;
        
        const sizeMultiplier = Math.random() * 0.5 + 0.5; // 0.5 to 1.0
        this.width = 60 * sizeMultiplier;
        this.height = 30 * sizeMultiplier;
        
        this.speed = (Math.random() * 1.5 + 0.5) * this.direction;
        this.baseSpeed = this.speed;
        this.color = neonColors[Math.floor(Math.random() * neonColors.length)];
        
        this.tailAngle = 0;
        this.tailSpeed = 0.1 * Math.abs(this.speed);
        
        this.targetFood = null;
        this.id = Math.random().toString(36).substr(2, 9);
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.direction === -1) {
            ctx.scale(-1, 1);
        }

        // Đổ bóng Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        ctx.fillStyle = this.color;
        
        // Vẽ thân cá
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Vẽ đuôi cá vẫy
        ctx.translate(-this.width / 2, 0);
        ctx.rotate(Math.sin(this.tailAngle) * 0.3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
        
        // Vẽ mắt cá
        ctx.restore();
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.direction === -1) ctx.scale(-1, 1);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.width / 3, -this.height / 6, this.height / 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.width / 3 + 2, -this.height / 6, this.height / 10, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    update() {
        this.tailAngle += this.tailSpeed;
        
        // Tìm ống máu gần nhất
        let closestFood = null;
        let minDistance = 400; // Khoảng cách phát hiện thức ăn
        
        for (let food of foods) {
            let dx = food.x - this.x;
            let dy = food.y - this.y;
            let distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance < minDistance) {
                minDistance = distance;
                closestFood = food;
            }
        }
        
        if (closestFood) {
            // Bơi về phía thức ăn
            this.targetFood = closestFood;
            let dx = closestFood.x - this.x;
            let dy = closestFood.y - this.y;
            let angle = Math.atan2(dy, dx);
            
            this.x += Math.cos(angle) * (Math.abs(this.baseSpeed) + 1.5);
            this.y += Math.sin(angle) * (Math.abs(this.baseSpeed) + 1.5);
            
            // Xoay đầu cá về hướng thức ăn (cập nhật direction)
            if (dx > 0) this.direction = 1;
            else this.direction = -1;
            
        } else {
            // Bơi bình thường
            this.x += this.baseSpeed;
            // Bơi lượn sóng nhẹ
            this.y += Math.sin(this.x * 0.05) * 0.5;
        }
    }
}

class BloodTube {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 10;
        this.height = 30;
        this.speedY = 1.5;
        this.angle = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.1;
        this.id = Math.random().toString(36).substr(2, 9);
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Glow effect for blood
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff0033';
        
        // Kính ống nghiệm
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.roundRect(-this.width/2, -this.height/2, this.width, this.height, 5);
        ctx.fill();
        ctx.stroke();
        
        // Máu bên trong
        ctx.fillStyle = '#ff0033';
        ctx.beginPath();
        ctx.roundRect(-this.width/2 + 2, 0, this.width - 4, this.height/2 - 2, [0, 0, 3, 3]);
        ctx.fill();
        
        // Nút bần
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#8b5a2b';
        ctx.beginPath();
        ctx.roundRect(-this.width/2 - 1, -this.height/2 - 4, this.width + 2, 6, 2);
        ctx.fill();
        
        ctx.restore();
    }

    update() {
        this.y += this.speedY;
        this.angle += this.rotSpeed;
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 5 + 2;
        this.speedX = (Math.random() - 0.5) * 8;
        this.speedY = (Math.random() - 0.5) * 8;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.02;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
    }
}

class Bubble {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 100;
        this.size = Math.random() * 5 + 2;
        this.speedY = Math.random() * 1 + 0.5;
        this.oscillation = Math.random() * 100;
    }
    
    draw() {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        let oscX = this.x + Math.sin(this.y * 0.05 + this.oscillation) * 10;
        ctx.arc(oscX, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(oscX - this.size*0.3, this.y - this.size*0.3, this.size*0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    update() {
        this.y -= this.speedY;
    }
}

function spawnFish() {
    if (fishes.length < 15) {
        fishes.push(new Fish());
    }
    setTimeout(spawnFish, Math.random() * 2000 + 1000);
}

function spawnBubble() {
    if (bubbles.length < 40) {
        bubbles.push(new Bubble());
    }
    setTimeout(spawnBubble, Math.random() * 200 + 100);
}

function createParticles(x, y, color) {
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Xử lý click thả thức ăn
canvas.addEventListener('click', (e) => {
    foods.push(new BloodTube(e.clientX, e.clientY));
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

function animate() {
    if (isGameOver) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Cập nhật & Vẽ Bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
        bubbles[i].update();
        bubbles[i].draw();
        if (bubbles[i].y < -20) {
            bubbles.splice(i, 1);
        }
    }
    
    // Cập nhật & Vẽ Foods (Ống máu)
    for (let i = foods.length - 1; i >= 0; i--) {
        foods[i].update();
        foods[i].draw();
        if (foods[i].y > canvas.height + 50) {
            foods.splice(i, 1);
        }
    }
    
    // Cập nhật & Vẽ Cá
    for (let i = fishes.length - 1; i >= 0; i--) {
        let fish = fishes[i];
        fish.update();
        fish.draw();
        
        // Kiểm tra cá ra khỏi màn hình
        if ((fish.direction === 1 && fish.x > canvas.width + 150) || 
            (fish.direction === -1 && fish.x < -150)) {
            fishes.splice(i, 1);
            continue;
        }
        
        // Kiểm tra va chạm với thức ăn
        for (let j = foods.length - 1; j >= 0; j--) {
            let food = foods[j];
            let dx = fish.x - food.x;
            let dy = fish.y - food.y;
            let distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance < fish.width / 2 + food.width) {
                // Cá ăn thức ăn
                createParticles(fish.x, fish.y, fish.color);
                fishes.splice(i, 1);
                foods.splice(j, 1);
                score += 10;
                scoreElement.innerText = score;
                
                // Hiệu ứng scale UI nhẹ
                scoreElement.style.transform = 'scale(1.5)';
                setTimeout(() => scoreElement.style.transform = 'scale(1)', 150);
                break;
            }
        }
    }
    
    // Cập nhật & Vẽ Particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animate);
}

// Xử lý Main Menu
document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('ui-container').classList.remove('hidden');
    score = 0;
    scoreElement.innerText = score;
    isGameOver = false;
    
    // Khởi tạo
    spawnFish();
    spawnBubble();
    animate();
});

// Chỉ hiển thị bong bóng ở màn hình chờ (tuỳ chọn)
// Chúng ta có thể gọi animate chờ ở đây nhưng cần điều chỉnh để không update logic cá.
// Tạm thời chỉ hiển thị tĩnh hoặc chờ nút Start.
