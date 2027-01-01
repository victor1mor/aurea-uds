import * as React from "react";
import { type ImageSourcePropType, type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
export type AureaImageSource = ImageSourcePropType | string;
export interface ImageProps {
    /** The picture with the React Native name: the same as src, and it wins when both are given. */
    source: AureaImageSource;
    /** Accessible name. It survives the broken state: the fallback box keeps role="img" with this text, which is what the browser's broken-image glyph throws away. With alt="" the picture is decoration: the stand-in is not announced as an image, and what you put in fallback is still read. */
    alt: string;
    /** CSS aspect-ratio, as text: "16/9", "1/1", "4/5". This is the layout-shift fix — without a reserved box the image measures zero until it loads and the page jumps. Leave it off when you pass width and height, because then the browser already knows the intrinsic ratio. */
    ratio?: number | string;
    /** cover fills the reserved box and crops; contain shows the whole picture inside it and drops the background, which is what an enlarged photo wants. */
    fit?: "cover" | "contain";
    /** What shows in place of an image that did not load. Without it, the image drawing over the reserved box. The box keeps the alt as its name for the screen reader. The same prop as the native package. */
    fallback?: React.ReactNode;
    /** The drawing of the stand-in: a sprite name, the app's own drawing, or false for an empty box. The same prop as the native package. */
    fallbackIcon?: AureaIcon | false;
    /** Swap the <img> for someone else's — typically the framework's own optimised Image. Ours keeps the skin and the reserved box; theirs keeps the CDN, the srcset generation and the loader. Same render prop the engine uses elsewhere in this library. */
    render?: React.ReactElement;
    onError?: () => void;
    /** The capture inside a phone frame — GENERIC on purpose, with no island, notch or buttons: a manufacturer's marketing rules forbid simulating its device, and the Aurea carries no third-party marks. The frame follows the theme (card surface, border, medium shadow) and has the sheet's corner (--radius-sheet); the inner corner follows it. With a frame, className and style go to the FRAME (size and placement); ratio (default 9/19.5) goes to the capture. */
    frame?: "phone";
    /** The picture for the dark theme with the React Native name: the same as srcDark, and it wins when both are given. */
    sourceDark?: AureaImageSource;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** An image that reserves its box before the bytes arrive, and falls back when they never do. */
export declare function Image({ source: fonteClara, alt, ratio, fit, fallback, fallbackIcon, render, onError, frame, sourceDark, style, testID, }: ImageProps): React.JSX.Element;
export interface AureaGalleryItem {
    id: string;
    source: AureaImageSource;
    alt: string;
    caption?: React.ReactNode;
}
export interface GalleryProps {
    /** The pictures, as data — the same idiom as Timeline, DataList and Stepper. Each tile renders an <Image>, so the reserved box and the broken-source fallback come with it. `kind: "video"` puts the house Badge on the photo, with `duration` (seconds) as m:ss — the media player's format — and "Video" for screen readers. Without `kind`, it is a photo, as before. */
    items: AureaGalleryItem[];
    /** Accessible name of the list. Name it for what it holds — two unnamed galleries on a page announce the same thing twice. */
    label?: string;
    /** The id of the chosen item. The gallery keeps no selection of its own: in the MediaLibrary archetype the library, the detail panel and the player share ONE constant, and three parallel strings that happen to agree today is the I1 finding waiting for the first rename. */
    selectedId?: string | null;
    /** @deprecated use `selectedId`. Still works, as an alias; with both, `selectedId` wins. */
    selected?: string;
    /** Called on click. Without it and without zoom the tiles are not buttons at all — a button that does nothing is a focus stop that lies to anyone on a keyboard. */
    onSelect?: (id: string) => void;
    /** Clicking also enlarges the picture in the Dialog this library already has — focus trap, Escape and backdrop included. No second floating surface is born for this. */
    zoom?: boolean;
    /** Aspect ratio of every tile, passed straight to Image. Square by default because a grid of mixed ratios is a ragged grid. */
    ratio?: number | string;
    /** Minimum width of a tile: the grid fits as many columns as it can. A number is pixels; text is any CSS length ("10rem"). 8rem (128) by default — the same name and default as native, where it is in dp. It sets --gallery-min on the grid, so the variable below still works. */
    minTileWidth?: number;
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
    /** Called when the end row is on screen and nothing is loading. If the new part does not fill the screen, it is called again. On native the grid does not scroll by itself, so the end is measured a few times a second while there is more. */
    onEndReached?: () => void;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** A grid of pictures you can pick from, and enlarge in the dialog that already exists. */
export declare function Gallery({ items, label, selectedId, selected: selectedAntigo, onSelect, zoom, ratio, minTileWidth, selectionMode, selectedIds, onSelectionChange, hasMore, loading, onEndReached, style, testID, }: GalleryProps): React.JSX.Element;
export declare function FotoAmpliada({ source, title, alt, ratio, onClose, testID }: {
    source?: AureaImageSource;
    title: string;
    alt: string;
    ratio?: number | string;
    onClose: () => void;
    testID?: string;
}): React.JSX.Element;
