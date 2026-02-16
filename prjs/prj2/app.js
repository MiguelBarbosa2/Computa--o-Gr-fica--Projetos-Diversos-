/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

import { buildProgramFromSources, loadShadersFromURLS, setupWebGL } from "../../libs/utils.js";
import { vec3, vec4, mat4, ortho, lookAt, flatten, perspective, mult, translate, rotateY, rotateX, rotateZ, scalem, inverse } from "../../libs/MV.js";
import { modelView, loadMatrix, multRotationX, multRotationY, multRotationZ, multScale, multTranslation, popMatrix, pushMatrix } from "../../libs/stack.js";
import { scene } from "./graph.js";

import * as CUBE from '../../libs/objects/cube.js';
import * as CYLINDER from '../../libs/objects/cylinder.js'
import * as SPHERE from '../../libs/objects/sphere.js'

const tarsDown = document.getElementById("tarsDown");
const poten = document.getElementById("poten");
const curView = document.getElementById("curView");
const tarLim = document.getElementById("tarLim");

const GRAVITY = -9.81;

const FLOOR_N = 10;
const FLOOR_WIDTH = 0.5;
const FLOOR_HEIGTH = 0.02;

const BLACK = vec3(0, 0, 0);
const WHITE = vec3(1, 1, 1);
const BEIGE = vec3(0.82, 0.72, 0.55);
const DARKER_RED = vec3(0.5, 0, 0);
const DARKER_GREEN = vec3(0, 0.5, 0);
const DARK_GREEN = vec3(0, 0.2, 0);
const DARK_BLUE = vec3(0, 0, 0.2);
const DARKER_GRAY = vec3(0.15, 0.15, 0.15);


const TOMATO_WIDTH = 0.1;
const TOMATO_HEIGHT = 0.1;
const LEAF_LENGTH = 0.05;
const LEAF_HEIGHT = 0.03;
const LEAF_WIDTH = 0.07;
const LEAF_Z_ROTATION = 45;
const TOMATO_Y_TRANSLACTION = - 0.1 / 2;

const N_TARGETS_LIMIT = 15;

const TORSO_LENGTH = 0.1;
const TORSO_HEIGHT = 0.3;
const TORSO_WIDTH = 0.2;

const LEGS_LENGTH = TORSO_LENGTH;
const LEGS_HEIGHT = 0.3;
const LEGS_WIDTH = TORSO_WIDTH / 2;

const ARMS_LENGTH = TORSO_LENGTH;
const ARMS_HEIGHT = 0.25;
const ARMS_WIDTH = TORSO_WIDTH / 2;

const HEAD_WIDTH = 0.15;
const HEAD_HEIGHT = 0.15;

const LEGS_Y_OFFSET = LEGS_HEIGHT / 2;
const LEGS_Z_OFFSET = LEGS_WIDTH / 2;
const TORSO_OFFSET = (LEGS_HEIGHT / 2) + (TORSO_HEIGHT / 2);
const ARMS_Y_OFFSET = TORSO_HEIGHT / 2 - ARMS_HEIGHT / 2;
const ARMS_Z_OFFSET = (ARMS_WIDTH / 2) + (TORSO_WIDTH / 2);
const HEAD_OFFSET = (TORSO_HEIGHT / 2) + (HEAD_HEIGHT / 2);

const ZOOM_FACTOR = 1.1;

const SPEED = 5.0;

let isTriangleMode = true;
let multiView = false;
let paralela = true;
let viewMode = true;
let currentView = 4;
let isHiden = false;

let zoom = 1.5;
let move = 0;
let rb = 0;
let rc = 0;

let alpha = 63.4
let l = 0.5
let theta = 0;
let gamma = 20;

let maxMove = 1;
let minMove = -1;

let dt = 0.012;
let power = -1;
let tomatoList = [];
let tomatoNumber = 0;

let targetList = [];
let targetNumber = 0;
let targetsDown = 0;
let limitTargets = false;

