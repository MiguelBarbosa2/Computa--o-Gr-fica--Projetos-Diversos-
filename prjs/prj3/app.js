import { buildProgramFromSources, loadShadersFromURLS, setupWebGL } from '../../libs/utils.js';
import { length, flatten, inverse, mult, normalMatrix, perspective, lookAt, vec4, vec3, vec2, subtract, rotate } from '../../libs/MV.js';
import { modelView, loadMatrix, multScale, multTranslation, popMatrix, pushMatrix } from "../../libs/stack.js";

import * as dat from '../../libs/dat.gui.module.js';
import * as CUBE from '../../libs/objects/cube.js';
import * as SPHERE from '../../libs/objects/sphere.js';
import * as TORUS from '../../libs/objects/torus.js';
import * as BUNNY from '../../libs/objects/bunny.js';

function setup(shaders) {
    const canvas = document.getElementById('gl-canvas');
    const gl = setupWebGL(canvas);
    const MAX_LIGHTS = 8;
    const INITIAL_LIGHT_NUM = 3;

    const BASE_OFFSET = -0.5;
    const BASE_WIDTH = 10;
    const BASE_HEIGHT = 0.5;
    const BASE_SHININESS = 100.0;
    const BASE_KA = [80, 80, 80];
    const BASE_KD = [200, 200, 200];
    const BASE_KS = [150, 150, 150];

    const OBJECTS_OFFSET = 0.5;
    const OBJECTS_TRANSLATION = 2.5;

    const CUBE_SCALE = [2, 2, 2];
    const CUBE_SHININESS = 100.0;
    const CUBE_KA = [80, 80, 80];
    const CUBE_KD = [200, 200, 200];
    const CUBE_KS = [150, 150, 150];

    const BUNNY_SCALE = [2, 2, 2];

    const SPHERE_SCALE = [2, 2, 2];
    const SPHERE_SHININESS = 32.0;
    const SPHERE_KA = [54, 33, 13];
    const SPHERE_KD = [181, 110, 46];
    const SPHERE_KS = [204, 140, 89];

    const TORUS_OFFSET = 0.2;
    const TORUS_SCALE = [2, 2, 2];
    const TORUS_SHININESS = 100.0;
    const TORUS_KA = [77, 38, 0];
    const TORUS_KD = [255, 128, 0];
    const TORUS_KS = [200, 200, 200];

    CUBE.init(gl);
    SPHERE.init(gl);
    TORUS.init(gl);
    BUNNY.init(gl);

    let mView, mProjection;
    let down = false;
    let lastX, lastY;
    let numLight = 0;

    const programPhong = buildProgramFromSources(gl, shaders['phongshader.vert'], shaders['phongshader.frag']);
    const programGouraund = buildProgramFromSources(gl, shaders['gouraudshader.vert'], shaders['gouraudshader.frag']);
    let correntProgram = programPhong;

    let options = {
        backface: true,
        depth: true,
        phong_gouraud: false
    }

    let camera = {
        eye: vec3(0, 5, 10),
        at: vec3(0, 0, 0),
        up: vec3(0, 1, 0),
        fovy: 45,
        aspect: 1,
        near: 0.1,
        far: 40
    }

    let lights = []

    const lightTypes = {
        Directional: 0,
        Point: 1,
        Spotlight: 2
    };

    let material = {
        Ka: vec3(150, 150, 150),
        Kd: vec3(150, 150, 150),
        Ks: vec3(200, 200, 200),
        shininess: 100
    }

    const gui = new dat.GUI();

    const optionsGui = gui.addFolder("options");
    optionsGui.add(options, "backface").name("Backface culling");
    optionsGui.add(options, "depth").name("Depth test");
    optionsGui.add(options, "phong_gouraud").name("Phong/Gouraud");

    const cameraGui = gui.addFolder("camera");
    cameraGui.add(camera, "fovy").min(1).max(100).step(1).listen();
    cameraGui.add(camera, "near").min(0.1).max(40).step(0.01).listen().onChange(function (v) {
        camera.near = Math.min(camera.far - 0.5, v);
    });
    cameraGui.add(camera, "far").min(0.1).max(40).step(0.01).listen().onChange(function (v) {
        camera.far = Math.max(camera.near + 0.5, v);
    });

    const eye = cameraGui.addFolder("eye");
    eye.add(camera.eye, 0).name("x").min(-13).max(13).step(0.05).listen();;
    eye.add(camera.eye, 1).name("y").min(-13).max(13).step(0.05).listen();;
    eye.add(camera.eye, 2).name("z").min(-13).max(13).step(0.05).listen();;

    const at = cameraGui.addFolder("at");
    at.add(camera.at, 0).min(-13).max(13).step(0.05).listen();;
    at.add(camera.at, 1).min(-13).max(13).step(0.05).listen();;
    at.add(camera.at, 2).min(-13).max(13).step(0.05).listen();;

    const up = cameraGui.addFolder("up");
    up.add(camera.up, 0).name("x").min(-13).max(13).step(0.05).listen();;
    up.add(camera.up, 1).name("y").min(-13).max(13).step(0.05).listen();;
    up.add(camera.up, 2).name("z").min(-13).max(13).step(0.05).listen();;

    let action1 = {
        resetPosition: function () {
            camera.eye[0] = 0;
            camera.eye[1] = 5;
            camera.eye[2] = 10;

            camera.at[0] = 0;
            camera.at[1] = 0;
            camera.at[2] = 0;

            camera.up[0] = 0;
            camera.up[1] = 1;
            camera.up[2] = 0;
        }
    };
    cameraGui.add(action1, 'resetPosition').name("Reset Position");

    const lightsGui = gui.addFolder("lights");
    let action2 = {
        addLight: function () {
            if (numLight < MAX_LIGHTS) {
                createLight()
                LightN = lightsGui.addFolder("Light" + numLight);
                createLightInterface(numLight - 1, LightN);
            }
        }
    };
    lightsGui.add(action2, 'addLight').name("Add Light");

    let LightN;
    for (let i = 0; i < INITIAL_LIGHT_NUM; i++) {
        createLight()
        LightN = lightsGui.addFolder("Light" + numLight);
        createLightInterface(numLight - 1, LightN);
    }

    const materialGui = gui.addFolder("material");
    materialGui.addColor(material, "Ka");
    materialGui.addColor(material, "Kd");
    materialGui.addColor(material, "Ks");
    materialGui.add(material, "shininess");

    function createLightInterface(lightNumber, lightName) {

        lightName.add(lights[lightNumber], "turnOn").name("Turn On/Off");
        lightName.add(lights[lightNumber], 'lightType', lightTypes).name('Light Type').onChange(function (v) {
            if (v == 0)
                lights[lightNumber].position[3] = 0
            else
                lights[lightNumber].position[3] = 1
        });
        lightName.add(lights[lightNumber], "worldCoordinates").name("WC Coordinates");

        const positionGui = lightName.addFolder("position");
        positionGui.add(lights[lightNumber].position, 0).name("x");
        positionGui.add(lights[lightNumber].position, 1).name("y");
        positionGui.add(lights[lightNumber].position, 2).name("z");

        const intensitiesGui = lightName.addFolder("intensities");
        intensitiesGui.addColor(lights[lightNumber].intensities, "ambient");
        intensitiesGui.addColor(lights[lightNumber].intensities, "diffuse");
        intensitiesGui.addColor(lights[lightNumber].intensities, "specular");

        const axisGui = lightName.addFolder("axis");
        axisGui.add(lights[lightNumber].axis, 0).name("x");
        axisGui.add(lights[lightNumber].axis, 1).name("y");
        axisGui.add(lights[lightNumber].axis, 2).name("z");

        lightName.add(lights[lightNumber], "aperture").min(1).max(180).step(0.05);
        lightName.add(lights[lightNumber], "cutoff").min(1).max(180).step(0.05);
    }

    function createLight() {
        let light = {
            turnOn: true,
            worldCoordinates: false,
            lightType: lightTypes.Point,
            position: vec4(0, 2, 0, 1),
            intensities: {
                ambient: vec3(50, 50, 50),
                diffuse: vec3(60, 60, 60),
                specular: vec3(200, 200, 200)
            },
            axis: vec3(0, -1, 0),
            aperture: 10,
            cutoff: 10
        };
        numLight++;
        lights.push(light);
    }

    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    resizeCanvasToFullWindow();
    window.addEventListener('resize', resizeCanvasToFullWindow);

    window.addEventListener('wheel', function (event) {
        const factor = 1 - event.deltaY / 1000;
        camera.fovy = Math.max(1, Math.min(100, camera.fovy * factor));
    });

    function inCameraSpace(m) {
        const mInvView = inverse(mView);
        return mult(mInvView, mult(m, mView));
    }

    canvas.addEventListener('mousemove', function (event) {
        if (down) {
            const dx = event.offsetX - lastX;
            const dy = event.offsetY - lastY;

            if (dx != 0 || dy != 0) {
                const d = vec2(dx, dy);
                const axis = vec3(-dy, -dx, 0);

                const rotation = rotate(0.5 * length(d), axis);

                let eyeAt = subtract(camera.eye, camera.at);
                eyeAt = vec4(eyeAt[0], eyeAt[1], eyeAt[2], 0);
                let newUp = vec4(camera.up[0], camera.up[1], camera.up[2], 0);

                eyeAt = mult(inCameraSpace(rotation), eyeAt);
                newUp = mult(inCameraSpace(rotation), newUp);

                console.log(eyeAt, newUp);

                camera.eye[0] = camera.at[0] + eyeAt[0];
                camera.eye[1] = camera.at[1] + eyeAt[1];
                camera.eye[2] = camera.at[2] + eyeAt[2];

                camera.up[0] = newUp[0];
                camera.up[1] = newUp[1];
                camera.up[2] = newUp[2];

                lastX = event.offsetX;
                lastY = event.offsetY;
            }
        }
    });

    canvas.addEventListener('mousedown', function (event) {
        down = true;
        lastX = event.offsetX;
        lastY = event.offsetY;
    });

    canvas.addEventListener('mouseup', function (event) {
        down = false;
    });

    window.requestAnimationFrame(render);

    function resizeCanvasToFullWindow() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        camera.aspect = canvas.width / canvas.height;
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function uploadProjection() {
        uploadMatrix("u_projection", mProjection);
    }

    function uploadModelView() {
        uploadMatrix("u_model_view", modelView());
    }

    function uploadMatrix(name, m) {
        gl.uniformMatrix4fv(gl.getUniformLocation(correntProgram, name), false, flatten(m));
    }

    function constructScene(u_shininess, u_Ka, u_Kd, u_Ks) {
        function drawObj(shininess, Ka, Kd, Ks, obj) {
            uploadModelView();
            gl.uniform1f(u_shininess, shininess);
            gl.uniform3fv(u_Ka, Ka);
            gl.uniform3fv(u_Kd, Kd);
            gl.uniform3fv(u_Ks, Ks);
            obj.draw(gl, correntProgram, gl.TRIANGLES);
            gl.uniform3fv(u_Ka, [80, 80, 80]);
            gl.uniform3fv(u_Kd, [80, 80, 80]);
            gl.uniform3fv(u_Ks, [80, 80, 80]);
            obj.draw(gl, correntProgram, gl.LINES);
        }

        pushMatrix();
        multScale([BASE_WIDTH, BASE_HEIGHT, BASE_WIDTH]);
        multTranslation([0, BASE_OFFSET, 0]);
        drawObj(BASE_SHININESS, BASE_KA, BASE_KD, BASE_KS, CUBE);
        popMatrix();

        pushMatrix();
        multTranslation([-OBJECTS_TRANSLATION, 0, -OBJECTS_TRANSLATION]);
        multScale(CUBE_SCALE);
        multTranslation([0, OBJECTS_OFFSET, 0]);
        drawObj(CUBE_SHININESS, CUBE_KA, CUBE_KD, CUBE_KS, CUBE);
        popMatrix();

        pushMatrix();
        multTranslation([OBJECTS_TRANSLATION, 0, OBJECTS_TRANSLATION]);
        multScale(BUNNY_SCALE);
        multTranslation([0, OBJECTS_OFFSET, 0]);
        drawObj(material.shininess, material.Ka, material.Kd, material.Ks, BUNNY);
        popMatrix();

        pushMatrix();
        multTranslation([-OBJECTS_TRANSLATION, 0, OBJECTS_TRANSLATION]);
        multScale(SPHERE_SCALE);
        multTranslation([0, OBJECTS_OFFSET, 0]);
        drawObj(SPHERE_SHININESS, SPHERE_KA, SPHERE_KD, SPHERE_KS, SPHERE);
        popMatrix();

        multTranslation([OBJECTS_TRANSLATION, 0, -OBJECTS_TRANSLATION]);
        multScale(TORUS_SCALE);
        multTranslation([0, TORUS_OFFSET, 0]);
        drawObj(TORUS_SHININESS, TORUS_KA, TORUS_KD, TORUS_KS, TORUS);
    }

    function render(time) {
        window.requestAnimationFrame(render);

        if (options.phong_gouraud) {
            correntProgram = programGouraund;
        } else {
            correntProgram = programPhong;
        }

        if (options.backface) {
            gl.enable(gl.CULL_FACE);
            gl.cullFace(gl.BACK);
        } else {
            gl.disable(gl.CULL_FACE);
        }

        if (options.depth) {
            gl.enable(gl.DEPTH_TEST);
        } else {
            gl.disable(gl.DEPTH_TEST);
        }

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(correntProgram);

        mView = lookAt(camera.eye, camera.at, camera.up);
        loadMatrix(mView);

        mProjection = perspective(camera.fovy, camera.aspect, camera.near, camera.far);
        uploadProjection();

        const u_n_lights = gl.getUniformLocation(correntProgram, "u_n_lights");
        const u_shininess = gl.getUniformLocation(correntProgram, "u_material.shininess");
        const u_Ka = gl.getUniformLocation(correntProgram, "u_material.Ka");
        const u_Kd = gl.getUniformLocation(correntProgram, "u_material.Kd");
        const u_Ks = gl.getUniformLocation(correntProgram, "u_material.Ks");
        const u_normal = gl.getUniformLocation(correntProgram, "u_normals")
        gl.uniform1i(u_n_lights, numLight);
        gl.uniformMatrix4fv(u_normal, false, flatten(normalMatrix(modelView())));

        for (let i = 0; i < numLight; i++) {
            const u_isON = gl.getUniformLocation(correntProgram, `u_lights[${i}].isON`);
            const u_lightType = gl.getUniformLocation(correntProgram, `u_lights[${i}].lightType`);
            const u_position = gl.getUniformLocation(correntProgram, `u_lights[${i}].position`);
            const u_ambient = gl.getUniformLocation(correntProgram, `u_lights[${i}].ambient`);
            const u_diffuse = gl.getUniformLocation(correntProgram, `u_lights[${i}].diffuse`);
            const u_specular = gl.getUniformLocation(correntProgram, `u_lights[${i}].specular`);

            const u_axis = gl.getUniformLocation(correntProgram, `u_lights[${i}].axis`);
            const u_aperture = gl.getUniformLocation(correntProgram, `u_lights[${i}].aperture`);
            const u_cutoff = gl.getUniformLocation(correntProgram, `u_lights[${i}].cutoff`);

            gl.uniform1i(u_isON, lights[i].turnOn);
            gl.uniform1i(u_lightType, lights[i].lightType);
            if (lights[i].worldCoordinates) {
                gl.uniform4fv(u_position, mult(mView, lights[i].position));
            } else {
                gl.uniform4fv(u_position, lights[i].position);
            }
            gl.uniform3fv(u_ambient, lights[i].intensities.ambient);
            gl.uniform3fv(u_diffuse, lights[i].intensities.diffuse);
            gl.uniform3fv(u_specular, lights[i].intensities.specular);

            if (lights[i].worldCoordinates) {
                gl.uniform3fv(u_axis, vec3(mult(mView, vec4(lights[i].axis, 0.0))));
            } else {
                gl.uniform3fv(u_axis, lights[i].axis);
            }
            gl.uniform1f(u_aperture, lights[i].aperture);
            gl.uniform1f(u_cutoff, lights[i].cutoff);
        }

        constructScene(u_shininess, u_Ka, u_Kd, u_Ks);
    }
}

const urls = ['phongshader.vert', 'phongshader.frag', 'gouraudshader.vert', 'gouraudshader.frag'];
loadShadersFromURLS(urls).then(shaders => setup(shaders));