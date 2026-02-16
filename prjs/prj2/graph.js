/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

export { scene };
import { vec3 } from "../../libs/MV.js";

import * as CUBE from '../../libs/objects/cube.js';
import * as CYLINDER from '../../libs/objects/cylinder.js';
import * as SPHERE from '../../libs/objects/sphere.js';

const FLOOR_HEIGTH = 0.02;

const WHEEL_WIDTH = 0.3;
const WHEEL_HEIGHT = 0.1;
const WHEEL_Z_TRANSLATION = 0.55;
const WHEEL_X_TRANSLATION = 0.75;
const WHEEL_SEPARATION = - 0.3;
const ROTATE_X_WHEEL_CYLINDER = 90;

const BASE_1_LENGTH = 2.0;
const BASE_1_HEIGHT = 0.2;
const BASE_1_WIDTH = 1.0;
const BASE_1_OFFSET = 0.1 + BASE_1_HEIGHT / 2;

const BASE_2_LENGTH = 2.2;
const BASE_2_HEIGHT = 0.1;
const BASE_2_WIDTH = 1.2;
const BASE_2_OFFSET = (BASE_1_HEIGHT / 2) + (BASE_2_HEIGHT / 2);

const BASE_3_LENGTH = 1.3;
const BASE_3_HEIGHT = 0.3;
const BASE_3_WIDTH = 0.7;
const BASE_3_X_OFFSET = 0.1;
const BASE_3_Y_OFFSET = (BASE_2_HEIGHT / 2) + (BASE_3_HEIGHT / 2);

const DOME_CYLINDER_HEIGHT = 0.3;
const DOME_CYLINDER_WIDTH = 0.25;

const DOME_SPHERE_HEIGHT = 0.25;
const DOME_SPHERE_WIDTH = 0.6;

const DOME_OFFSET = (BASE_3_HEIGHT / 2);

const CANNON_CYLINDER_HEIGHT = 0.1;
const CANNON_CYLINDER_WIDTH = 0.15;
const ROTATE_X_CANNON_CYLINDER = 90;

const CANNON_HEIGHT = 1;
const CANNON_WIDTH = 0.05;
const ROTATE_Z_CANNON = 90;

const CANNON_OFFSET = (BASE_3_LENGTH / 2);

const GRAY = vec3(0.3, 0.3, 0.3);
const DARK_GREEN = vec3(0.15, 0.35, 0);

