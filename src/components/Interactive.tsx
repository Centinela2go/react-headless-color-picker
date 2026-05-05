import { memo, useEffect, useMemo, useRef } from "react";
import { useEventCallback } from "../hooks/useEventCallback";
import { clamp } from "../utils/clamp";

import type {
    KeyboardEvent,
    MouseEvent as ReactMouseEvent,
    TouchEvent as ReactTouchEvent,
    HTMLAttributes,
    CSSProperties,
} from "react";

type PointerEvent =
    | MouseEvent
    | TouchEvent
    | ReactMouseEvent<HTMLDivElement>
    | ReactTouchEvent<HTMLDivElement>;

type Position = {
    left: number;
    top: number;
};

type InteractiveProps = HTMLAttributes<HTMLDivElement> & {
    onMove: (pos: Position) => void;
    onKey: (delta: Position) => void;
    children?: React.ReactNode;
};

const isTouch = (e: PointerEvent): e is TouchEvent | ReactTouchEvent<HTMLDivElement> =>
    "touches" in e;

const getParentWindow = (node: HTMLElement | null): Window =>
    node?.ownerDocument?.defaultView ?? window;

const getRelativePosition = (
    node: HTMLElement,
    event: PointerEvent,
    touchId: number | null
): Position => {
    const rect = node.getBoundingClientRect();

    const pointer = isTouch(event)
        ? Array.from(event.touches).find((t) => t.identifier === touchId) ??
        event.touches[0]
        : event;

    return {
        left: clamp(
            (pointer.pageX - (rect.left + getParentWindow(node).pageXOffset)) /
            rect.width
        ),
        top: clamp(
            (pointer.pageY - (rect.top + getParentWindow(node).pageYOffset)) /
            rect.height
        ),
    };
};

export const Interactive = memo(function Interactive({
    onMove,
    onKey,
    children,
    style,
    ...rest
}: InteractiveProps) {
    const container = useRef<HTMLDivElement | null>(null);

    const onMoveCallback = useEventCallback(onMove);
    const onKeyCallback = useEventCallback(onKey);

    const touchId = useRef<number | null>(null);
    const hasTouch = useRef(false);

    const [handleMoveStart, handleKeyDown, toggleDocumentEvents] = useMemo(() => {
        const handleMoveStart = ({
            nativeEvent,
        }: ReactMouseEvent<HTMLDivElement> | ReactTouchEvent<HTMLDivElement>) => {
            const el = container.current;
            if (!el) return;

            if (!isTouch(nativeEvent)) nativeEvent.preventDefault();

            if (hasTouch.current && !isTouch(nativeEvent)) return;

            if (isTouch(nativeEvent)) {
                hasTouch.current = true;
                touchId.current =
                    nativeEvent.changedTouches?.[0]?.identifier ?? null;
            }

            el.focus();

            onMoveCallback(
                getRelativePosition(el, nativeEvent, touchId.current)
            );

            toggleDocumentEvents(true);
        };

        const handleMove = (event: MouseEvent | TouchEvent) => {
            if (!isTouch(event)) event.preventDefault();

            const isDown = isTouch(event)
                ? event.touches.length > 0
                : event.buttons > 0;

            if (isDown && container.current) {
                onMoveCallback(
                    getRelativePosition(
                        container.current,
                        event,
                        touchId.current
                    )
                );
            } else {
                toggleDocumentEvents(false);
            }
        };

        const handleMoveEnd = () => {
            hasTouch.current = false;
            touchId.current = null;
            toggleDocumentEvents(false);
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
            const k = event.key;

            if (
                !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k)
            ) {
                return;
            }

            event.preventDefault();

            onKeyCallback({
                left:
                    k === "ArrowRight"
                        ? 0.05
                        : k === "ArrowLeft"
                            ? -0.05
                            : 0,
                top:
                    k === "ArrowDown"
                        ? 0.05
                        : k === "ArrowUp"
                            ? -0.05
                            : 0,
            });
        };

        function toggleDocumentEvents(state: boolean) {
            const el = container.current;
            const win = getParentWindow(el);

            const method = state
                ? win.addEventListener.bind(win)
                : win.removeEventListener.bind(win);

            if (hasTouch.current) {
                method("touchmove", handleMove);
                method("touchend", handleMoveEnd);
            } else {
                method("mousemove", handleMove);
                method("mouseup", handleMoveEnd);
            }
        }

        return [handleMoveStart, handleKeyDown, toggleDocumentEvents] as const;
    }, [onKeyCallback, onMoveCallback]);

    useEffect(() => {
        return () => toggleDocumentEvents(false);
    }, [toggleDocumentEvents]);

    return (
        <div
            {...rest}
            ref={container}
            onMouseDown={handleMoveStart}
            onTouchStart={handleMoveStart}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="slider"
            style={
                {
                    position: "relative",
                    cursor: "crosshair",
                    outline: "none",
                    ...style,
                } as CSSProperties
            }
        >
            {children}
        </div>
    );
});
