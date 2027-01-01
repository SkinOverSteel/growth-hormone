/** Drawing, camera and input code shared by the structure viewer and the comparison. */

export interface Camera {
  yaw: number;
  pitch: number;
  zoom: number;
}

export const homeCamera: Readonly<Camera> = { yaw: 0, pitch: 0, zoom: 1 };

const MIN_ZOOM = 0.6;
const TURN = 0.2;
const DRAG_TURN = 0.012;

/** Applies a named action in place. Returns false for an unknown action. */
export function moveCamera(camera: Camera, action: string, maxZoom: number): boolean {
  switch (action) {
    case "Left": camera.yaw -= TURN; break;
    case "Right": camera.yaw += TURN; break;
    case "Up": camera.pitch += TURN; break;
    case "Down": camera.pitch -= TURN; break;
    case "Zoom in": camera.zoom = Math.min(maxZoom, camera.zoom * 1.2); break;
    case "Zoom out": camera.zoom = Math.max(MIN_ZOOM, camera.zoom / 1.2); break;
    case "Reset": Object.assign(camera, homeCamera); break;
    default: return false;
  }
  return true;
}

/** Clears a 1000-pixel canvas and sets it up for 500-unit drawing. */
export function beginFrame(ctx: CanvasRenderingContext2D) {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 500, 500);
  ctx.lineCap = "round";
}

interface Spot { x: number; y: number }

/** Draws one outlined trace segment. Opacity is `base + depth * range`, so nearer segments are more solid. */
export function drawSegment(
  ctx: CanvasRenderingContext2D,
  { a, b, depth }: { a: Spot; b: Spot; depth: number },
  color: string,
  width: number,
  [base, range]: readonly [number, number],
) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineWidth = width + 2;
  ctx.strokeStyle = "#10242c";
  ctx.stroke();
  ctx.lineWidth = width;
  ctx.globalAlpha = base + depth * range;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

const keyActions = new Map(Object.entries({
  ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Up", ArrowDown: "Down",
  "+": "Zoom in", "=": "Zoom in", "-": "Zoom out", Home: "Reset",
}));

interface ControlOptions {
  /** Looked up on each drag, because a viewer may replace its camera. */
  camera: () => Camera;
  onAction: (action: string) => void;
  onDrag: () => void;
  /** Pixels a pointer must travel before it counts as a drag. */
  dragThreshold?: number;
  /** Called on release when the pointer never became a drag. */
  onTap?: (event: PointerEvent) => void;
}

export function bindControls(canvas: HTMLCanvasElement,
  { camera, onAction, onDrag, dragThreshold = 0, onTap }: ControlOptions) {
  let drag: { id: number; x: number; y: number } | undefined;
  let moved = false;
  canvas.onkeydown = (event) => {
    const action = keyActions.get(event.key);
    if (!action || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    onAction(action);
  };
  canvas.onpointerdown = (event) => {
    if (drag || event.button !== 0) return;
    moved = false;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };
  canvas.onpointermove = (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < dragThreshold) return;
    moved = true;
    const view = camera();
    view.yaw += dx * DRAG_TURN;
    view.pitch += dy * DRAG_TURN;
    drag.x = event.clientX;
    drag.y = event.clientY;
    onDrag();
  };
  canvas.onpointerup = (event) => {
    if (drag?.id === event.pointerId && !moved) onTap?.(event);
  };
  canvas.onlostpointercapture = () => { drag = undefined; };
}
