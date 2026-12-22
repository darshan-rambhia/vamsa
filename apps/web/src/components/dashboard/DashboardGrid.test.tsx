import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DashboardGrid } from "./DashboardGrid";
import { registerWidget, unregisterWidget } from "./widget-registry";
import type { WidgetConfig, WidgetProps } from "./widgets/types";

const TYPE = "test_widget";

const widgets: Array<WidgetConfig> = [
  {
    id: "a",
    type: TYPE,
    title: "A",
    size: { w: 2, h: 2 },
    position: { x: 0, y: 0 },
  },
  {
    id: "b",
    type: TYPE,
    title: "B",
    size: { w: 2, h: 2 },
    position: { x: 2, y: 0 },
  },
];

function setup(isEditable: boolean) {
  const onLayoutChange = vi.fn();
  const { container } = render(
    <DashboardGrid
      widgets={widgets}
      onLayoutChange={onLayoutChange}
      onWidgetRemove={vi.fn()}
      onWidgetSettingsChange={vi.fn()}
      isEditable={isEditable}
    />
  );
  return { container, onLayoutChange };
}

function drag(el: Element, dx: number, dy: number) {
  fireEvent.mouseDown(el, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.mouseMove(document, { clientX: 10 + dx / 2, clientY: 10 + dy / 2 });
  fireEvent.mouseMove(document, { clientX: 10 + dx, clientY: 10 + dy });
  fireEvent.mouseUp(document, { clientX: 10 + dx, clientY: 10 + dy });
}

describe("DashboardGrid", () => {
  beforeEach(() => {
    // happy-dom has no layout: without a width the grid drops to one column,
    // and without an offsetParent it ignores drags.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1280);
    Object.defineProperty(HTMLElement.prototype, "offsetParent", {
      configurable: true,
      get: () => document.body,
    });
    registerWidget({
      type: TYPE,
      name: "Test",
      description: "",
      icon: "Activity",
      component: ({ config, className }: WidgetProps) => (
        <div className={className}>{config.title}</div>
      ),
      defaultSize: { w: 2, h: 2 },
      minSize: { w: 1, h: 1 },
      maxSize: { w: 4, h: 4 },
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    Reflect.deleteProperty(HTMLElement.prototype, "offsetParent");
    unregisterWidget(TYPE);
  });

  it("renders widgets without reporting a layout change", () => {
    const { container, onLayoutChange } = setup(true);
    expect(container.querySelectorAll(".react-grid-item")).toHaveLength(2);
    expect(onLayoutChange).not.toHaveBeenCalled();
  });

  it("reports the new position after a drag in edit mode", () => {
    const { onLayoutChange } = setup(true);
    drag(screen.getByText("A"), 660, 0);
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    expect(onLayoutChange.mock.calls[0][0]).toEqual([
      expect.objectContaining({ i: "a", x: 2, y: 0 }),
      expect.objectContaining({ i: "b", x: 2, y: 2 }),
    ]);
  });

  it("cannot be dragged outside edit mode", () => {
    const { onLayoutChange } = setup(false);
    drag(screen.getByText("A"), 660, 0);
    expect(onLayoutChange).not.toHaveBeenCalled();
  });
});
