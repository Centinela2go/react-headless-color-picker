import { memo, type HTMLAttributes, type ReactNode } from "react";
import { clamp } from "../utils/clamp";
import { hsvaToHueHsl } from "../utils/convert";
import { round } from "../utils/round";
import { Interactive } from "./Interactive";
import { Pointer } from "./Pointer";
import type { HsvaColor, RenderPointerArgs } from "../types";

export interface SaturationProps
    extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
    hsva: HsvaColor;
    onChange: (params: Partial<HsvaColor>) => void;
    renderPointer?: (args: RenderPointerArgs) => ReactNode;
}

export const Saturation = memo(function Saturation({
    hsva,
    onChange,
    style,
    renderPointer,
    ...rest
}: SaturationProps) {
    const handleMove = ({ left, top }: { left: number; top: number }) =>
        onChange({ s: left * 100, v: 100 - top * 100 });

    const handleKey = ({ left, top }: { left: number; top: number }) =>
        onChange({
            s: clamp(hsva.s + left * 100, 0, 100),
            v: clamp(hsva.v - top * 100, 0, 100),
        });

    return (
        <Interactive
            onMove={handleMove}
            onKey={handleKey}
            aria-label="Color"
            aria-valuetext={`Saturation ${round(hsva.s)}%, Brightness ${round(hsva.v)}%`}
            style={{
                width: "100%",
                height: "100%",
                background: `
          linear-gradient(to top, #000, transparent),
          linear-gradient(to right, #fff, transparent),
          ${hsvaToHueHsl(hsva.h)}
        `,
                ...style,
            }}
            {...rest}
        >
            {renderPointer ? (
                renderPointer({ left: hsva.s / 100, top: 1 - hsva.v / 100, hsva })
            ) : (
                <Pointer left={hsva.s / 100} top={1 - hsva.v / 100} />
            )}
        </Interactive>
    );
});
