import React from "react";
import { type ErrorCorrection } from "qr";
import { type Responsive } from "./pure.js";
export type QRCodeSize = "sm" | "md" | "lg";
export interface QRCodeProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
    /** REQUIRED. What the code encodes. It is also what the default accessible name reads out, so a reader that cannot scan still gets the payload. */
    value: string;
    /** 7.5rem, 10rem or 15rem, quiet zone included (the box is border-box). A free number is deliberately gone — it forced raw pixels on you. For an odd size, such as print, override --qr-size in CSS. PICK BY SCANNING, NOT BY LAYOUT: what decides is how many pixels each module gets, and below roughly 4 an ordinary phone camera starts to miss it. Measured on a short URL (33 modules across, quiet zone included): sm gives 2.85 px per module, md 4.06, lg 6.48 — sm is already under the line, and a longer payload makes every one of them worse, because more data means more modules in the same box. */
    size?: Responsive<QRCodeSize>;
    /** Error correction. Higher than the usual default on purpose: round dots cover less area than squares, so more correction is what keeps this skin scannable. */
    ecc?: ErrorCorrection;
    /** Blank border in modules, not pixels — it is part of the matrix, not of the layout. Four is the specified minimum; below it, scanners start failing. */
    quietZone?: number;
    /** Accessible name. Replace the default when the value is a long opaque token and the purpose is what matters — "Ticket for row 12", not the token. */
    label?: string;
}
/** Scannable QR code rendered as a styled SVG with Aurea soft geometry. */
export declare function QRCode({ value, size, ecc, quietZone, label, className, ...props }: QRCodeProps): React.JSX.Element;
