# Media library

One selection shared by the gallery, the detail and the player — never three strings that happen to match. The resume position is a number, the optional capabilities say which ones exist, and the queue can be reordered without touching what is playing. The transport lives in the player and nowhere else.

## Usage

```tsx
import {Avatar, Card, DataList, Heading, Icon, MediaPlayer, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {Avatar, Card, DataList, Heading, Icon, MediaPlayer, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
import {useState, type CSSProperties, type ReactNode} from "react";

// One selection, shared by the gallery, the detail and the player: choose an episode and all three follow.
const screenCss = `
.screen { container: screen / inline-size; }
.screen-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }
.screen-body:has(> .screen-side) { grid-template-columns: minmax(0, 1fr) var(--border-width) minmax(0, calc(var(--space-24) * 2 + var(--space-12))); }
.screen-main, .screen-side { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); min-inline-size: 0; }
.screen-divider { align-self: stretch; background: var(--border); }
@container screen (width <= 46rem) {
  .screen-body:has(> .screen-side) { grid-template-columns: minmax(0, 1fr); }
  .screen-divider { block-size: var(--border-width); }
}
`;

const episodes = [
  {id: "ep14", title: "Episode 14", meta: "38:12 · audio"},
  {id: "ep13", title: "Episode 13", meta: "41:05 · audio"},
  {id: "clip2", title: "Launch clip", meta: "02:20 · video"},
];
const chapters = [
  {term: "00:00", value: "Cold open"},
  {term: "04:30", value: "Measuring instead of counting"},
];
const tracks = [
  {term: "Audio", value: "English · Portuguese"},
  {term: "Captions", value: "English · Portuguese · transcript"},
];
const row = {display: "flex", flexWrap: "wrap", alignItems: "center"} as const;

// A titled group of the side column.
function Group({title, children}: {title: string; children: ReactNode}) {
  return (
    <div role="group" aria-label={title}>
      <div style={{display: "grid", gap: "var(--space-2)"}}>
        <Text type="body-xs" tone="muted" weight="semibold">{title}</Text>
        {children}
      </div>
    </div>
  );
}

export function MediaLibrary() {
  const [selected, setSelected] = useState("ep14");
  const episode = episodes.find(e => e.id === selected) ?? episodes[0]!;

  return (
    <>
      <style>{screenCss}</style>
      <div style={{inlineSize: "100%", "--media-h": "10rem", "--media-ar": "auto"} as CSSProperties}>
        <div className="screen" style={{inlineSize: "100%", minInlineSize: 0}}>
          <Card>
            <div style={{display: "grid", gap: "var(--space-5)", minInlineSize: 0}}>
              <header style={{display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-4)"}}>
                <div style={{display: "flex", alignItems: "flex-start", gap: "var(--space-3)", minInlineSize: 0, flex: "1 1 calc(var(--space-24) * 3)"}}>
                  <span style={{flex: "none", display: "inline-flex"}}>
                    <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="playlist" />} />
                  </span>
                  <div style={{display: "grid", gap: "var(--space-1)", minInlineSize: 0}}>
                    <div style={{...row, gap: "var(--space-2)"}}>
                      <Text type="body-xs" tone="muted">Library</Text>
                    </div>
                    <div style={{...row, gap: "var(--space-3)"}}>
                      <Heading level={3}>Episodes</Heading>
                      <Status variant="success">Ready</Status>
                    </div>
                  </div>
                </div>
              </header>
              <Separator spacing="none" />

              <div className="screen-body">
                <div className="screen-main">
                  <div role="group" aria-label="Library">
                    <div style={{...row, gap: "var(--space-3)"}}>
                      {episodes.map(e => (
                        <button key={e.id} type="button" onClick={() => setSelected(e.id)}
                          className="card card-inset card-interactive" aria-current={e.id === selected ? "true" : undefined}
                          style={{font: "inherit", textAlign: "start", cursor: "pointer", inlineSize: "auto", padding: "var(--space-2) var(--space-3)", display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "baseline"}}>
                          <strong>{e.title}</strong>
                          <span className="hint">{e.id === selected ? `${e.meta} · selected` : e.meta}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <MediaPlayer kind="audio" title={episode.title} subtitle="Measuring instead of counting" />
                  <div role="group" aria-label="Queue">
                    <Card variant="outline">
                      <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                        <Text type="body-xs" tone="muted" weight="semibold">Queue</Text>
                        <DataList items={[{term: "Next", value: "Episode 13 · 41:05"}]} />
                        <div style={{justifySelf: "start", maxInlineSize: "100%"}}>
                          <Toolbar label="Queue actions">
                            <ToolbarButton variant="outline">Move up</ToolbarButton>
                            <ToolbarButton variant="ghost">Remove</ToolbarButton>
                          </Toolbar>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
                <span className="screen-divider" role="presentation" />
                <div className="screen-side">
                  <Group title="Item detail">
                    <DataList items={[{term: "Duration", value: episode.meta}, {term: "Resume at", value: "12:04"}]} />
                  </Group>
                  <Separator spacing="none" />
                  <Group title="Chapters"><DataList items={chapters} /></Group>
                  <Separator spacing="none" />
                  <Group title="Tracks"><DataList items={tracks} /></Group>
                </div>
              </div>

              <Separator spacing="none" />
              <footer style={{display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)"}}>
                <Text type="body-sm" tone="muted">
                  <span role="group" aria-label="History">
                    Last played 3 days ago, stopped at 12:04 · autoplay is off, the next item waits
                  </span>
                </Text>
                <div style={{display: "flex", flexWrap: "wrap", gap: "var(--space-2)"}}>
                  <div role="group" aria-label="Actions">
                    <Toolbar label="Library actions">
                      <ToolbarButton variant="outline">Favorite</ToolbarButton>
                      <ToolbarButton variant="outline">Add to playlist</ToolbarButton>
                    </Toolbar>
                  </div>
                </div>
              </footer>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
```
