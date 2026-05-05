import { memo, type HTMLAttributes, type ReactNode } from "react";
import { clamp } from "../utils/clamp";
import { round } from "../utils/round";
import { Interactive } from "./Interactive";
import { Pointer } from "./Pointer";
import type { HsvaColor, RenderPointerArgs } from "../types";

export interface AlphaProps
    extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
    hsva: HsvaColor;
    onChange: (params: Partial<HsvaColor>) => void;
    renderPointer?: (args: RenderPointerArgs) => ReactNode;
}

export const Alpha = memo(function Alpha({
    hsva,
    onChange,
    renderPointer,
    style,
    ...rest
}: AlphaProps) {
    const handleMove = ({ left }: { left: number }) => onChange({ a: left });
    const handleKey = ({ left }: { left: number }) =>
        onChange({ a: clamp(hsva.a + left) });

    const colorFrom = `hsla(${Math.round(hsva.h)}, 100%, 50%, 0)`;
    const colorTo = `hsla(${Math.round(hsva.h)}, 100%, 50%, 1)`;

    return (
        <div
            style={{
                position: "relative",
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='4' height='4' fill='%23ccc'/%3E%3Crect x='4' y='4' width='4' height='4' fill='%23ccc'/%3E%3C/svg%3E")`,
                ...style,
            }}
        >
            <Interactive
                onMove={handleMove}
                onKey={handleKey}
                aria-label="Alpha"
                aria-valuenow={round(hsva.a * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuetext={`${round(hsva.a * 100)}%`}
                style={{
                    width: "100%",
                    height: "100%",
                    background: `linear-gradient(90deg, ${colorFrom}, ${colorTo})`,
                }}
                {...rest}
            >
                {renderPointer ? (
                    renderPointer({ left: hsva.a, top: 0.5, hsva })
                ) : (
                    <Pointer left={hsva.a} />
                )}
            </Interactive>
        </div>
    );
});
