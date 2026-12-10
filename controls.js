// Keyboard & Mouse Input Controller for Geode Interferometer
window.GeodeControls = {
  bind(canvas, handlers) {
    function getCanvasCoords(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * window.GEODE_CONSTANTS.CANVAS_WIDTH,
        y: ((e.clientY - rect.top) / rect.height) * window.GEODE_CONSTANTS.CANVAS_HEIGHT
      };
    }

    canvas.addEventListener('click', (e) => {
      const { x, y } = getCanvasCoords(e);
      handlers.onCanvasClick(x, y);
    });

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      handlers.onRotate();
    });

    window.addEventListener('keydown', (e) => {
      handlers.onKeyDown(e);
    });
  }
};
