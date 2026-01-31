class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.originX = x;
        this.originY = y;
        this.color = color;
        this.size = 2; // Slightly larger for retro pixel feel
        this.vx = 0;
        this.vy = 0;
        this.ease = 0.1;
        this.friction = 0.90; // Higher friction for quicker settling
        this.dx = 0;
        this.dy = 0;
        this.distance = 0;
        this.force = 0;
        this.angle = 0;
    }

    update(mouse) {
        this.dx = mouse.x - this.x;
        this.dy = mouse.y - this.y;
        this.distance = this.dx * this.dx + this.dy * this.dy;

        // Interaction radius (squared for perf)
        const radius = 6000;

        if (this.distance < radius) {
            this.angle = Math.atan2(this.dy, this.dx);
            this.force = -radius / this.distance;

            if (this.distance < 100) this.force = -10; // Repel strongly if too close

            const pushX = Math.cos(this.angle) * this.force;
            const pushY = Math.sin(this.angle) * this.force;

            this.vx += pushX;
            this.vy += pushY;
        }

        // Return to origin
        this.vx += (this.originX - this.x) * this.ease;
        this.vy += (this.originY - this.y) * this.ease;

        this.vx *= this.friction;
        this.vy *= this.friction;

        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}

class TerminalParticleSystem {
    constructor(canvasId, text, color) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = 400; // Fixed height banner
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.text = text;
        this.color = color;
        this.particles = [];
        this.mouse = { x: 0, y: 0 };

        this.init();
        this.animate();
        this.addListeners();
    }

    init() {
        // Create offscreen canvas for text analysis
        const offCtx = document.createElement('canvas').getContext('2d');
        offCtx.canvas.width = this.width;
        offCtx.canvas.height = this.height;

        offCtx.font = 'bold 100px "Fira Code", monospace';
        offCtx.fillStyle = 'white';
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';
        offCtx.fillText(this.text, this.width / 2, this.height / 2);

        const imageData = offCtx.getImageData(0, 0, this.width, this.height);
        this.particles = [];

        // Sampling rate for performance (every 4th pixel)
        const gap = 4;

        for (let y = 0; y < this.height; y += gap) {
            for (let x = 0; x < this.width; x += gap) {
                const alpha = imageData.data[(y * this.width + x) * 4 + 3];
                if (alpha > 128) {
                    this.particles.push(new Particle(x, y, this.color));
                }
            }
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.particles.forEach(p => {
            p.update(this.mouse);
            p.draw(this.ctx);
        });
        requestAnimationFrame(() => this.animate());
    }

    addListeners() {
        window.addEventListener('mousemove', (e) => {
            // Adjust mouse coordinates relative to canvas
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });

        window.addEventListener('resize', () => {
            this.width = window.innerWidth;
            this.canvas.width = this.width;
            this.init(); // Re-initialize text on resize
        });
    }
}
