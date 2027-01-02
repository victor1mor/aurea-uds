import React, { type HTMLAttributes, type RefAttributes, type ReactNode } from "react";
import { type AureaIcon } from "./system.js";
/** A time in seconds as words, such as "4 minutes and 3 seconds" (English only). MediaPlayer reads the position to screen readers with it. */
export declare function spokenTime(sec: number): string;
export interface MediaPlayerProps extends Omit<React.VideoHTMLAttributes<HTMLVideoElement> & RefAttributes<HTMLVideoElement>, "title"> {
    /** Audio swaps the picture for a placeholder with the title, and drops the full-screen button — there is nothing to enlarge. The title sits above the controls, and a player too short for both grows (`--media-h` is a minimum). */
    kind?: "video" | "audio";
    /** Shown over the video and used as the accessible name of the control group when it is a string. It deliberately shadows the HTML title attribute: a tooltip on a player is not what you want. */
    title?: ReactNode;
    /** Second line under the title. */
    subtitle?: ReactNode;
}
/** Video/audio player with full controls. */
export declare function MediaPlayer({ kind, src, poster, title, subtitle, className, children, onClick, onPlay, onPause, onEnded, onTimeUpdate, onLoadedMetadata, onDurationChange, onProgress, onVolumeChange, onEmptied, onError, ref: refDoApp, ...rest }: MediaPlayerProps): React.JSX.Element;
export interface MediaEmbedProps extends Omit<React.IframeHTMLAttributes<HTMLIFrameElement>, "title" | "src" | "children"> {
    /** The provider's EMBED address, e.g. https://www.youtube.com/embed/<id>. Any other <iframe> attribute is accepted and forwarded, and wins over the defaults. Only https: addresses are embedded; with any other scheme the frame stays empty. */
    src: string;
    /** Required. The accessible name of the frame — an unnamed iframe fails axe, so the type refuses to compile without it. */
    title: string;
    /** Still image for the facade. With it, nothing from the provider loads until the play button is pressed; without it, the frame loads lazily right away. A poster taller than it is wide (a video shot upright) is shown whole, with a blurred copy of it filling the frame behind. */
    poster?: string;
    /** Box proportion in CSS syntax. Reserved before anything loads, so the page does not jump. */
    ratio?: string;
    /** The video on its own site. Shown as a link under the frame — the way out when the owner blocks embedding, which the page cannot detect. Only https: addresses are shown. */
    href?: string;
    /** With a poster, start playing after the click by adding autoplay=1 to the address (YouTube and Vimeo read the same key). The person already asked to play. */
    autoplay?: boolean;
}
/** A third-party video page (YouTube, Vimeo) inside the Aurea frame, loaded only when asked for. */
export declare function MediaEmbed({ src, title, poster, ratio, href, autoplay, className, style, ...rest }: MediaEmbedProps): React.JSX.Element;
export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "children"> {
    /** CSS aspect-ratio, as text: "16/9", "1/1", "4/5". This is the layout-shift fix — without a reserved box the image measures zero until it loads and the page jumps. Leave it off when you pass width and height, because then the browser already knows the intrinsic ratio. */
    ratio?: string;
    /** cover fills the reserved box and crops; contain shows the whole picture inside it and drops the background, which is what an enlarged photo wants. */
    fit?: "cover" | "contain";
    /** Swap the <img> for someone else's — typically the framework's own optimised Image. Ours keeps the skin and the reserved box; theirs keeps the CDN, the srcset generation and the loader. Same render prop the engine uses elsewhere in this library. */
    render?: React.ReactElement;
    /** The capture inside a phone frame — GENERIC on purpose, with no island, notch or buttons: a manufacturer's marketing rules forbid simulating its device, and the Aurea carries no third-party marks. The frame follows the theme (card surface, border, medium shadow) and has the sheet's corner (--radius-sheet); the inner corner follows it. With a frame, className and style go to the FRAME (size and placement); ratio (default 9/19.5) goes to the capture. */
    frame?: "phone";
    /** The capture for the dark theme. Under data-theme="dark" this one shows, and under data-theme="light" src does; with no data-theme on the page, the system theme decides. The hidden one is display:none, out of the accessibility tree, and lazy, so the browser does not fetch it. Each capture fails on its own: the stand-in shows only in the theme whose capture did not load, and when both fail there is a single stand-in. The dark capture does not take the srcSet of src. */
    srcDark?: string;
    /** The picture with the React Native name: the same as src, and it wins when both are given. */
    source?: string;
    /** The picture for the dark theme with the React Native name: the same as srcDark, and it wins when both are given. */
    sourceDark?: string;
    /** What shows in place of an image that did not load. Without it, the image drawing over the reserved box. The box keeps the alt as its name for the screen reader. The same prop as the native package. */
    fallback?: ReactNode;
    /** The drawing of the stand-in: a sprite name, the app's own drawing, or false for an empty box. The same prop as the native package. */
    fallbackIcon?: AureaIcon | false;
}
/** An image that reserves its box before the bytes arrive, and falls back when they never do. */
export declare function Image({ ratio, fit, alt, className, style, render, onError, frame, source, sourceDark, srcDark: escura, fallback, fallbackIcon, ...props }: ImageProps): React.JSX.Element;
export type GalleryItemKind = "image" | "video";
export interface GalleryItem {
    id: string;
    src: string;
    alt: string;
    caption?: ReactNode;
    kind?: GalleryItemKind;
    duration?: number;
}
export interface GalleryProps extends Omit<HTMLAttributes<HTMLUListElement>, "onSelect">, RefAttributes<HTMLUListElement> {
    /** The pictures, as data — the same idiom as Timeline, DataList and Stepper. Each tile renders an <Image>, so the reserved box and the broken-source fallback come with it. `kind: "video"` puts the house Badge on the photo, with `duration` (seconds) as m:ss — the media player's format — and "Video" for screen readers. Without `kind`, it is a photo, as before. */
    items: GalleryItem[];
    /** Accessible name of the list. Name it for what it holds — two unnamed galleries on a page announce the same thing twice. */
    label?: string;
    /** The id of the chosen item. The gallery keeps no selection of its own: in the MediaLibrary archetype the library, the detail panel and the player share ONE constant, and three parallel strings that happen to agree today is the I1 finding waiting for the first rename. */
    selectedId?: string | null;
    /** @deprecated use `selectedId`. Still works, as an alias; with both, `selectedId` wins. */
    selected?: string;
    /** Called when the end row is on screen and nothing is loading. If the new part does not fill the screen, it is called again. On native the grid does not scroll by itself, so the end is measured a few times a second while there is more. */
    onEndReached?: () => void;
    /** @deprecated use `onEndReached`. Still works, as an alias; with both, both run. */
    onReachEnd?: () => void;
    /** Called on click. Without it and without zoom the tiles are not buttons at all — a button that does nothing is a focus stop that lies to anyone on a keyboard. */
    onSelect?: (id: string) => void;
    /** Clicking also enlarges the picture in the Dialog this library already has — focus trap, Escape and backdrop included. No second floating surface is born for this. */
    zoom?: boolean;
    /** Aspect ratio of every tile, passed straight to Image. Square by default because a grid of mixed ratios is a ragged grid. */
    ratio?: string;
    /** How many tiles can be chosen. With "multiple", every tile is a toggle button (aria-pressed) with the same .is-selected mark as everywhere else, clicking marks instead of zooming, and the chosen ids come from selectedIds. */
    selectionMode?: "single" | "multiple";
    /** The chosen tiles when selectionMode is "multiple". The gallery keeps no choice of its own, as with `selected`. */
    selectedIds?: string[];
    /** The new list after a tile is toggled, in the order they were chosen. The same name as DataGrid. */
    onSelectionChange?: (ids: string[]) => void;
    /** There is more after the last tile. A row after the grid is watched, and calls onReachEnd when it enters the screen. */
    hasMore?: boolean;
    /** A part is on its way: the row shows the Spinner, the list is aria-busy, and onReachEnd is not called again until it ends. */
    loading?: boolean;
    /** Minimum width of a tile: the grid fits as many columns as it can. A number is pixels; text is any CSS length ("10rem"). 8rem (128) by default — the same name and default as native, where it is in dp. It sets --gallery-min on the grid, so the variable below still works. */
    minTileWidth?: number | string;
}
/** A grid of pictures you can pick from, and enlarge in the dialog that already exists. */
export declare function Gallery({ items, label, selectedId, selected: selectedAntigo, onSelect, zoom, ratio, selectionMode, selectedIds, onSelectionChange, hasMore, loading, onEndReached, onReachEnd, minTileWidth, className, style, ...props }: GalleryProps): React.JSX.Element;
export interface CarouselProps extends Omit<HTMLAttributes<HTMLDivElement>, "children">, RefAttributes<HTMLDivElement> {
    /** One node per slide. Each child is wrapped in a group with aria-roledescription="slide" and the label "Slide 3 of 8", so the count is never the consumer's job to keep in sync. */
    children?: ReactNode;
    /** Accessible name of the region. Give it a real one — "Product photos" — because a page with two carousels announces two identical regions otherwise. */
    label?: string;
    /** Previous/next arrows, beside the slide and centered on its height, with the dots below. They disable themselves at each end, measured from the scroll position — not from the slide index, which would be wrong whenever more than one slide fits. */
    controls?: boolean;
    /** The row of dots. Each is a 24x24 target (WCAG 2.2 AA 2.5.8) with an 8px mark drawn in ::before. */
    indicators?: boolean;
    /** Rotation: moves to the next slide on its own (after the last, back to the first). true gives 6 s a slide; a number, the milliseconds. The current dot becomes a pill that drains with the time left. It stops under the pointer, while the keyboard focus is on the track or the dots, off screen and in a hidden tab; a Pause button (WCAG 2.2.2) stops and restarts it. Needs indicators. Does not run with reduced motion. */
    autoplay?: boolean | number;
}
/** Slides that snap, with arrows and dots. The scroll container is the engine. */
export declare function Carousel({ children, label, controls, indicators, autoplay, className, style, ...props }: CarouselProps): React.JSX.Element;
