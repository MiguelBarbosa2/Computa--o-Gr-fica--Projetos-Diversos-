#version 300 es

/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

precision highp float;

in uint a_index;
out float a_t;

//Uniforms
uniform float u_zoom;
uniform vec2 u_move;
uniform int u_family; 
uniform float u_aspect;
uniform float u_a;
uniform float u_b;
uniform float u_c;
uniform float u_tUpperLimit;
uniform float u_tUnderLimit;
uniform int u_points;
uniform float u_sizeOfPoints;

//Curve of family 1
vec2 family1(float t) {
    float x = cos(u_a * t) + cos(u_b * t) / 2.0 + sin(u_c * t) / 3.0;
    float y = sin(u_a * t) + sin(u_b * t) / 2.0 + cos(u_c * t) / 3.0;
    return vec2(x, y);
}

//Curve of family 2
vec2 family2(float t) {
    float x = 2.0 * (cos(u_a * t) + pow(cos(u_b * t), 3.0));
    float y = 2.0 * (sin(u_a * t) + pow(sin(u_b * t), 3.0));
    return vec2(x, y);
}

//Curve of family 3
vec2 family3(float t) {
    float x = cos(u_a * t) * sin(sin(u_a * t));
    float y = sin(u_a * t) * cos(cos(u_b * t));
    return vec2(x, y);
}

//Curve of family 4
vec2 family4(float t) {
    float x = cos(u_a * t) * cos(u_b * t);
    float y = sin(cos(u_a * t));
    return vec2(x, y);
}

//Curve of family 5
vec2 family5(float t) {
    float x = sin(u_a * t) * (exp(cos(u_a * t)) - 2.0 * cos(u_b * t));
    float y = cos(u_a * t) * (exp(cos(u_a * t)) - 2.0 * cos(u_b * t));
    return vec2(x, y);
}

//Curve of family 6
vec2 family6(float t) {
    float x = (u_a - u_b) * cos(u_b * t) + cos(u_a * t - u_b * t);
    float y = (u_a - u_b) * sin(u_b * t) - sin(u_a * t - u_b * t);
    return vec2(x, y);
}

//Curve of family 7
vec2 family7(float t) {
    float x = (u_a - u_b) * cos(t) + u_b * cos((u_a/u_b - 1.0) * t);
    float y = (u_a - u_b) * sin(t) - u_b * sin((u_a/u_b - 1.0) * t);
    return vec2(x, y);
}

void main() {
    //Calculate the value of t
    float t = (u_tUpperLimit * float(a_index)) / float(u_points);
    t = max(t, u_tUnderLimit);

    vec2 pos;
    switch (u_family) {
        case 1:
            pos = family1(t);
            break;
        case 2:
            pos = family2(t);
            break;
        case 3:
            pos = family3(t);
            break;
        case 4:
            pos = family4(t);
            break;
        case 5:
            pos = family5(t);
            break;
        case 6:
            pos = family6(t);
            break;
        case 7:
            pos = family7(t);
            break;
    }

    //Define X and Y
    pos.x = pos.x / u_aspect * u_zoom + u_move.x;
    pos.y = pos.y * u_zoom + u_move.y;

    //Update X and Y on the curve
    gl_Position = vec4(pos, 0.0, 1.0);

    //Update size of points
    gl_PointSize = u_sizeOfPoints;

    a_t = t;
}
