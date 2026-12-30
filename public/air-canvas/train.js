// ===============================
// DOM Elements
// ===============================

const video = document.getElementById("video");
const canvas = document.getElementById("outputCanvas");
const ctx = canvas.getContext("2d");

const brushSlider = document.getElementById("brushSize");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");
const modeText = document.getElementById("mode");
// Store up to 3 lines/strokes
let strokes = [];        // Holds array of line paths
let currentStroke = null; // Holds the line currently being drawn

// ===============================
// Brush & Drawing Settings
// ===============================

let brushColor = "#2196F3";
let brushSize = 8;

let previousX = null;
let previousY = null;
let smoothX = null;
let smoothY = null;

const SMOOTHING = 0.35;
let time = 0;
let angle = 0;

brushSlider.addEventListener("input", () => {
    brushSize = parseInt(brushSlider.value, 10);
});

document.querySelectorAll(".color").forEach(btn => {
    btn.addEventListener("click", () => {
        brushColor = btn.dataset.color;
    });
});

// ===============================
// Canvas Management
// ===============================

function resizeCanvas() {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

clearBtn.addEventListener("click", clearCanvas);

saveBtn.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "drawing.png";
    link.href = canvas.toDataURL();
    link.click();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "c" || e.key === "C") {
        clearCanvas();
    }
});

video.addEventListener("loadedmetadata", resizeCanvas);
window.addEventListener("resize", resizeCanvas);

// ===============================
// Feature 1: Air Canvas Utilities
// ===============================
function drawGlowLine(x1, y1, x2, y2, color = brushColor, size = brushSize) {
    ctx.shadowColor = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = size + 10;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.lineWidth = size;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function fingersUp(landmarks) {
    const tips = [4, 8, 12, 16, 20];
    const fingers = [];

    // Thumb
    fingers.push(landmarks[4].x > landmarks[3].x ? 1 : 0);

    // Index, Middle, Ring, Pinky
    for (let i = 1; i < tips.length; i++) {
        fingers.push(landmarks[tips[i]].y < landmarks[tips[i] - 2].y ? 1 : 0);
    }

    return fingers;
}

// ===============================
// Feature 2: Energy Orb & Magic Effects
// ===============================

// function drawCore(cx, cy) {
//     const gradient = ctx.createRadialGradient(cx, cy, 5, cx, cy, 60);
//     gradient.addColorStop(0, "white");
//     gradient.addColorStop(0.3, "#ff80ff");
//     gradient.addColorStop(1, "rgba(255,0,255,0)");

//     ctx.fillStyle = gradient;
//     ctx.beginPath();
//     ctx.arc(cx, cy, 60, 0, Math.PI * 2);
//     ctx.fill();
// }
// Global rotation angle (increment this once per frame in renderMagic)
let globalAngle = 0;// ===============================
// Creative Multi-Style Dimensional Rings
// ===============================

// Sample mystical rune characters / symbols
const RUNES = ["ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ", "ᚲ", "ᚷ", "ᚹ", "ᚺ", "ᚾ", "ᛁ", "ᛃ", "ᛈ", "ᛇ", "ᛉ", "ᛊ", "ᛏ", "ᛒ", "ᛖ", "ᛗ", "ᛚ", "ᛜ", "ᛞ", "ᛟ"];

function drawCreativeRing(cx, cy, radius, speedX, speedY, speedZ, phase = 0, styleIndex = 0) {
    ctx.save();

    // 1. Position origin at orb center
    ctx.translate(cx, cy);

    // 2. Multi-axis 3D Rotations
    const rotX = globalAngle * speedX + phase;
    const rotY = globalAngle * speedY + phase;
    const rotZ = globalAngle * speedZ + phase;

    ctx.rotate(rotZ);
    const scaleX = Math.cos(rotY);
    const scaleY = Math.cos(rotX);

    ctx.scale(
        Math.abs(scaleX) < 0.05 ? 0.05 : scaleX,
        Math.abs(scaleY) < 0.05 ? 0.05 : scaleY
    );

    ctx.rotate(globalAngle * (speedX + speedY));

    // 3. Dynamic Alpha Depth Fading
    const depthBlur = (Math.abs(scaleX) + Math.abs(scaleY)) / 2;
    ctx.globalAlpha = Math.max(0.35, depthBlur);

    const pulseRadius = radius + Math.sin(globalAngle * 3 + phase) * 4;

    // 4. Render Creative Style
    const variant = styleIndex % 3;

    if (variant === 0) {
        // --- STYLE 1: Mystical Rune Ring (Doctor Strange Style) ---
        drawRuneRing(pulseRadius);
    } else if (variant === 1) {
        // --- STYLE 2: Cyberpunk HUD Notch & Tick Ring ---
        drawHUDNotchRing(pulseRadius);
    } else {
        // --- STYLE 3: Orbiting Plasma Beads & Glowing Nodes ---
        drawPlasmaBeadRing(pulseRadius);
    }

    ctx.restore();
}

// ===============================
// Sub-Style Renderers
// ===============================

// Style 1: Ancient Runes & Glowing Nodes along the perimeter
function drawRuneRing(r) {
    const symbolCount = 12;
    ctx.strokeStyle = "#ff33cc";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#ff00ff";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.5;

    // Thin inner guiding ring
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Draw Runes along the ring
    ctx.font = "14px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < symbolCount; i++) {
        const angle = (i / symbolCount) * Math.PI * 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.PI / 2); // Orient character along ring curve
        ctx.fillText(RUNES[i % RUNES.length], 0, 0);
        ctx.restore();
    }
}

