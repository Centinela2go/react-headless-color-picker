import type {
    CSSProperties,
    HTMLAttributes,
    ReactNode,
} from "react";

type PointerProps = HTMLAttributes<HTMLDivElement> & {
    left: number;
    top?: number;
    children?: ReactNode;
};

export const Pointer = function Pointer({
    left,
    top = 0.5,
    children,
    style,
    ...rest
}: PointerProps) {
    return (
        <div
            {...rest}
            style={
                {
                    position: "absolute",
                    left: `${left * 100}%`,
                    top: `${top * 100}%`,
                    transform: "translate(-50%, -50%)",
                    ...style,
                } as CSSProperties
            }
        >
            {children}
        </div>
    );
};
