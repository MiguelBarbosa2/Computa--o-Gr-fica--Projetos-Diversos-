#version 300 es

const int MAX_LIGHTS = 8;

struct LightInfo {
    bool isON;
    int lightType;
    vec4 position; 
    vec3 ambient;
    vec3 diffuse;
    vec3 specular; 
    vec3 axis;
    float aperture;
    float cutoff;
};

struct MaterialInfo {
    vec3 Ka;
    vec3 Kd;
    vec3 Ks;
    float shininess;
};

uniform int u_n_lights; 
uniform LightInfo u_lights[MAX_LIGHTS]; 
uniform MaterialInfo u_material;   

in vec4 a_position;
in vec4 a_normal;

uniform mat4 u_model_view;
uniform mat4 u_normals; 
uniform mat4 u_projection; 

out vec4 v_color;

float attenuationFactor(float dist) {
    float linear = 0.01;
    float quadratic = 0.001;

    return 1.0 / (1.0 + linear * dist + quadratic * dist * dist);
}

void main() {
    vec3 posC = (u_model_view * a_position).xyz;
    gl_Position = u_projection * u_model_view * a_position;

    v_color = vec4(0.0);
    for (int i = 0; i < u_n_lights; i++) {
        if(u_lights[i].isON) {
            vec3 ambientColor = (u_lights[i].ambient / 255.0) * (u_material.Ka / 255.0);
            vec3 diffuseColor = (u_lights[i].diffuse / 255.0) * (u_material.Kd / 255.0);
            vec3 specularColor = (u_lights[i].specular / 255.0) * (u_material.Ks / 255.0);

            vec3 L;
            float att = 1.0;
            if(u_lights[i].position.w == 0.0) {
                L = normalize(u_lights[i].position.xyz);
            } else {
                vec3 lightVec = u_lights[i].position.xyz - posC;
                L = normalize(lightVec); 

                if(u_lights[i].lightType == 2) {

                    vec3 S = normalize(u_lights[i].axis);
                    float cosAlpha = dot(-L, S);
                    float cosAperture = cos(radians(u_lights[i].aperture));

                    if (cosAlpha < cosAperture) {
                        continue;
                    }
                    att *= pow(cosAlpha, u_lights[i].cutoff);
                } else {

                    float dist = length(lightVec);
                    att = min(1.0, attenuationFactor(dist));
                } 
            }

            vec3 V = normalize(-posC); 
            vec3 N = normalize((u_normals * a_normal).xyz);
            vec3 R = reflect(-L, N);

            float diffuseFactor = max(dot(N, L), 0.0);
            vec3 diffuse = diffuseFactor * diffuseColor;

            float specularFactor = pow(max(dot(R, V), 0.0), u_material.shininess);
            vec3 specular = specularFactor * specularColor;

            if(dot(L, N) < 0.0) 
                specular = vec3(0.0, 0.0, 0.0);

            v_color += vec4(ambientColor + att * (diffuse + specular), 1.0);
        }
    }       
} 
