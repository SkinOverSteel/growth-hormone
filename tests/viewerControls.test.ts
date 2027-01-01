import { expect, it, vi } from "vitest";
import { bindControls, homeCamera, moveCamera } from "../src/lib/viewerControls";

// The handlers are plain properties, so a stub canvas is enough to drive them.
function setup(options: { dragThreshold?: number } = {}) {
  const canvas = { setPointerCapture: vi.fn() } as unknown as HTMLCanvasElement;
  const camera = { ...homeCamera };
  const onAction = vi.fn(), onDrag = vi.fn(), onTap = vi.fn();
  bindControls(canvas, { camera: () => camera, onAction, onDrag, onTap, ...options });
  const pointer = (type: "down" | "move" | "up", x: number, y = 0, pointerId = 1, button = 0) =>
    (canvas as any)[`onpointer${type}`]({ pointerId, button, clientX: x, clientY: y });
  return { canvas, camera, onAction, onDrag, onTap, pointer };
}

it("turns, limits zoom per viewer and resets", () => {
  const camera = { ...homeCamera };
  moveCamera(camera, "Right", 3);
  moveCamera(camera, "Up", 3);
  expect(camera).toEqual({ yaw: .2, pitch: .2, zoom: 1 });
  for (const max of [3, 4]) {
    for (let i = 0; i < 20; i++) moveCamera(camera, "Zoom in", max);
    expect(camera.zoom).toBe(max);
  }
  for (let i = 0; i < 20; i++) moveCamera(camera, "Zoom out", 4);
  expect(camera.zoom).toBe(.6);
  expect(moveCamera(camera, "Reset", 4)).toBe(true);
  expect(camera).toEqual({ yaw: 0, pitch: 0, zoom: 1 });
  expect(moveCamera(camera, "Spin", 4)).toBe(false);
});

it("tells a click from a drag only past the threshold", () => {
  const view = setup({ dragThreshold: 4 });
  view.pointer("down", 0);
  view.pointer("move", 3);
  view.pointer("up", 3);
  expect(view.onTap).toHaveBeenCalledOnce();
  expect(view.camera.yaw).toBe(0);
  view.canvas.onlostpointercapture!({} as PointerEvent);
  view.pointer("down", 0);
  view.pointer("move", 10);
  view.pointer("up", 10);
  expect(view.onTap).toHaveBeenCalledOnce();
  expect(view.camera.yaw).toBeCloseTo(.12);
});

it("drags at once without a threshold and ignores other pointers and buttons", () => {
  const view = setup();
  view.pointer("down", 0, 0, 1, 2);
  view.pointer("move", 5);
  expect(view.onDrag).not.toHaveBeenCalled();
  view.pointer("down", 0);
  view.pointer("move", 50, 0, 2);
  expect(view.onDrag).not.toHaveBeenCalled();
  view.pointer("move", 1);
  expect(view.camera.yaw).toBeCloseTo(.012);
});

it("maps keys to actions and leaves browser shortcuts alone", () => {
  const { canvas, onAction } = setup();
  const press = (key: string, extra = {}) => {
    const preventDefault = vi.fn();
    canvas.onkeydown!({ key, preventDefault, ...extra } as unknown as KeyboardEvent);
    return preventDefault;
  };
  expect(press("ArrowLeft")).toHaveBeenCalled();
  press("=");
  press("Home");
  expect(press("-", { ctrlKey: true })).not.toHaveBeenCalled();
  expect(press("Tab")).not.toHaveBeenCalled();
  expect(onAction.mock.calls.flat()).toEqual(["Left", "Zoom in", "Reset"]);
});
