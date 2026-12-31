import { type Responsive } from "./pure.js";
import React, { type ReactNode } from "react";
import type { AvatarSize } from "./markup.js";
export type AvatarTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
/** Represents a user or entity with image or initials. */
export declare function Avatar({ src: endereco, source, alt, fallback, size, tone, emphasis, className }: {
    /** The picture. A broken URL falls back instead of showing the browser's broken-image glyph — measured, it did not before. */
    src?: string;
    /** The picture with the React Native name: the same as src, and it wins when both are given. */
    source?: string;
    /** Empty by default, because an avatar usually sits beside the name it stands for and repeating it is noise. Fill it when the avatar is the only identification. */
    alt?: string;
    /** What shows with no src, or when src fails: initials, an icon, anything. Without it the circle is empty, which is a legitimate placeholder. */
    fallback?: ReactNode;
    /** Token scale, not pixels. It shares --control-h-* with the controls, so an avatar next to a button of the same size lines up by construction, and density reaches it. */
    size?: Responsive<AvatarSize>;
    /** The color of the fallback letter or icon — what it means. */
    tone?: AvatarTone;
    /** soft drops the ring and gives the tone's light background. */
    emphasis?: "default" | "soft";
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. */
    className?: string;
}): React.JSX.Element;
