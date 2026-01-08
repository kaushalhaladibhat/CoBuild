// =============== ADVANCED CURSOR EFFECTS ===============

// Canvas Trail Cursor Effect
class CanvasCursor {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: 0, y: 0 };
        
        this.resizeCanvas();
        this.setupEventListeners();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    setupEventListeners() {
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    onMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.createParticle();
    }
    
    createParticle() {
        const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        this.particles.push({
            x: this.mouse.x,
            y: this.mouse.y,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2 - 1,
            life: 1,
            decay: 0.98,
            size: Math.random() * 4 + 2,
            color: color
        });
    }
    
    animate = () => {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // gravity
            p.life *= p.decay;
            
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            this.ctx.fill();
            
            if (p.life < 0.01) {
                this.particles.splice(i, 1);
            }
        }
        
        this.ctx.globalAlpha = 1;
        requestAnimationFrame(this.animate);
    }
}

// Fluid Canvas Cursor (Advanced)
class FluidCanvasCursor {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.mouse = { x: 0, y: 0, px: 0, py: 0 };
        this.lines = [];
        this.config = {
            trails: 30,
            size: 60,
            tension: 0.95,
            dampening: 0.25,
            friction: 0.5
        };
        
        this.resizeCanvas();
        this.setupEventListeners();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    setupEventListeners() {
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    onMouseMove(e) {
        this.mouse.px = this.mouse.x;
        this.mouse.py = this.mouse.y;
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        
        if (this.lines.length === 0) {
            for (let i = 0; i < this.config.trails; i++) {
                this.lines.push(new FluidLine({
                    spring: 0.4 + (i / this.config.trails) * 0.025,
                    config: this.config,
                    x: this.mouse.x,
                    y: this.mouse.y
                }));
            }
        }
    }
    
    animate = () => {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.globalCompositeOperation = 'lighter';
        
        const hue = (Date.now() / 30) % 360;
        this.ctx.strokeStyle = `hsla(${hue}, 100%, 60%, 0.3)`;
        this.ctx.lineWidth = 1.5;
        
        for (let line of this.lines) {
            line.update(this.mouse.x, this.mouse.y);
            line.draw(this.ctx);
        }
        
        this.ctx.globalCompositeOperation = 'source-over';
        requestAnimationFrame(this.animate);
    }
}

class FluidLine {
    constructor(options) {
        this.spring = options.spring;
        this.config = options.config;
        this.nodes = [];
        
        for (let i = 0; i < this.config.size; i++) {
            this.nodes.push({
                x: options.x,
                y: options.y,
                vx: 0,
                vy: 0
            });
        }
    }
    
    update(x, y) {
        let node = this.nodes[0];
        node.vx += (x - node.x) * this.spring;
        node.vy += (y - node.y) * this.spring;
        
        for (let i = 0, n = this.nodes.length; i < n; i++) {
            node = this.nodes[i];
            
            if (i > 0) {
                const prev = this.nodes[i - 1];
                node.vx += (prev.x - node.x) * this.spring;
                node.vy += (prev.y - node.y) * this.spring;
                node.vx += prev.vx * this.config.dampening;
                node.vy += prev.vy * this.config.dampening;
            }
            
            node.vx *= this.config.friction;
            node.vy *= this.config.friction;
            node.x += node.vx;
            node.y += node.vy;
        }
    }
    
    draw(ctx) {
        ctx.beginPath();
        ctx.moveTo(this.nodes[0].x, this.nodes[0].y);
        
        for (let i = 1; i < this.nodes.length - 2; i++) {
            const current = this.nodes[i];
            const next = this.nodes[i + 1];
            
            const x = (current.x + next.x) * 0.5;
            const y = (current.y + next.y) * 0.5;
            
            ctx.quadraticCurveTo(current.x, current.y, x, y);
        }
        
        ctx.stroke();
    }
}

// Initialize based on mode
function initCursorEffect(mode) {
    const fluidCanvas = document.getElementById('fluid');
    const canvasCanvas = document.getElementById('cursor-canvas');
    
    // Clear existing
    if (fluidCanvas) fluidCanvas.style.display = 'none';
    if (canvasCanvas) canvasCanvas.style.display = 'none';
    
    if (mode === 'fluid' && fluidCanvas) {
        fluidCanvas.style.display = 'block';
        window.fluidCursorEffect = new FluidCanvasCursor('fluid');
    } else if (mode === 'canvas' && canvasCanvas) {
        canvasCanvas.style.display = 'block';
        window.canvasCursorEffect = new CanvasCursor('cursor-canvas');
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CanvasCursor, FluidCanvasCursor, FluidLine, initCursorEffect };
}
