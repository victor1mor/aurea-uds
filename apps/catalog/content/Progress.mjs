import {createElement as h} from "react";
import {Progress} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C2, grupo W8 (11/12/2026): o envio com a porcentagem, funcionando.
import {EnvioComPorcentagem} from "./_avisos-vivos.mjs";

// A largura do exemplo de antes (`_starters.mjs`, `wide`): a barra de uma tela, não a da página.
const col = {display: "grid", gap: "var(--space-5)", width: "min(30rem,100%)"};
// Os três trilhos, cada um com o nome à mostra: o código e o desenho saem desta lista.
const SIZES = [["sm", "Small track"], ["md", "Medium track"], ["lg", "Large track"]];

export default {
  description:
    "Progress shows how far a task has gone. With a value it is determinate; without one it is " +
    "indeterminate — the total is not known yet, and a piece runs across the track instead of a " +
    "0% that reads as stalled. The detail sits above, on the end " +
    "side, and the track below.",
  install: 'import {Progress} from "@aurea-uds/react";',
  features: [
    "No value, no aria-valuenow: the bar never announces a 0% it does not mean.",
    "With reduced motion the indeterminate bar does not run — it fills and dims, and never stands still at 40%.",
    "A text detail is heard once, inside aria-valuetext (\"64%, 2.3 MB/s\").",
    "Tone uses Button's closed list: paused is neutral, failed is danger. Every tone keeps 3:1 against the track.",
  ],
  examples: [
    {
      title: "Determinate and indeterminate",
      description: "With a value it fills; without one it runs, until the total is known.",
      code:
        '<Progress value={64} label="Uploading" />\n' +
        '<Progress label="Counting files" />',
      render: () => h("div", {style: col},
        h(Progress, {value: 64, label: "Uploading"}),
        h(Progress, {label: "Counting files"})),
    },
    {
      title: "Detail",
      description: "Speed, time left, bytes — small, muted, with figures of equal width so the numbers do not jitter.",
      code:
        '<Progress value={64} label="Uploading" detail="2.3 MB/s · 12 s left" />\n' +
        '<Progress label="Counting files" detail="1,204 files" />',
      render: () => h("div", {style: col},
        h(Progress, {value: 64, label: "Uploading", detail: "2.3 MB/s · 12 s left"}),
        h(Progress, {label: "Counting files", detail: "1,204 files"})),
    },
    {
      title: "Tone",
      description: "What the color means. Paused is neutral; failed is danger.",
      code:
        '<Progress value={40} label="Paused" tone="neutral" detail="Paused" />\n' +
        '<Progress value={100} label="Done" tone="success" detail="Done" />\n' +
        '<Progress value={72} label="Disk" tone="warning" detail="72% full" />\n' +
        '<Progress value={58} label="Upload" tone="danger" detail="Failed at 58%" />',
      render: () => h("div", {style: col},
        h(Progress, {value: 40, label: "Paused", tone: "neutral", detail: "Paused"}),
        h(Progress, {value: 100, label: "Done", tone: "success", detail: "Done"}),
        h(Progress, {value: 72, label: "Disk", tone: "warning", detail: "72% full"}),
        h(Progress, {value: 58, label: "Upload", tone: "danger", detail: "Failed at 58%"})),
    },
    {
      title: "Info",
      description: "For work that is neither good nor bad news — a sync, an import. Without a tone the bar is the brand's.",
      code: '<Progress value={45} label="Import" tone="info" detail="450 of 1,000 rows" />',
      render: () => h("div", {style: col},
        h(Progress, {value: 45, label: "Import", tone: "info", detail: "450 of 1,000 rows"})),
    },
    {
      title: "Track sizes",
      description: "The track is 4, 8 or 12 thick. md is the default.",
      code: SIZES.map(([size, label]) =>
        `<Progress value={60} label="${label}" showLabel${size === "md" ? "" : ` size="${size}"`} />`).join("\n"),
      render: () => h("div", {style: col}, ...SIZES.map(([size, label]) =>
        h(Progress, {key: size, value: 60, label, showLabel: true, ...(size === "md" ? {} : {size})}))),
    },
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "The percentage on show",
        description: "showValue writes the value above the end of the bar (\"48%\") when there is no detail. Press Upload.",
        code: `const [value, setValue] = useState(0);
// Stands for your own upload: 10% at a time.
const startUpload = () => { for (let n = 1; n <= 10; n++) setTimeout(() => setValue(n * 10), n * 300); };

<Progress value={value} label="Uploading photos.zip" showValue />
<Button variant="primary" loading={value > 0 && value < 100} onPress={startUpload}>Upload</Button>`,
        render: () => h(EnvioComPorcentagem),
      },
  ],
};
