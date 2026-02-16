#version 300 es

in vec4 a_position;
in vec4 a_normal;

uniform mat4 u_model_view;
uniform mat4 u_normals; 
uniform mat4 u_projection; 

out vec3 v_normal; 
out vec3 v_posC;

void main() {
    vec3 posC = (u_model_view * a_position).xyz;
    gl_Position = u_projection * u_model_view * a_position;
    v_normal = (u_normals * a_normal).xyz;
    v_posC = posC; 
} 