// Style 2: Sci-Fi / Cyberpunk HUD with Radial Tick Marks & Thick Arcs
function drawHUDNotchRing(r) {
    const ticks = 24;
    ctx.strokeStyle = "#00ffff";
    ctx.shadowColor = "#00ffff";
    ctx.shadowBlur = 15;
    ctx.lineWidth = 2;

    // Outward Radial Ticks
    for (let i = 0; i < ticks; i++) {
        const angle = (i / ticks) * Math.PI * 2;
        const innerX = Math.cos(angle) * (r - 6);
        const innerY = Math.sin(angle) * (r - 6);
        const outerX = Math.cos(angle) * (r + 6);
        const outerY = Math.sin(angle) * (r + 6);

        ctx.beginPath();
        ctx.moveTo(innerX, innerY);
        ctx.lineTo(outerX, outerY);
        ctx.stroke();
    }

    // Heavy segmented arc shields
    ctx.lineWidth = 4;
    ctx.setLineDash([40, 30]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
}

// Style 3: Plasma Pearls / Glowing Beads orbiting the ring
function drawPlasmaBeadRing(r) {
    const beadCount = 16;

    // Base glowing halo line
    ctx.strokeStyle = "rgba(255, 0, 255, 0.4)";
    ctx.shadowColor = "#ff00ff";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing energy beads along path
    for (let i = 0; i < beadCount; i++) {
        const angle = (i / beadCount) * Math.PI * 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;

        // Alternating bead size
        const beadRadius = (i % 2 === 0) ? 4 : 2;

        ctx.fillStyle = (i % 2 === 0) ? "#ffffff" : "#00ffff";
        ctx.shadowColor = (i % 2 === 0) ? "#ff00ff" : "#00ffff";
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(x, y, beadRadius, 0, Math.PI * 2);
        ctx.fill();
    }
}
// function drawParticles(cx, cy, timeVal) {
//     for (let i = 0; i < 40; i++) {
//         const a = (i / 40) * Math.PI * 2 + timeVal;
//         const r = 90;

//         const x = cx + Math.cos(a) * r;
//         const y = cy + Math.sin(a) * r;

//         ctx.fillStyle = "#ffd6ff";
//         ctx.beginPath();
//         ctx.arc(x, y, 2, 0, Math.PI * 2);
//         ctx.fill();
//     }
// }

function lightning(x1, y1, x2, y2) {
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i < 10; i++) {
        let t = i / 10;
        let x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 15;
        let y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 15;
        ctx.lineTo(x, y);
    }

    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function drawSparks(cx, cy, radius) {
    for (let i = 0; i < 30; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = radius + Math.random() * 15;

        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;

        ctx.fillStyle = "cyan";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5;

        const px = cx + Math.cos(a) * speed * 10;
        const py = cy + Math.sin(a) * speed * 10;

        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ===============================
// Radiating Energy Rays (Center to Outer Circles)
// ===============================

// ===============================
// Energy Tendrils Coming From Fingertips
// ===============================


// Draw electric plasma rays from fingertips to the center of the orb


function drawFingertipEnergy(hand1, hand2, cx, cy) {
    const tipIndices = [4, 8, 12, 16, 20]; // Thumb, Index, Middle, Ring, Pinky
    const allHands = [hand1, hand2];

    ctx.save();

    allHands.forEach(hand => {
        tipIndices.forEach(tipIdx => {
            // Get screen coordinates for each fingertip
            const fx = hand[tipIdx].x * canvas.width;
            const fy = hand[tipIdx].y * canvas.height;

            // --- 1. Draw glowing aura at fingertip ---
            ctx.fillStyle = "#00ffff";
            ctx.shadowColor = "#00ffff";
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(fx, fy, 5, 0, Math.PI * 2);
            ctx.fill();

            // --- 2. Draw electric lightning ray from fingertip to orb center ---
            ctx.strokeStyle = Math.random() > 0.3 ? "#00ffff" : "#ffffff";
            ctx.lineWidth = Math.random() * 2 + 1.5;

            ctx.beginPath();
            ctx.moveTo(fx, fy);

            // Create jagged lightning segments between finger & core
            const segments = 5;
            for (let i = 1; i < segments; i++) {
                const t = i / segments;
                // Linear interpolation towards center
                let lx = fx + (cx - fx) * t;
                let ly = fy + (cy - fy) * t;

                // Random jitter for electric plasma feel
                lx += (Math.random() - 0.5) * 18;
                ly += (Math.random() - 0.5) * 18;

                ctx.lineTo(lx, ly);
            }

            ctx.lineTo(cx, cy);
            ctx.stroke();
        });
    });

    ctx.restore();
}




// multi lines 
function drawRadiatingEnergy(cx, cy, maxRadius = 110, rayCount = 14) {
    ctx.save();
    
    for (let i = 0; i < rayCount; i++) {
        // Pick a random angle around the full circle
        const angle = Math.random() * Math.PI * 2;
        // Randomize how far each ray extends towards or past the outer ring
        const targetRadius = 20 + Math.random() * (maxRadius - 20);

        // Electric Glow Styling
        const isCyan = Math.random() > 0.4;
        ctx.strokeStyle = isCyan ? "#00ffff" : "#ffffff";
        ctx.shadowColor = isCyan ? "#00ffff" : "#ff00ff";
        ctx.shadowBlur = 10;
        ctx.lineWidth = Math.random() * 2 + 1;

        ctx.beginPath();
        ctx.moveTo(cx, cy);

        // Create a jagged line with 3-5 segments for a lightning/plasma feel
        const segments = 4;
        for (let s = 1; s <= segments; s++) {
            const currentR = (targetRadius / segments) * s;
            // Add slight angular jitter to make the line flicker organically
            const jitterAngle = angle + (Math.random() - 0.5) * 0.25;

            const rx = cx + Math.cos(jitterAngle) * currentR;
            const ry = cy + Math.sin(jitterAngle) * currentR;

            ctx.lineTo(rx, ry);
        }

        ctx.stroke();
    }

    ctx.restore();
}



// function renderMagic(cx, cy, hand1, hand2) {
//     time += 0.03;

//     // 1. Center Glowing Core
//     drawCore(cx, cy);

//     // 2. Electric Rays Originating From Fingertips -> Core
//     if (hand1 && hand2) {
//         drawFingertipEnergy(hand1, hand2, cx, cy);
//     }

//     // 3. Rotating Rings
//     drawRing(cx, cy, 70);
//     drawRing(cx, cy, 90);
//     drawRing(cx, cy, 110);

//     // 4. Orbiting Particles & Sparks
//     drawParticles(cx, cy, time);
//     drawSparks(cx, cy, 90);
// }


// ===============================
// Assembling Particle Text System
// ===============================

// Generates target coordinates for text using an offscreen canvas
// ===============================
// Assembling Particle Text System (Multi-Line + Mirror Fix)
// ===============================

let textParticles = [];

function initTextParticles(lines = ["HI !!", "THIS IS", "SIRANJEEVI"]) {
    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");
    
    offscreen.width = 450;
    offscreen.height = 250;

    // Font and Alignment Settings
    offCtx.font = "bold 38px sans-serif";
    offCtx.fillStyle = "white";
    offCtx.textAlign = "center";
    offCtx.textBaseline = "middle";

    // Line height and vertical positioning
    const lineHeight = 48;
    const totalHeight = lines.length * lineHeight;
    const startY = (offscreen.height - totalHeight) / 2 + lineHeight / 2;

    // Render each line of text onto the offscreen canvas
    lines.forEach((line, index) => {
        offCtx.fillText(line, offscreen.width / 2, startY + index * lineHeight);
    });

    const imgData = offCtx.getImageData(0, 0, offscreen.width, offscreen.height);
    const data = imgData.data;

    textParticles = [];

    // Sample pixels forming the text
    for (let y = 0; y < offscreen.height; y += 4) {
        for (let x = 0; x < offscreen.width; x += 4) {
            const alpha = data[(y * offscreen.width + x) * 4 + 3];
            if (alpha > 128) {
                // MIRROR FIX: Invert the x-axis delta so flipped webcam streams render standard text
                const dx = -(x - offscreen.width / 2);
                const dy = y - offscreen.height / 2;

                // Random outer scatter coordinates
                const angle = Math.random() * Math.PI * 2;
                const scatterDist = 200 + Math.random() * 250;

                textParticles.push({
                    targetX: dx,
                    targetY: dy,
                    scatterX: Math.cos(angle) * scatterDist,
                    scatterY: Math.sin(angle) * scatterDist
                });
            }
        }
    }
}

// Initialize with your formatted message array
initTextParticles(["HI !!", "THIS IS", "SIRANJEEVI"]);

// Draws particles combining into text when hand distance goes high
function drawAssemblingText(cx, cy, handDistance) {
    // Distance Thresholds:
    // Distance < 180px  -> Completely scattered / invisible
    // Distance > 360px  -> Fully combined into "HELLO"
    const minDist = 180;
    const maxDist = 380;

    let progress = (handDistance - minDist) / (maxDist - minDist);
    progress = Math.max(0, Math.min(1, progress)); // Clamp between 0.0 and 1.0

    // Smooth-step easing for clean assembly transition
    const smoothProgress = progress * progress * (3 - 2 * progress);

    if (smoothProgress <= 0.01) return; // Skip rendering if hands are too close

    ctx.save();

    textParticles.forEach(p => {
        // Interpolate position from scattered coordinates to target text position
        const currentDx = p.scatterX * (1 - smoothProgress) + p.targetX * smoothProgress;
        const currentDy = p.scatterY * (1 - smoothProgress) + p.targetY * smoothProgress;

        const px = cx + currentDx;
        const py = cy + currentDy;

        // Visual effects on assembly
        ctx.fillStyle = smoothProgress > 0.85 ? "#ffffff" : "#00ffff";
        ctx.shadowColor = "#ff00ff";
        ctx.shadowBlur = smoothProgress * 15 + 5;
        // ctx.scale(-1,1); 
        // const correctedX = canvas.width - originalX;

        // Particle size expands slightly as text forms
        const pSize = 1.8 + smoothProgress * 1.2;

        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();
}



// Dynamic Core Scaling
function drawCore(cx, cy, radius) {
    const coreSize = radius * 0.6;
    const gradient = ctx.createRadialGradient(cx, cy, 5, cx, cy, coreSize);
    gradient.addColorStop(0, "white");
    gradient.addColorStop(0.3, "#ff80ff");
    gradient.addColorStop(1, "rgba(255,0,255,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, coreSize, 0, Math.PI * 2);
    ctx.fill();
}

// Dynamic Particle Orbit Scaling
function drawParticles(cx, cy, timeVal, radius) {
    for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2 + timeVal;
        const r = radius * 1.1; // Orbit slightly outside the middle ring

        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;

        ctx.fillStyle = "#ffd6ff";
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Render Core & Concentric Rings Scaled to Radius
function renderMagic(cx, cy, hand1, hand2, radius, handDistance) {
    globalAngle += 0.02;

    // 1. Core Energy Orb
    drawCore(cx, cy, radius);

    // 2. Assembling Message inside center (Triggers when distance increases)
    drawAssemblingText(cx, cy, handDistance);

    // 3. Fingertip Energy Rays
    if (hand1 && hand2) {
        drawFingertipEnergy(hand1, hand2, cx, cy);
    }

    // 4. Multi-Dimensional Creative Rings
    const ringCount = Math.max(2, Math.min(8, Math.floor(radius / 25)));

    for (let i = 0; i < ringCount; i++) {
        const ringRadius = radius * (0.35 + i * 0.22);
        const phaseShift = i * (Math.PI / 4);

        const speedX = (i % 2 === 0 ? 1 : -1) * (0.8 + i * 0.2);
        const speedY = (i % 3 === 0 ? 1 : -1) * (1.1 - i * 0.15);
        const speedZ = (i % 2 === 0 ? -1 : 1) * (0.5 + i * 0.3);

        drawCreativeRing(cx, cy, ringRadius, speedX, speedY, speedZ, phaseShift, i);
    }

    // 5. Particles & Sparks
    drawParticles(cx, cy, globalAngle, radius);
    drawSparks(cx, cy, radius);
}
// ===============================
// Main MediaPipe Callback
// ===============================
function onResults(results) {
    // Clear canvas every frame so we can re-render stored lines smoothly
    clearCanvas();

    // ------------------------------------
    // Redraw the saved lines (Maximum 3)
    // ------------------------------------
    strokes.forEach(stroke => {
        for (let i = 1; i < stroke.points.length; i++) {
            drawGlowLine(
                stroke.points[i - 1].x, stroke.points[i - 1].y,
                stroke.points[i].x, stroke.points[i].y,
                stroke.color,
                stroke.size
            );
        }
    });

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        modeText.innerText = "Mode : Waiting";
        currentStroke = null;
        previousX = null;
        previousY = null;
        return;
    }

    // ------------------------------------
    // Single Hand Control
    // ------------------------------------
    if (results.multiHandLandmarks.length === 1) {
        const landmarks = results.multiHandLandmarks[0];
        const fingers = fingersUp(landmarks);

        const indexFinger = fingers[1];
        const middleFinger = fingers[2];
        const ringFinger = fingers[3];
        const pinkyFinger = fingers[4];

        let x = landmarks[8].x * canvas.width;
        let y = landmarks[8].y * canvas.height;

        if (smoothX == null) {
            smoothX = x;
            smoothY = y;
        }
        smoothX = smoothX * (1 - SMOOTHING) + x * SMOOTHING;
        smoothY = smoothY * (1 - SMOOTHING) + y * SMOOTHING;

        // DRAW MODE
        if (indexFinger && !middleFinger) {
            modeText.innerText = "Mode : Drawing";

            // If starting a NEW line gesture
            if (!currentStroke) {
                currentStroke = {
                    color: brushColor,
                    size: brushSize,
                    points: []
                };
                strokes.push(currentStroke);

                // Disappear oldest line if more than 3
                if (strokes.length > 3) {
                    strokes.shift(); // Removes 1st line
                }
            }

            // Add point to active line
            currentStroke.points.push({ x: smoothX, y: smoothY });

        } else {
            // End active line gesture when index finger is lowered/hovering
            currentStroke = null;
            previousX = null;
            previousY = null;

            if (indexFinger && middleFinger) {
                modeText.innerText = "Mode : Hover";
            } else if (!indexFinger && !middleFinger && !ringFinger && !pinkyFinger) {
                modeText.innerText = "Mode : Eraser";
                strokes = []; // Clear stored lines
            } else {
                modeText.innerText = "Mode : Idle";
            }
        }
    }

    // ------------------------------------
    // Two Hands (Energy Orb Visual)
    // ------------------------------------

    



   // ------------------------------------
    // Two Hands (Energy Orb + Fingertip Lightning)
    // ------------------------------------
    // ------------------------------------
    // Two Hands (Dynamic Energy Orb)
    // ------------------------------------
    if (results.multiHandLandmarks.length === 2) {
        modeText.innerText = "Mode : Energy Orb";

        const hand1 = results.multiHandLandmarks[0];
        const hand2 = results.multiHandLandmarks[1];

        const x1 = hand1[9].x * canvas.width;
        const y1 = hand1[9].y * canvas.height;
        const x2 = hand2[9].x * canvas.width;
        const y2 = hand2[9].y * canvas.height;

        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2;

        const dx = x2 - x1;
        const dy = y2 - y1;
        const handDistance = Math.sqrt(dx * dx + dy * dy);

        const dynamicRadius = Math.max(40, Math.min(220, handDistance * 0.35));

        lightning(x1, y1, x2, y2);
        
        // Pass handDistance as the 6th parameter
        renderMagic(cx, cy, hand1, hand2, dynamicRadius, handDistance);
    }
}

// ===============================
// MediaPipe Initialization
// ===============================

const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

hands.onResults(onResults);

const camera = new Camera(video, {
    onFrame: async () => {
        await hands.send({ image: video });
    },
    width: 1280,
    height: 720
});

async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
    });

    video.srcObject = stream;
    await video.play();
    resizeCanvas();
    camera.start();
}

startCamera();