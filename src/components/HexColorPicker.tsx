import type { ColorModel } from "../types";
import { equalHex } from "../utils/compare";
import { hexToHsva, hsvaToHex } from "../utils/convert";
import { ColorPicker, type ColorPickerProps } from "./ColorPicker";

export interface HexColorPickerProps
    extends Omit<ColorPickerProps<string>, "colorModel"> { }

export const hexColorModel: ColorModel<string> = {
    defaultColor: "#ff0000",
    toHsva: hexToHsva,
    fromHsva: (hsva) => hsvaToHex(hsva),
    equal: equalHex,
};

export function HexColorPicker({
    color = "#ff0000",
    ...rest
}: HexColorPickerProps) {
    return <ColorPicker colorModel={hexColorModel} color={color} {...rest} />;
}
