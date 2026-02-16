#version 300 es

/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

precision mediump float;

out vec4 frag_color;

in float a_t;

//Value of pi
const float PI = 3.1415;

//Conver from hsl to rgb
vec3 hslTorgb(vec3 hsl) {
    float h = hsl.x;
    float s = hsl.y;
    float l = hsl.z;

    float c = (1.0 - abs(2.0 * l - 1.0)) * s;
    float hp = h/(PI/3.0);
    float x = c * (1.0 - abs(mod(hp, 2.0) - 1.0));

    vec3 rgb;
    if (0.0 <= hp && hp < 1.0) rgb = vec3(c, x, 0.0);
    else if (1.0 <= hp && hp < 2.0) rgb = vec3(x, c, 0.0);
    else if (2.0 <= hp && hp < 3.0) rgb = vec3(0.0, c, x);
    else if (3.0 <= hp && hp < 4.0) rgb = vec3(0.0, x, c);
    else if (4.0 <= hp && hp < 5.0) rgb = vec3(x, 0.0, c);
    else if (5.0 <= hp && hp < 6.0) rgb = vec3(c, 0.0, x);

    float m = l - c/2.0;
    return vec3(rgb.x + m, rgb.y + m, rgb.z + m);
}

void main() {
    float t = a_t;

    float h = mod(t, 2.0 * PI); 
    float s = 1.0;  
    float l = 0.5;  

    vec3 color = hslTorgb(vec3(h, s, l));

    frag_color = vec4(color, 1.0);
}