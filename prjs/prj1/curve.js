/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

class Curve {
  constructor(gl, program, canvas) {
    //Constants
    this.MAX_NUM_POINTS = 60000;
    this.SIZE_INCREMENT = 0.5;
    this.POINT_INCREMENT = 500;
    this.T_INCREMENT = 0.1
    this.curveSets = {
      1: { a: 1.0, b: 1.0, c: 0.0, t: 2 * Math.PI },
      2: { a: 1.0, b: 17.0, t: 2 * Math.PI },
      3: { a: 1.0, b: 8.6, t: 10 * Math.PI },
      4: { a: 7.6, b: 5.1, t: 10.0 },
      5: { a: 1.0, b: 4.0, t: 10.0 },
      6: { a: 4.0, b: 1.0, t: 2 * Math.PI },
      7: { a: 9.4, b: 3.76, t: 12.60 }
    };

    this.gl = gl;
    this.program = program;
    this.canvas = canvas;

    //Uniforms
    this.u_points = this.gl.getUniformLocation(this.program, "u_points");
    this.gl.uniform1i(this.u_points, this.MAX_NUM_POINTS);

    this.u_sizeOfPoints = this.gl.getUniformLocation(this.program, "u_sizeOfPoints");
    this.gl.uniform1f(this.u_sizeOfPoints, 5.0);

    this.u_tUpperLimit = this.gl.getUniformLocation(this.program, "u_tUpperLimit");
    this.u_tUnderLimit = this.gl.getUniformLocation(this.program, "u_tUnderLimit");
    this.u_family = this.gl.getUniformLocation(this.program, "u_family");
    this.u_a = this.gl.getUniformLocation(this.program, "u_a");
    this.u_b = this.gl.getUniformLocation(this.program, "u_b");
    this.u_c = this.gl.getUniformLocation(this.program, "u_c");

    //Initial state
    this.currentNumPoints = this.MAX_NUM_POINTS;
    this.currentPointSize = 5.0;
    this.drawingMode = this.gl.LINE_STRIP;

    this.family = 0;
    this.selectedParam = 0;
    this.params = { a: 0, b: 0, c: 0 };
    this.tUpper = 0;
    this.tUnder = 0;
  }

  //Check if curve at the moment is different from the one we want to change to.
  //If it is, the curve will change family, otherwise it will remain the same.
  digit(eventCode) {
    if (this.family != eventCode.replace(/\D/g, '')) {
      this.setCurve(eventCode.replace(/\D/g, ''));
    }
  }

  //Increase the size of the points
  keyW() {
    this.gl.uniform1f(this.u_sizeOfPoints, this.currentPointSize += this.SIZE_INCREMENT);
  }

  //Decreases the size of the points
  keyS() {
    if (this.currentPointSize > 1.0)
      this.gl.uniform1f(this.u_sizeOfPoints, this.currentPointSize -= this.SIZE_INCREMENT);
  }

  //It will change the current parameter selected to the one before the one at the moment
  arrowLeft() {
    if (this.family == 1)
      this.selectedParam = (this.selectedParam + 2) % 3;
    else
      this.selectedParam = (this.selectedParam + 1) % 2;
  }

  //It will change the current parameter selected to the one after the one at the moment
  arrowRight() {
    if (this.family == 1)
      this.selectedParam = (this.selectedParam + 1) % 3;
    else
      this.selectedParam = (this.selectedParam + 1) % 2;
  }

  //It will increase or decrease the value of the selected parameter, arrowUp to increase and arrowDown to decrease
  arrowUpAndDown(incrementfactor) {
    this.alterParam(incrementfactor);
  }

  //It will increase the upper limit of t value
  numpad9() {
    this.gl.uniform1f(this.u_tUpperLimit, this.tUpper += this.T_INCREMENT);
  }

  //It will decrease the upper limit of the t value
  numpad3() {
    this.gl.uniform1f(this.u_tUpperLimit, this.tUpper -= this.T_INCREMENT);
    if (this.tUpper < this.tUnder) {
      this.tUpper = this.tUnder;
    }
  }

  //It will change the current mode between points and lines
  keyP() {
    if (this.drawingMode == this.gl.LINE_STRIP) {
      this.drawingMode = this.gl.POINTS;
    } else {
      this.drawingMode = this.gl.LINE_STRIP;
    }
  }

  //It will increase the number of points
  numpadAdd() {
    if (this.currentNumPoints < this.MAX_NUM_POINTS)
      this.gl.uniform1i(this.u_points, this.currentNumPoints += this.POINT_INCREMENT);
  }

  //It will decrease the number of points
  numpadSubtract() {
    if (this.currentNumPoints > this.POINT_INCREMENT)
      this.gl.uniform1i(this.u_points, this.currentNumPoints -= this.POINT_INCREMENT);
  }

  //It will change the curve being used to one of the familys with the initial parameters
  //and reset the valius
  setCurve(curveNum) {
    this.selectedParam = 0;
    this.family = curveNum;
    const c = this.curveSets[this.family];

    this.params.a = c.a;
    this.params.b = c.b;
    this.tUpper = c.t;
    if (this.family == 1) {
      this.params.c = c.c;
    }
    this.gl.uniform1i(this.u_family, this.family);
    this.gl.uniform1f(this.u_a, this.params.a);
    this.gl.uniform1f(this.u_b, this.params.b);
    this.gl.uniform1f(this.u_c, this.params.c);
    this.gl.uniform1f(this.u_tUpperLimit, this.tUpper);
    this.gl.uniform1f(this.u_tUnderLimit, this.tUnder);
  }

  //It will change the value of the selected parameter
  alterParam(incrementfactor) {
    switch (this.selectedParam) {
      case 0:
        this.params.a += incrementfactor;
        this.gl.uniform1f(this.u_a, this.params.a);
        break;
      case 1:
        this.params.b += incrementfactor;
        this.gl.uniform1f(this.u_b, this.params.b);
        break;
      case 2:
        this.params.c += incrementfactor;
        this.gl.uniform1f(this.u_c, this.params.c);
        break;
    }
  }
}