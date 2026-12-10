# useReorder

The accessible drag-and-drop reordering protocol, shared by SortableList and BlockEditor.

## Usage

```tsx
import {useReorder} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Icon, useReorder} from "@aurea-uds/react";

export function Playlist() {
  const [songs, setSongs] = useState(["Intro", "Verse", "Chorus"]);
  const list = useReorder<HTMLUListElement>({
    count: songs.length,
    order: songs,
    rowSelector: "li",
    handleSelector: "button",
    onReorder: (from, to) => setSongs((s) => {
      const next = [...s];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    }),
  });
  // Grab with Space, move with the arrows, drop with Space, cancel with Escape:
  // every step is announced in the live region.
  return (
    <>
      <ul ref={list.ref}>
        {songs.map((song, i) => (
          <li key={song}>
            <button type="button" aria-label={`Move ${song}`} aria-pressed={list.grabbed === i}
              onKeyDown={(e) => list.onHandleKeyDown(e, i)} onPointerDown={(e) => list.onHandlePointerDown(e, i)}
              onPointerMove={list.onPointerMove} onPointerUp={list.onPointerUp} onPointerCancel={list.onPointerUp}>
              <Icon name="dots-six-vertical" />
            </button>
            {song}
          </li>
        ))}
      </ul>
      <div role="status" aria-live="polite" className="sr-only">{list.announcement}</div>
    </>
  );
}
```