function setup(shaders) {
    let canvas = document.getElementById("gl-canvas");
    let aspect = canvas.width / canvas.height;

    let gl = setupWebGL(canvas);

    let program = buildProgramFromSources(gl, shaders["shader.vert"], shaders["shader.frag"]);

    const u_color = gl.getUniformLocation(program, "u_color");
    let mProjection = ortho(-aspect * zoom, aspect * zoom, -zoom, zoom, -1000, 1000);

    resize_canvas();
    window.addEventListener("resize", resize_canvas);

    function resize_canvas(event) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        aspect = canvas.width / canvas.height;

        gl.viewport(0, 0, canvas.width, canvas.height);
        mProjection = ortho(-aspect * zoom, aspect * zoom, -zoom, zoom, -1000, 1000);
    }

    createFloor();
    movementLimit();

    document.onkeydown = function (event) {
        switch (event.key) {
            case 'h':
                isHiden = !isHiden;
                break;
            case '0':
                multiView = !multiView;
                currentView = 4;
                break
            case '1': case '2': case '3': case '4': case '5':
                let num = Number(event.key);
                if (currentView != num && !multiView) {
                    currentView = num;
                    zoom = 1.5;
                }
                break;
            case '8':
                viewMode = !viewMode;
                break;
            case '9':
                paralela = !paralela;
                break;
            case ' ':
                isTriangleMode = !isTriangleMode;
                break;
            case 'q':
                if (move < maxMove) {
                    searchNode("moveTank").transform.translation[0] += 0.05;
                    rotateWheelFoward();
                    move += 0.05;
                }
                break;
            case 'e':
                if (move > minMove) {
                    searchNode("moveTank").transform.translation[0] -= 0.05;
                    rotateWheelBackward();
                    move -= 0.05;
                }
                break;
            case 'w':
                rc = Math.min(67, rc + 1);
                searchNode("cannonOffset").transform.rotation[2] = rc;
                break;
            case 's':
                rc = Math.max(-8, rc - 1);
                searchNode("cannonOffset").transform.rotation[2] = rc;
                break;
            case 'a':
                rb += 1;
                searchNode("base3Offset").transform.rotation[1] = rb;
                break;
            case 'd':
                rb -= 1;
                searchNode("base3Offset").transform.rotation[1] = rb;
                break;
            case 'z':
                shootTomato();
                break;
            case 'p':
                power = Math.max(-5, power - 0.1);
                break;
            case 'o':
                power = Math.min(-0.1, power + 0.1);
                break;
            case 't':
                if (!limitTargets) {
                    createTarget();
                }
                break;
            case 'r':
                if (currentView == 4) {
                    if (viewMode) {
                        alpha = 63.4
                        l = 0.5
                    } else {
                        theta = 0;
                        gamma = 20;
                    }
                }
                zoom = 1.5;
                break
            case 'ArrowUp':
                if (viewMode) {
                    alpha += 0.1;
                } else {
                    gamma += 1;
                }
                break;
            case 'ArrowDown':
                if (viewMode) {
                    alpha -= 0.1;
                } else {
                    gamma -= 1;
                }
                break;
            case 'ArrowLeft':
                if (viewMode) {
                    l += 0.1;
                } else {
                    theta += 1;
                }
                break;
            case 'ArrowRight':
                if (viewMode) {
                    l -= 0.1;
                } else {
                    theta -= 1;
                }
                break;
        }
    }

    gl.clearColor(0.25, 0.88, 0.82, 1.0);
    gl.enable(gl.DEPTH_TEST);   // Enables Z-buffer depth test

    CUBE.init(gl);
    CYLINDER.init(gl);
    SPHERE.init(gl);

    window.requestAnimationFrame(render);

    window.addEventListener("wheel", (event) => {
        if (currentView != 5) {
            if (event.deltaY > 0)
                zoom = zoom * ZOOM_FACTOR;
            else
                zoom = zoom / ZOOM_FACTOR;
        }
    });

    function uploadProjection() {
        uploadMatrix("u_projection", mProjection);
    }

    function uploadModelView() {
        uploadMatrix("u_model_view", modelView());
    }

    function uploadMatrix(name, m) {
        gl.uniformMatrix4fv(gl.getUniformLocation(program, name), false, flatten(m));
    }

    function makeView(i) {
        if (i == 1) return lookAt([move, 0.6, 2], [move, 0.6, 0], [0, 1, 0]);
        if (i == 2) return lookAt([move, 2.0, 0], [move, 0.6, 0], [0, 0, -1]);
        if (i == 3) return lookAt([2 + move, 0.6, 0], [move, 0.6, 0], [0, 1, 0]);
        if (i == 4) {
            if (viewMode) {
                let oblique = mat4(
                    1.0, 0.0, -l * Math.cos(alpha), 0.0,
                    0.0, 1.0, -l * Math.sin(alpha), 0.0,
                    0.0, 0.0, 1.0, 0.0,
                    0.0, 0.0, 0.0, 1.0
                );

                return mult(oblique, translate(-move, 0.0, 0.0));
            } else {
                let MAP = lookAt([0, 0.6, 2], [0, 0.6, 0], [0, 1, 0])
                let Rx = rotateX(gamma);
                let Ry = rotateY(theta);

                return mult(MAP, mult(Rx, mult(Ry, translate(-move, 0.0, 0.0))));
            }
        }
        if (i == 5) {
            let view = lookAt([0.2, 0.1, 0], [6, 1.5, 0], [0, 1, 0]);
            let Ry = rotateY(-rb);
            let Rz = rotateZ(-rc);
            let p = getWorldPosition("cannon")

            return mult(view, mult(Rz, mult(Ry, translate(-p[0], -p[1], -p[2]))));
        }
    }

    function searchNode(nameOfNode) {
        if (nameOfNode == "scene") {
            return scene;
        }
        let childsOfGraph = scene.childs;
        let nodeFound = null;
        let nChecked = 0;
        while (nodeFound == null && childsOfGraph.length != nChecked) {
            let node = childsOfGraph[nChecked];
            if (node.name == nameOfNode) {
                nodeFound = node;
            }
            if (node.childs) {
                childsOfGraph = childsOfGraph.concat(node.childs);
            }
            nChecked++;
        }
        return nodeFound;
    }

    function createFloor() {
        let colorTile;
        let floorTileNumber = 0;

        for (let i = -FLOOR_N; i <= FLOOR_N; i++) {
            for (let j = -FLOOR_N; j <= FLOOR_N; j++) {
                if ((i + j) % 2 == 0) {
                    colorTile = WHITE;
                } else {
                    colorTile = DARKER_GRAY;
                }
                createChild("floorTile" + floorTileNumber, "leafNode", "floor",
                    [[FLOOR_WIDTH * i, - FLOOR_HEIGTH / 2, FLOOR_WIDTH * j], [0, 0, 0], [FLOOR_WIDTH, FLOOR_HEIGTH, FLOOR_WIDTH]], [CUBE, colorTile]);
                floorTileNumber++;
            }
        }
    }

    function movementLimit() {
        minMove = - FLOOR_N * FLOOR_WIDTH - FLOOR_WIDTH / 2 + searchNode("wheel1").transform.scale[0] * 3;
        maxMove = FLOOR_N * FLOOR_WIDTH + FLOOR_WIDTH / 2 - searchNode("wheel1").transform.scale[0] * 3;
    }

    function rotateWheelBackward() {
        let tank = searchNode("moveTank");
        for (let i = 0; i < tank.childs.length && tank.childs[i].name.includes("wheel"); i++) {
            tank.childs[i].transform.rotation[2] += 5;
        }
    }
    function rotateWheelFoward() {
        let tank = searchNode("moveTank");
        for (let i = 0; i < tank.childs.length && tank.childs[i].name.includes("wheel"); i++) {
            tank.childs[i].transform.rotation[2] -= 5;
        }
    }

    function createChild(name, type, parent, transform, extra, where) {
        let newNode;
        if (type == "internalNode") {
            newNode = {
                name: name,
                type: "internalNode",
                parent: parent,
                transform: {
                    translation: transform[0],
                    rotation: transform[1],
                    scale: transform[2]
                },
                childs: extra
            }
        }
        if (type == "leafNode") {
            newNode = {
                name: name,
                type: "leafNode",
                parent: parent,
                geometric: extra[0],
                color: extra[1],
                transform: {
                    translation: transform[0],
                    rotation: transform[1],
                    scale: transform[2]
                }
            }
        }
        if (where == null) {
            searchNode(parent).childs.push(newNode);
        } else {
            searchNode(parent).childs.splice(where, 0, newNode);
        }
    }

    function shootTomato() {
        let tomatoPos = getWorldPositionTomato();
        createChild("tomato" + tomatoNumber, "internalNode", "scene", [tomatoPos, [0, 0, 0], [1, 1, 1]], [], 2 + tomatoList.length);
        createChild("skin" + tomatoNumber, "leafNode", "tomato" + tomatoNumber, [[0, 0, 0], [0, 0, 0], [TOMATO_WIDTH, TOMATO_HEIGHT, TOMATO_WIDTH]], [SPHERE, DARKER_RED]);
        createChild("leafs" + tomatoNumber, "internalNode", "tomato" + tomatoNumber, [[0, 0, 0], [0, rb, 0], [1, 1, 1]], []);
        createChild("leaf1Of" + tomatoNumber, "leafNode", "leafs" + tomatoNumber, [[0, TOMATO_HEIGHT / 2, LEAF_WIDTH / 2], [0, 0, -LEAF_Z_ROTATION], [LEAF_LENGTH, LEAF_HEIGHT, LEAF_WIDTH]], [SPHERE, DARKER_GREEN]);
        createChild("leaf2Of" + tomatoNumber, "leafNode", "leafs" + tomatoNumber, [[0, TOMATO_HEIGHT / 2, -LEAF_WIDTH / 2], [0, 0, LEAF_Z_ROTATION], [LEAF_LENGTH, LEAF_HEIGHT, LEAF_WIDTH]], [SPHERE, DARKER_GREEN]);
        let tomatoNode = searchNode("tomato" + tomatoNumber);

        let totalRotation = mult(rotateY(rb), mult(rotateZ(rc), rotateZ(searchNode("cannon").transform.rotation[2])));
        let dir = mult(totalRotation, vec4(0, power, 0, 0));
        let initialVelocity = [dir[0] * SPEED, dir[1] * SPEED, dir[2] * SPEED];
        tomatoList.push([tomatoNode, initialVelocity]);
        tomatoNumber++;
    }

    function createTarget() {
        let error = getWorldPosition("base1");
        let x;
        let z;
        const minDistance = 3.2;
        do {
            x = (Math.random() - 0.5) * -searchNode("floor").childs[0].transform.translation[0] * 2;
            z = (Math.random() - 0.5) * -searchNode("floor").childs[0].transform.translation[2] * 2;;
        } while (Math.hypot(x - error[0], z - error[2]) < minDistance);

        createChild("target" + targetNumber, "internalNode", "scene", [[x, 0, z], [0, 0, 0], [1, 1, 1]], [], 3 + tomatoList.length + targetList.length);
        createChild("legsOffset" + targetNumber, "internalNode", "target" + targetNumber, [[0, LEGS_Y_OFFSET, 0], [0, 0, 0], [1, 1, 1]], []);
        createChild("leg1T" + targetNumber, "leafNode", "legsOffset" + targetNumber, [[0, 0, LEGS_Z_OFFSET], [0, 0, 0], [LEGS_LENGTH, LEGS_HEIGHT, LEGS_WIDTH]], [CUBE, DARK_BLUE]);
        createChild("leg2T" + targetNumber, "leafNode", "legsOffset" + targetNumber, [[0, 0, -LEGS_Z_OFFSET], [0, 0, 0], [LEGS_LENGTH, LEGS_HEIGHT, LEGS_WIDTH]], [CUBE, DARK_BLUE]);
        createChild("torsoOffset" + targetNumber, "internalNode", "legsOffset" + targetNumber, [[0, TORSO_OFFSET, 0], [0, 0, 0], [1, 1, 1]], []);
        createChild("torso" + targetNumber, "leafNode", "torsoOffset" + targetNumber, [[0, 0, 0], [0, 0, 0], [TORSO_LENGTH, TORSO_HEIGHT, TORSO_WIDTH]], [CUBE, DARK_GREEN]);
        createChild("arms" + targetNumber, "internalNode", "torsoOffset" + targetNumber, [[0, ARMS_Y_OFFSET, 0], [0, 0, 0], [1, 1, 1]], []);
        createChild("arm1T" + targetNumber, "leafNode", "arms" + targetNumber, [[0, 0, ARMS_Z_OFFSET], [0, 0, 0], [ARMS_LENGTH, ARMS_HEIGHT, ARMS_WIDTH]], [CUBE, DARK_GREEN]);
        createChild("arm2T" + targetNumber, "leafNode", "arms" + targetNumber, [[0, 0, -ARMS_Z_OFFSET], [0, 0, 0], [ARMS_LENGTH, ARMS_HEIGHT, ARMS_WIDTH]], [CUBE, DARK_GREEN]);
        createChild("headOffset" + targetNumber, "internalNode", "torsoOffset" + targetNumber, [[0, HEAD_OFFSET, 0], [0, 0, 0], [1, 1, 1]], []);
        createChild("head" + targetNumber, "leafNode", "headOffset" + targetNumber, [[0, 0, 0], [0, 0, 0], [HEAD_WIDTH, HEAD_HEIGHT, HEAD_WIDTH]], [SPHERE, BEIGE]);

        targetList.push(searchNode("target" + targetNumber));
        limitTargets = targetList.length >= N_TARGETS_LIMIT;
        targetNumber++;
    }

    function targetGotHit(target, worldPos) {
        let targetNumber = + target.name.substr(6);
        let bodyParts = ["head" + targetNumber, "torso" + targetNumber];
        let hit = false;

        for (let i = 0; i < bodyParts.length && !hit; i++) {
            let node = searchNode(bodyParts[i]);
            let mat = mat4();
            while (node.parent && node.parent !== "") {
                let nodeMatrix = getMatrix(node);
                mat = mult(nodeMatrix, mat);
                node = searchNode(node.parent);
            }
            const matIverted = inverse(mat);
            const localTomato = mult(matIverted, vec4(worldPos[0], worldPos[1], worldPos[2], 1.0));
            const x = localTomato[0], y = localTomato[1], z = localTomato[2];
            hit = (x * x + y * y + z * z) <= 1.0;
        }
        return hit;
    }


    function drawObj(node) {
        uploadModelView();
        if (isTriangleMode || node.name.includes("floorTile") || node.name.includes("skin") || node.name.includes("leaf")) {
            gl.uniform3fv(u_color, node.color);
            node.geometric.draw(gl, program, gl.TRIANGLES);
        }
        if (!(node.name.includes("skin") || node.name.includes("leaf"))) {
            gl.uniform3fv(u_color, BLACK);
            node.geometric.draw(gl, program, gl.LINES);
        }
    }

    function drawNode(node) {
        pushMatrix();
        multTranslation(node.transform.translation);
        let [rx, ry, rz] = node.transform.rotation;
        multRotationZ(rz);
        multRotationY(ry);
        multRotationX(rx);
        multScale(node.transform.scale);
        if (node.color && node.geometric) {
            drawObj(node);
        }
        if (node.childs) {
            for (let child of node.childs) {
                drawNode(child);
            }
        }
        popMatrix();
    }

    function getMatrix(node) {
        let t = translate(node.transform.translation);
        let rx = rotateX(node.transform.rotation[0]);
        let ry = rotateY(node.transform.rotation[1]);
        let rz = rotateZ(node.transform.rotation[2]);
        let s = scalem(node.transform.scale);
        return mult(t, mult(rz, mult(ry, mult(rx, s))));
    }

    function getWorldPositionTomato() {
        let node = searchNode("cannon");
        let pos = vec3(0, TOMATO_Y_TRANSLACTION - node.transform.scale[1] / 2, 0);
        while (node.parent && node.parent !== "") {
            if (!node) break;
            let m = getMatrix(node);
            pos = mult(m, vec4(pos[0], pos[1], pos[2], 1.0));
            node = searchNode(node.parent);;
        }
        return [pos[0], pos[1], pos[2]];
    }

    function getWorldPosition(nodeName) {
        let node = searchNode(nodeName);
        let pos = vec3(node.transform.translation[0], node.transform.translation[1], node.transform.translation[2]);
        let current = node;
        while (current.parent && current.parent !== "") {
            const parent = searchNode(current.parent);
            if (!parent) break;
            let m = getMatrix(parent);
            pos = mult(m, vec4(pos[0], pos[1], pos[2], 1.0));
            current = parent;
        }
        return [pos[0], pos[1], pos[2]];
    }

    function updateUI() {
        document.getElementById("tarsDown").textContent = targetsDown;
        document.getElementById("poten").textContent = (-power).toFixed(1);
        if (multiView) {
            document.getElementById("curView").textContent = "Multi view";
        } else {
            document.getElementById("curView").textContent = currentView.toString();
        }
        if (limitTargets) {
            document.getElementById("tarLim").textContent = "Max targets spawned!"
        } else {
            document.getElementById("tarLim").textContent = targetList.length.toString();
        }
    }

    function render() {
        window.requestAnimationFrame(render);

        updateUI();

        if (isHiden) {
            legend.style.display = "none";
        } else {
            legend.style.display = "block";
        }

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(program);

        if (paralela) {
            mProjection = ortho(-aspect * zoom, aspect * zoom, -zoom, zoom, -1000, 1000);
        } else {
            let n = Math.min(180, Math.max(60 * zoom, 0));
            mProjection = perspective(n, aspect, 0.1, 1000);
        }

        uploadProjection();

        if (multiView) {
            let w2 = canvas.width / 2;
            let h2 = canvas.height / 2;

            gl.viewport(0, h2, w2, h2);
            loadMatrix(makeView(1));
            drawNode(scene);

            gl.viewport(w2, h2, w2, h2);
            loadMatrix(makeView(2));
            drawNode(scene);

            gl.viewport(0, 0, w2, h2);
            loadMatrix(makeView(3));
            drawNode(scene);

            gl.viewport(w2, 0, w2, h2);;
            loadMatrix(makeView(4));
            mProjection = ortho(-aspect * zoom, aspect * zoom, -zoom, zoom, -1000, 1000);
            uploadProjection();
            drawNode(scene);

        } else {
            gl.viewport(0, 0, canvas.width, canvas.height);
            loadMatrix(makeView(currentView));
            if (currentView == 4) {
                mProjection = ortho(-aspect * zoom, aspect * zoom, -zoom, zoom, -1000, 1000);
                uploadProjection();
            }
            if (currentView == 5) {
                mProjection = perspective(60 * zoom, aspect, 0.1, 1000);
                uploadProjection();
            }
            drawNode(scene);
        }

        for (let i = 0; i < tomatoList.length; i++) {
            const tomato = tomatoList[i][0];
            const velocity = tomatoList[i][1];
            const p = tomato.transform.translation;

            p[0] += velocity[0] * dt;
            p[1] += velocity[1] * dt;
            p[2] += velocity[2] * dt;

            velocity[1] += GRAVITY * dt;

            const worldPos = getWorldPosition(tomato.name);
            let colide = false;

            for (let i = 0; i < targetList.length && !colide; i++) {
                if (targetGotHit(targetList[i], worldPos)) {
                    colide = true;
                    scene.childs.splice(2 + i + tomatoList.length, 1);
                    targetList.splice(i, 1);
                    limitTargets = false;
                    targetsDown++;
                }
            }

            if (worldPos[1] <= 0 || colide) {
                scene.childs.splice(2 + i, 1);
                tomatoList.splice(i, 1);
            }
        }
    }
}


const urls = ["shader.vert", "shader.frag"];
loadShadersFromURLS(urls).then(shaders => setup(shaders))