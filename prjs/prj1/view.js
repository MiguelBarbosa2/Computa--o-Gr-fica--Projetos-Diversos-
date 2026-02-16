/* @author
Miguel Castanho Barbosa | nº 68206
André Marques Tavares   | nº 67161
*/

class View {
  constructor(gl, program, canvas) {
    //Constant
    this.ZOOM_FACTOR = 1.1;

    this.gl = gl;
    this.program = program;
    this.canvas = canvas;

    //Uniforms
    this.u_move = this.gl.getUniformLocation(this.program, "u_move");
    this.gl.uniform2f(this.u_move, 0.0, 0.0);

    this.u_zoom = this.gl.getUniformLocation(this.program, "u_zoom");
    this.gl.uniform1f(this.u_zoom, 1.0);

    this.u_aspect = this.gl.getUniformLocation(this.program, "u_aspect");
    this.gl.uniform1f(this.u_aspect, 1.0);

    //Initial state
    this.zoom = 1.0;
    this.isDragging = false;
    this.lastPosition = { x: 0, y: 0 };
    this.offset = { x: 0, y: 0 };
  }

  //Resizes the canvas to fill the window and updates the ratio
  resize(target) {
    // Aquire the new window dimensions
    const width = target.innerWidth;
    const height = target.innerHeight;

    // Set canvas size to occupy the entire window
    this.canvas.width = width;
    this.canvas.height = height;

    // Set the WebGL viewport to fill the canvas completely
    this.gl.viewport(0, 0, width, height);

    const aspect = width / height;
    this.gl.useProgram(this.program);
    this.gl.uniform1f(this.u_aspect, aspect);
    this.gl.useProgram(null);
  }

  //Start the dragging process when the mouse is clicked
  mousedown(event) {
    this.isDragging = true;
    this.lastPosition.x = event.offsetX;
    this.lastPosition.y = event.offsetY;
  }

  //Ends dragging process when the mouse is released
  mouseup() {
    this.isDragging = false;
  }

  //Updates the location according to the drag made by the mouse
  mousemove(event) {
    if (this.isDragging) {
      const dragX = (event.offsetX - this.lastPosition.x) / this.canvas.width * 2.0;
      const dragY = -(event.offsetY - this.lastPosition.y) / this.canvas.height * 2.0;

      this.offset.x += dragX;
      this.offset.y += dragY;

      this.lastPosition.x = event.offsetX;
      this.lastPosition.y = event.offsetY;
    }
    this.gl.useProgram(this.program);
    this.gl.uniform2f(this.u_move, this.offset.x, this.offset.y);
    this.gl.useProgram(null);
  }

  //Controls the zoom in or out on the curve
  wheel(event) {
    if (event.deltaY < 0)
      this.zoom = this.zoom * this.ZOOM_FACTOR;
    else
      this.zoom = this.zoom / this.ZOOM_FACTOR;
    this.gl.useProgram(this.program);
    this.gl.uniform1f(this.u_zoom, this.zoom);
    this.gl.useProgram(null);
  }
}