let scene = {
  name: "scene",
  type: "internalNode",
  parent: "",
  transform: {
    translation: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1]
  },
  childs: [
    {
      name: "floor",
      type: "internalNode",
      parent: "scene",
      transform: {
        translation: [0, - FLOOR_HEIGTH / 2, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1]
      },
      childs: []
    },
    {
      name: "moveTank",
      type: "internalNode",
      parent: "scene",
      transform: {
        translation: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1]
      },
      childs: [
        {
          name: "wheel1",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION, WHEEL_WIDTH / 2, WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel2",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION, WHEEL_WIDTH / 2, WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel3",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 2, WHEEL_WIDTH / 2, WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel4",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 3, WHEEL_WIDTH / 2, WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel5",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 4, WHEEL_WIDTH / 2, WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel6",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 5, WHEEL_WIDTH / 2, WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel7",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION, WHEEL_WIDTH / 2, - WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel8",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION, WHEEL_WIDTH / 2, - WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel9",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 2, WHEEL_WIDTH / 2, - WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel10",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 3, WHEEL_WIDTH / 2, - WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel11",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 4, WHEEL_WIDTH / 2, - WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "wheel12",
          type: "leafNode",
          parent: "moveTank",
          geometric: CYLINDER,
          color: GRAY,
          transform: {
            translation: [WHEEL_X_TRANSLATION + WHEEL_SEPARATION * 5, WHEEL_WIDTH / 2, - WHEEL_Z_TRANSLATION],
            rotation: [ROTATE_X_WHEEL_CYLINDER, 0, 0],
            scale: [WHEEL_WIDTH, WHEEL_HEIGHT, WHEEL_WIDTH]
          }
        },
        {
          name: "bases1Offset",
          type: "internalNode",
          parent: "moveTank",
          transform: {
            translation: [0, BASE_1_OFFSET, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1]
          },
          childs: [
            {
              name: "base1",
              type: "leafNode",
              parent: "bases1Offset",
              geometric: CUBE,
              color: DARK_GREEN,
              transform: {
                translation: [0, 0, 0],
                rotation: [0, 0, 0],
                scale: [BASE_1_LENGTH, BASE_1_HEIGHT, BASE_1_WIDTH]
              }
            },
            {
              name: "bases2Offset",
              type: "internalNode",
              parent: "bases1Offset",
              transform: {
                translation: [0, BASE_2_OFFSET, 0],
                rotation: [0, 0, 0],
                scale: [1, 1, 1]
              },
              childs: [
                {
                  name: "base2",
                  type: "leafNode",
                  parent: "bases2Offset",
                  geometric: CUBE,
                  color: DARK_GREEN,
                  transform: {
                    translation: [0, 0, 0],
                    rotation: [0, 0, 0],
                    scale: [BASE_2_LENGTH, BASE_2_HEIGHT, BASE_2_WIDTH]
                  }
                },
                {
                  name: "base3Offset",
                  type: "internalNode",
                  parent: "bases2Offset",
                  transform: {
                    translation: [BASE_3_X_OFFSET, BASE_3_Y_OFFSET, 0],
                    rotation: [0, 0, 0],
                    scale: [1, 1, 1]
                  },
                  childs: [
                    {
                      name: "base3",
                      type: "leafNode",
                      parent: "base3Offset",
                      geometric: CUBE,
                      color: DARK_GREEN,
                      transform: {
                        translation: [0, 0, 0],
                        rotation: [0, 0, 0],
                        scale: [BASE_3_LENGTH, BASE_3_HEIGHT, BASE_3_WIDTH]
                      }
                    },
                    {
                      name: "domeOffset",
                      type: "internalNode",
                      parent: "base3Offset",
                      transform: {
                        translation: [0, DOME_OFFSET, 0],
                        rotation: [0, 0, 0],
                        scale: [1, 1, 1]
                      },
                      childs: [
                        {
                          name: "domeCylinder",
                          type: "leafNode",
                          parent: "domeOffset",
                          geometric: CYLINDER,
                          color: DARK_GREEN,
                          transform: {
                            translation: [0, 0, 0],
                            rotation: [0, 0, 0],
                            scale: [DOME_CYLINDER_WIDTH, DOME_CYLINDER_HEIGHT, DOME_CYLINDER_WIDTH]
                          }
                        },
                        {
                          name: "domeSphere",
                          type: "leafNode",
                          parent: "domeOffset",
                          geometric: SPHERE,
                          color: DARK_GREEN,
                          transform: {
                            translation: [0, 0, 0],
                            rotation: [0, 0, 0],
                            scale: [DOME_SPHERE_WIDTH, DOME_SPHERE_HEIGHT, DOME_SPHERE_WIDTH]
                          }
                        }
                      ]
                    },
                    {
                      name: "cannonOffset",
                      type: "internalNode",
                      parent: "base3Offset",
                      transform: {
                        translation: [CANNON_OFFSET, 0, 0],
                        rotation: [0, 0, 0],
                        scale: [1, 1, 1]
                      },
                      childs: [
                        {
                          name: "cannonCylinder",
                          type: "leafNode",
                          parent: "cannonOffset",
                          geometric: CYLINDER,
                          color: DARK_GREEN,
                          transform: {
                            translation: [0, 0, 0],
                            rotation: [ROTATE_X_CANNON_CYLINDER, 0, 0],
                            scale: [CANNON_CYLINDER_WIDTH, CANNON_CYLINDER_HEIGHT, CANNON_CYLINDER_WIDTH]
                          }
                        },
                        {
                          name: "cannon",
                          type: "leafNode",
                          parent: "cannonOffset",
                          geometric: CYLINDER,
                          color: GRAY,
                          transform: {
                            translation: [CANNON_HEIGHT / 2, 0, 0],
                            rotation: [0, 0, ROTATE_Z_CANNON],
                            scale: [CANNON_WIDTH, CANNON_HEIGHT, CANNON_WIDTH]
                          }
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}

