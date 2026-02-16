/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

import { loadShadersFromURLS, buildProgramFromSources, setupWebGL } from "../../libs/utils.js";

let canvas;
let gl;
let program;
let vao;

//Constants
const PARAM_INCREMENT = 0.01;
const ANIM_SPEED = 0.002;
const MAX_NUM_POINTS = 60000;

//UI elements
const ui = {
    fam: document.getElementById("fam"),
    valA: document.getElementById("valA"),
    valB: document.getElementById("valB"),
    valC: document.getElementById("valC"),
    valT: document.getElementById("valT"),
    pointSize: document.getElementById("pointSize"),
    points: document.getElementById("points"),
    param: document.getElementById("param"),
    coefC: document.getElementById("coefC"),
    legend: document.getElementById("legend"),
    aniOrien: document.getElementById("aniOrien")
};

//Initial state
let isAnimated = false;
let animationDirect = true;
let isHiden = false;

let view;
let curve;

//Initialize the program
function setup(shaders) {
    canvas = document.getElementById("gl-canvas");
    gl = setupWebGL(canvas, { alpha: true, preserveDrawingBuffer: false });

    // Create WebGL programs
    program = buildProgramFromSources(gl, shaders["shader1.vert"], shaders["shader1.frag"]);

    gl.useProgram(program);

    view = new View(gl, program, canvas);
    curve = new Curve(gl, program, canvas);

    //Defines the initial curve
    curve.setCurve(1);

    gl.useProgram(null);

    //Ajusts the initial view to the window size
    view.resize(window);

    //Create the buffer for the points
    const points = new Int32Array(MAX_NUM_POINTS);
    for (let i = 0; i < MAX_NUM_POINTS; i++) {
        points[i] = i;
    }

    const aBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, aBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const a_index = gl.getAttribLocation(program, "a_index");

    gl.vertexAttribIPointer(a_index, 1, gl.UNSIGNED_INT, false, 0, 0);
    gl.enableVertexAttribArray(a_index);
    gl.bindVertexArray(null);

    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    window.requestAnimationFrame(animate);
}

// Handle resize events
window.addEventListener("resize", (event) => {
    view.resize(event.target);
});

//Control the event of mouse down (ajuda)
window.addEventListener("mousedown", (event) => {
    view.mousedown(event);
});

//Control the event of mouse up (ajuda)
window.addEventListener("mouseup", () => {
    view.mouseup();
});

//Control the event of mouse movement (ajuda)
window.addEventListener("mousemove", (event) => {
    view.mousemove(event);
});

//Control the event of scrolling wheel
window.addEventListener("wheel", (event) => {
    view.wheel(event);
});

//Control the event of the keyboard
window.addEventListener("keydown", (event) => {
    gl.useProgram(program);
    switch (event.code) {
        case "Digit1": case "Digit2": case "Digit3": case "Digit4": case "Digit5": case "Digit6": case "Digit7":
            curve.digit(event.code);
            break;

        case "KeyR":
            curve.setCurve(curve.family);
            break;

        case "Space":
            //Turns on or off the animation
            isAnimated = !isAnimated;
            break;

        case "KeyW":
            curve.keyW();
            break;

        case "KeyS":
            curve.keyS();
            break;

        case "KeyI":
            //Reverse animation direction
            animationDirect = !animationDirect;
            break;

        case "ArrowLeft":
            curve.arrowLeft();
            break;

        case "ArrowRight":
            curve.arrowRight();
            break;

        case "ArrowUp":
            isAnimated = false;
            curve.alterParam(PARAM_INCREMENT);
            break;

        case "ArrowDown":
            isAnimated = false;
            curve.alterParam(-PARAM_INCREMENT);
            break;

        case "Numpad9":
            curve.numpad9();
            break;

        case "Numpad3":
            curve.numpad3();
            break;

        case "KeyP":
            curve.keyP();
            break;

        case "KeyH":
            //Show or hide the legends
            isHiden = !isHiden;
            break;

        case "NumpadAdd":
            curve.numpadAdd();
            break;

        case "NumpadSubtract":
            curve.numpadSubtract();
            break;
    }
    gl.useProgram(null);
    updateUI();
});


//Update all the ui info
function updateUI() {
    //Update curve info
    ui.param.textContent = curve.selectedParam + 1;
    ui.pointSize.textContent = curve.currentPointSize.toFixed(1);
    ui.valA.textContent = curve.params.a.toFixed(2);
    ui.valB.textContent = curve.params.b.toFixed(2);
    ui.valC.textContent = curve.params.c.toFixed(2);
    ui.valT.textContent = curve.tUpper.toFixed(2);
    ui.fam.textContent = curve.family;
    ui.points.textContent = curve.currentNumPoints;

    //Update direction of animation info
    if (animationDirect) {
        ui.aniOrien.textContent = "Positive";
    } else {
        ui.aniOrien.textContent = "Negative";
    }

    //If the curve selected is 1 will show C
    if (curve.family == 1) {
        coefC.style.display = "inline";
    } else {
        coefC.style.display = "none";
    }

    //See if is gonna show legend
    if (isHiden) {
        legend.style.display = "none";
    } else {
        legend.style.display = "block";
    }
}

function animate(timestamp) {
    window.requestAnimationFrame(animate);
    gl.clear(gl.COLOR_BUFFER_BIT);

    updateUI();

    gl.useProgram(program);
    //If the animation is on will update the current parameter value
    if (isAnimated) {
        if (animationDirect) {
            curve.alterParam(ANIM_SPEED);
        } else {
            curve.alterParam(-ANIM_SPEED);
        }
    }
    gl.bindVertexArray(vao);
    gl.drawArrays(curve.drawingMode, 0, curve.currentNumPoints);
    gl.bindVertexArray(null);
    gl.useProgram(null);
}

loadShadersFromURLS(["shader1.vert", "shader1.frag"]).then(shaders => setup(shaders));