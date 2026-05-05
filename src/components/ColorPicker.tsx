import type { HTMLAttributes, ReactNode } from "react";
import { useColorManipulation } from "../hooks/useColorManipulation";
import { Hue } from "./Hue";
import { Saturation } from "./Saturation";
import type { AnyColor, ColorModel, HsvaColor, RenderPointerArgs } from "../types";
import { Alpha } from "./Alpha";
import { Pointer } from "./Pointer";

export interface ColorPickerRenderProps {
    hsva: HsvaColor;
    updateHsva: (params: Partial<HsvaColor>) => void;
    Saturation: typeof Saturation;
    Hue: typeof Hue;
    Alpha: typeof Alpha;
    Pointer: typeof Pointer;
}

export interface ColorPickerProps<T extends AnyColor>
    extends Omit<
        HTMLAttributes<HTMLDivElement>,
        "onChange" | "children" | "color"
    > {
    colorModel: ColorModel<T>;
    color: T;
    onChange?: (color: T) => void;
    children?: (renderProps: ColorPickerRenderProps) => ReactNode;
    renderSaturationPointer?: (args: RenderPointerArgs) => ReactNode;
    renderHuePointer?: (args: RenderPointerArgs) => ReactNode;
}

export function ColorPicker<T extends AnyColor>({
    colorModel,
    color,
    onChange,
    children,
    renderSaturationPointer,
    renderHuePointer,
    ...rest
}: ColorPickerProps<T>) {
    const [hsva, updateHsva] = useColorManipulation(colorModel, color, onChange);

    if (children) {
        return (
            <>
                {children({ hsva, updateHsva, Saturation, Hue, Alpha, Pointer })}
            </>
        );
    }

    return (
        <div {...rest}>
            <Saturation
                hsva={hsva}
                onChange={updateHsva}
                renderPointer={renderSaturationPointer}
                style={{ width: "100%", aspectRatio: "1", borderRadius: "4px 4px 0 0" }}
            />
            <Hue
                hue={hsva.h}
                onChange={updateHsva}
                renderPointer={renderHuePointer}
                style={{ width: "100%", height: 24, borderRadius: "0 0 4px 4px", marginTop: 4 }}
            />
        </div>
    );
}
