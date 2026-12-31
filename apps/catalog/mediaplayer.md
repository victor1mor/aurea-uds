# MediaPlayer

Video/audio player with full controls.

## Usage

```tsx
import {MediaPlayer} from "@aurea-uds/react";
```

```tsx
import {MediaPlayer} from "@aurea-uds/react";

export function Example() {
  return (
    <MediaPlayer
      kind="audio"
      src="/media/episode-14.mp3"
      title="Episode 14"
      subtitle="Measuring instead of counting"
    />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | — | The media. Any <video> attribute is accepted and forwarded. Changing it sets the time back to zero and the button back to "Play"; with autoPlay the new one starts on its own. Changing kind while it plays does the same, and the volume stays, as does mute unless muted changes along with it. |
| `kind` | `video \| audio` | video | Audio swaps the picture for a placeholder with the title, and drops the full-screen button — there is nothing to enlarge. The title sits above the controls, and a player too short for both grows (`--media-h` is a minimum). |
| `title` | `ReactNode` | — | Shown over the video and used as the accessible name of the control group when it is a string. It deliberately shadows the HTML title attribute: a tooltip on a player is not what you want. |
| `subtitle` | `ReactNode` | — | Second line under the title. |
| `poster` | `string` | — | Still frame before playback. Video only. |
| `children` | `ReactNode` | — | Where <track> elements go. Captions are read from the element's textTracks, so the CC button appears only when a track actually exists. |
| `onPlay` | `(e: SyntheticEvent) => void` | — | Your media handlers are COMPOSED with the internal ones, never replacing them — the same holds for onPause, onEnded, onTimeUpdate, onLoadedMetadata, onDurationChange, onProgress, onVolumeChange, onEmptied and onError. An external onPlay that replaced ours would leave the button reading "Play" during playback. |
