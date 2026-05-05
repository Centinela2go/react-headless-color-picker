import { memo, type HTMLAttributes, type ReactNode } from "react";
import { clamp } from "../utils/clamp";
import { round } from "../utils/round";
import { Interactive } from "./Interactive";
import { Pointer } from "./Pointer";
import type { HsvaColor, RenderPointerArgs } from "../types";

export interface HueProps
    extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
    hue: number;
    onChange: (params: Partial<HsvaColor>) => void;
    renderPointer?: (args: RenderPointerArgs) => ReactNode;
}

export const Hue = memo(function Hue({
    hue,
    onChange,
    renderPointer,
    style,
    ...rest
}: HueProps) {
    const handleMove = ({ left }: { left: number }) => onChange({ h: 360 * left });
    const handleKey = ({ left }: { left: number }) =>
        onChange({ h: clamp(hue + left * 360, 0, 360) });

    return (
        <Interactive
            onMove={handleMove}
            onKey={handleKey}
            aria-label="Hue"
            aria-valuenow={round(hue)}
            aria-valuemax={360}
            aria-valuemin={0}
            style={{
                background:
                    "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
                ...style,
            }}
            {...rest}
        >
            {renderPointer ? (
                renderPointer({ left: hue / 360, top: 0.5, hue })
            ) : (
                <Pointer left={hue / 360} />
            )}
        </Interactive>
    );
});
