/* ═══════════════════════════════════════════════════════════════
   NODE NETWORK — 2D Canvas for Systems section background
   ═══════════════════════════════════════════════════════════════ */

export function initNodeNetwork() {
    const canvas = document.getElementById('nodes-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;
    let animId;
    let nodes = [];
    const NODE_COUNT = 60;
    const CONNECTION_DIST = 120;

    function resize() {
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width * Math.min(window.devicePixelRatio, 2);
        canvas.height = rect.height * Math.min(window.devicePixelRatio, 2);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        ctx.scale(Math.min(window.devicePixelRatio, 2), Math.min(window.devicePixelRatio, 2));
    }

    function createNodes() {
        const rect = container.getBoundingClientRect();
        nodes = [];
        for (let i = 0; i < NODE_COUNT; i++) {
            nodes.push({
                x: Math.random() * rect.width,
                y: Math.random() * rect.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                radius: Math.random() * 2 + 1,
                pulse: Math.random() * Math.PI * 2
            });
        }
    }

    function draw() {
        const rect = container.getBoundingClientRect();
        const w = rect.width;
        const h = rect.height;
        ctx.clearRect(0, 0, w, h);

        const time = performance.now() * 0.001;

        // Update and draw nodes
        for (const node of nodes) {
            node.x += node.vx;
            node.y += node.vy;

            // Bounce off edges
            if (node.x < 0 || node.x > w) node.vx *= -1;
            if (node.y < 0 || node.y > h) node.vy *= -1;
            node.x = Math.max(0, Math.min(w, node.x));
            node.y = Math.max(0, Math.min(h, node.y));

            // Pulse glow
            const pulseAlpha = 0.4 + Math.sin(time * 1.5 + node.pulse) * 0.2;

            // Node dot
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 206, 201, ${pulseAlpha})`;
            ctx.fill();

            // Outer glow
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius + 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 206, 201, ${pulseAlpha * 0.15})`;
            ctx.fill();
        }

        // Draw connections
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CONNECTION_DIST) {
                    const alpha = (1 - dist / CONNECTION_DIST) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.strokeStyle = `rgba(108, 92, 231, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        // Animated data stream pulses on some connections
        for (let i = 0; i < Math.min(5, nodes.length); i++) {
            const a = nodes[i];
            const b = nodes[(i + 7) % nodes.length];
            const progress = (time * 0.5 + i * 0.3) % 1;
            const px = a.x + (b.x - a.x) * progress;
            const py = a.y + (b.y - a.y) * progress;

            ctx.beginPath();
            ctx.arc(px, py, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(253, 121, 168, 0.6)`;
            ctx.fill();
        }

        animId = requestAnimationFrame(draw);
    }

    resize();
    createNodes();
    draw();

    // Observe visibility to pause when off-screen
    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                if (!animId) draw();
            } else {
                cancelAnimationFrame(animId);
                animId = null;
            }
        },
        { threshold: 0.1 }
    );
    observer.observe(container);

    window.addEventListener('resize', () => {
        resize();
        createNodes();
    }, { passive: true });
}
