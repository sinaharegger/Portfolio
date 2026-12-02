const canvas = document.querySelector(".wurm");
const context = canvas.getContext("2d");
const colors = ["#f2a65a", "#f4d35e", "#70c1a1"];
const points = [];
const pointCount = 42;
const wormThickness = 38;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let width = 0;
let height = 0;
let pixelRatio = 1;
let direction = { x: 1, y: 0 };
let pointer = { x: 0, y: 0, active: false };
let orbitAngle = 0;
let tick = 0;

function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (points.length === 0) {
        const start = { x: width * 0.5, y: height * 0.5 };
        pointer.x = start.x;
        pointer.y = start.y;
        for (let i = 0; i < pointCount; i += 1) {
            points.push({ x: start.x - i * 7, y: start.y });
        }
    }
}

function turnAtEdge(edge) {
    // Choose a fresh heading that points back into the visible page.
    const angle = Math.random() * Math.PI;
    if (edge === "left") direction = { x: Math.cos(angle), y: Math.sin(angle) * (Math.random() < 0.5 ? -1 : 1) };
    if (edge === "right") direction = { x: -Math.cos(angle), y: Math.sin(angle) * (Math.random() < 0.5 ? -1 : 1) };
    if (edge === "top") direction = { x: Math.sin(angle) * (Math.random() < 0.5 ? -1 : 1), y: Math.cos(angle) };
    if (edge === "bottom") direction = { x: Math.sin(angle) * (Math.random() < 0.5 ? -1 : 1), y: -Math.cos(angle) };
}

function draw() {
    context.clearRect(0, 0, width, height);

    const head = points[0];
    const speed = reducedMotion.matches ? 1.4 : 4.2;
    if (pointer.active) {
        const orbitRadius = 72;
        orbitAngle += reducedMotion.matches ? 0.004 : 0.012;
        const destinationX = pointer.x + Math.cos(orbitAngle) * orbitRadius;
        const destinationY = pointer.y + Math.sin(orbitAngle) * orbitRadius;
        const dx = destinationX - head.x;
        const dy = destinationY - head.y;
        const distance = Math.hypot(dx, dy) || 1;
        head.x += (dx / distance) * Math.min(speed, distance);
        head.y += (dy / distance) * Math.min(speed, distance);
    } else {
        head.x += direction.x * speed;
        head.y += direction.y * speed;
    }

    const edgeLimit = wormThickness / 2;
    let hitEdge = null;
    if (head.x <= edgeLimit) {
        head.x = edgeLimit;
        hitEdge = "left";
    } else if (head.x >= width - edgeLimit) {
        head.x = width - edgeLimit;
        hitEdge = "right";
    }
    if (head.y <= edgeLimit) {
        head.y = edgeLimit;
        hitEdge = hitEdge || "top";
    } else if (head.y >= height - edgeLimit) {
        head.y = height - edgeLimit;
        hitEdge = hitEdge || "bottom";
    }
    if (hitEdge && !pointer.active) turnAtEdge(hitEdge);

    for (let i = 1; i < points.length; i += 1) {
        const current = points[i];
        const previous = points[i - 1];
        const followX = previous.x - current.x;
        const followY = previous.y - current.y;
        const gap = Math.hypot(followX, followY) || 1;
        const spacing = 7;
        current.x += (followX / gap) * (gap - spacing);
        current.y += (followY / gap) * (gap - spacing);
    }

    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = wormThickness;
    context.beginPath();
    context.moveTo(points[points.length - 1].x, points[points.length - 1].y);
    for (let i = points.length - 2; i >= 0; i -= 1) {
        const midpointX = (points[i].x + points[i + 1].x) / 2;
        const midpointY = (points[i].y + points[i + 1].y) / 2;
        context.quadraticCurveTo(points[i + 1].x, points[i + 1].y, midpointX, midpointY);
    }
    context.lineTo(head.x, head.y);

    const gradient = context.createLinearGradient(
        points[points.length - 1].x,
        points[points.length - 1].y,
        head.x,
        head.y
    );
    const shift = (tick % 300) / 300;
    colors.forEach((color, index) => {
        const position = (index / colors.length + shift) % 1;
        gradient.addColorStop(position, color);
    });
    gradient.addColorStop(1, colors[Math.floor(tick / 100) % colors.length]);
    context.strokeStyle = gradient;
    context.stroke();

    tick += 1;
    window.requestAnimationFrame(draw);
}

window.addEventListener("resize", resize);
window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (!pointer.active) {
        orbitAngle = Math.atan2(points[0].y - pointer.y, points[0].x - pointer.x);
    }
    pointer.active = true;
});
window.addEventListener("pointerleave", () => {
    pointer.active = false;
    const head = points[0];
    const dx = Math.cos(orbitAngle);
    const dy = Math.sin(orbitAngle);
    const magnitude = Math.hypot(dx, dy) || 1;
    direction = { x: dx / magnitude, y: dy / magnitude };
});
resize();
draw();
