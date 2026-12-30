import {createElement as h} from "react";
import {Card, Badge, Button, KPI, Avatar, Status, DataList, Timeline, Stack, Cluster, Icon} from "../../../../packages/react/dist/index.js";

const row = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)"};
const between = {...row, justifyContent: "space-between"};
const grid3 = {display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "var(--space-3)", width: "min(620px,100%)"};

export default [
  {
    variant: "Base",
    name: "Titled surface",
    description: "The plain floating surface: title, one line of context, radius 22.",
    uses: ["Card"],
    code: '<Card>\n  <strong>Billing</strong>\n  <p className="muted">Invoices and payment method.</p>\n</Card>',
    render: () => h("div", {style: {width: "min(420px,100%)"}},
      h(Card, null, h("strong", null, "Billing"), h("p", {className: "muted"}, "Invoices and payment method."))),
  },
  {
    variant: "Base",
    name: "Header with action",
    description: "Title on the left, the action on the right, on the same baseline. The card owns its own header.",
    uses: ["Card", "Button", "Badge"],
    code: '<Card>\n  <div className="cluster" style={{justifyContent:"space-between"}}>\n    <strong>API keys <Badge>2</Badge></strong>\n    <Button variant="outline">New key</Button>\n  </div>\n</Card>',
    render: () => h("div", {style: {width: "min(460px,100%)"}},
      h(Card, null, h("div", {style: between},
        h("strong", null, "API keys ", h(Badge, null, "2")),
        h(Button, {variant: "outline"}, "New key")))),
  },
  {
    variant: "Interactive",
    name: "Selectable tile",
    description: "A card that is a target. The interactive variant carries the hover and the focus ring — and it requires `render`, because only the caller knows whether the tile is an action (<button>) or a link (<a href>).",
    uses: ["Card", "Status"],
    code: '<Card variant="interactive" render={<button type="button" />}>\n  <strong>Production</strong>\n  <Status variant="online">healthy</Status>\n</Card>',
    render: () => h("div", {style: {width: "min(300px,100%)"}},
      h(Card, {variant: "interactive", render: h("button", {type: "button"})},
        h("strong", null, "Production"),
        h("div", {style: {marginTop: "var(--space-2)"}}, h(Status, {variant: "online"}, "healthy")))),
  },
  {
    variant: "Metrics",
    name: "KPI row",
    description: "Three numbers of the same weight. One line, equal columns, trend beside the value.",
    uses: ["KPI"],
    code: '<KPI label="Revenue" value="$48.2k" trend="+12%" />\n<KPI label="Churn" value="1.8%" trend="-0.3%" />\n<KPI label="Seats" value="312" trend="+18" />',
    render: () => h("div", {style: grid3},
      h(KPI, {label: "Revenue", value: "$48.2k", trend: "+12%"}),
      h(KPI, {label: "Churn", value: "1.8%", trend: "-0.3%"}),
      h(KPI, {label: "Seats", value: "312", trend: "+18"})),
  },
  {
    variant: "Identity",
    name: "Member row",
    description: "Avatar, name and role — the identity line that repeats in every list of people.",
    uses: ["Card", "Avatar", "Badge"],
    code: '<Card>\n  <div className="cluster">\n    <Avatar fallback="AM" />\n    <div><strong>Analyst</strong><p className="muted">analyst@acme.dev</p></div>\n    <Badge>admin</Badge>\n  </div>\n</Card>',
    render: () => h("div", {style: {width: "min(420px,100%)"}},
      h(Card, null, h("div", {style: row},
        h(Avatar, {fallback: "AM"}),
        h("div", {style: {flex: 1, minWidth: 0}}, h("strong", null, "Analyst"),
          h("p", {className: "muted", style: {margin: 0, fontSize: "var(--text-sm)"}}, "analyst@acme.dev")),
        h(Badge, null, "admin")))),
  },
  {
    variant: "Detail",
    name: "Facts list",
    description: "Term and value in two columns — for a record's attributes, not for tabular data.",
    uses: ["Card", "DataList"],
    code: '<Card>\n  <DataList items={[{term:"Plan",value:"Pro"},{term:"Seats",value:"12"}]} />\n</Card>',
    render: () => h("div", {style: {width: "min(420px,100%)"}},
      h(Card, null, h(DataList, {items: [{term: "Plan", value: "Pro"},
        {term: "Seats", value: "12"}, {term: "Renews", value: "Aug 12"}]}))),
  },
  {
    variant: "Detail",
    name: "Activity timeline",
    description: "What happened, in order, with the time on the side. History, not a feed of live events.",
    uses: ["Card", "Timeline"],
    code: '<Card>\n  <Timeline items={[{title:"Created",time:"09:00"},{title:"Shipped",time:"14:20"}]} />\n</Card>',
    render: () => h("div", {style: {width: "min(420px,100%)"}},
      h(Card, null, h(Timeline, {items: [{title: "Created", time: "09:00", description: "by Curator"},
        {title: "Reviewed", time: "11:40"}, {title: "Shipped", time: "14:20"}]}))),
  },
  // GAR-10 (09/10/2026): a caixa de resumo no topo de uma matéria. Decisão do Victor: padrão do
  // catálogo, sem peça nova — a referência principal não tem, e nenhuma da fila tem resumo
  // editorial (só aviso). Não é `Alert`: aviso ANUNCIA ao leitor de tela, e um resumo se lê.
  // A lista é uma lista para o leitor de tela (`role="list"`), e o check é desenho.
  {
    variant: "Base",
    name: "A summary at the top of an article",
    description: "Three short points before the long text, for the reader who has thirty seconds. It is a card with a short title and a list, not an alert: an alert interrupts, a summary waits to be read. The check icon is decoration; the list is announced as a list.",
    uses: ["Card", "Stack", "Cluster", "Icon"],
    code: `<Card>
  <Stack gap="tight">
    <h2>In 30 seconds</h2>
    <Stack gap="tight" role="list">
      <Cluster role="listitem" gap="tight" align="start" wrap={false}>
        <Icon name="check" />The new model arrives in March.
      </Cluster>
      <Cluster role="listitem" gap="tight" align="start" wrap={false}>
        <Icon name="check" />It costs 6% more than the current one.
      </Cluster>
      <Cluster role="listitem" gap="tight" align="start" wrap={false}>
        <Icon name="check" />Orders open next week.
      </Cluster>
    </Stack>
  </Stack>
</Card>`,
    render: () => h("div", {style: {width: "min(480px,100%)"}}, h(Card, null, h(Stack, {gap: "tight"},
      // <strong> e não <h2> no PREVIEW: um título de segundo nível dentro da prévia quebraria a
      // hierarquia da página do catálogo (a varredura cobra). O `code` mostra o <h2> do consumidor.
      h("strong", {style: {fontSize: "var(--text-lg)"}}, "In 30 seconds"),
      h(Stack, {gap: "tight", role: "list"},
        ...["The new model arrives in March.", "It costs 6% more than the current one.", "Orders open next week."].map((t) =>
          h(Cluster, {key: t, role: "listitem", align: "start", wrap: false, gap: "tight"}, h(Icon, {name: "check"}), t)))))),
  },
  // ADR-0063 (10/10/2026): o cartão que se destaca nos dois temas e o traço no topo. Os dois exemplos
  // são a tela de resumo de um app: o cartão principal e as caixas de resumo.
  {
    variant: "Contrast",
    name: "The card that stands out",
    description: "The main card of a screen. In the light theme it is the dark theme's card; in the dark theme, the regular card (the yellow outline went with the lines in 0.34.0). Inside it the whole dark theme applies, so text, badges and buttons adjust by themselves. Not for a list of choices: in the dark theme its outline is close to `selected`.",
    uses: ["Card", "Badge"],
    code: '<Card variant="contrast">\n  <div className="cluster" style={{justifyContent:"space-between"}}>\n    <strong>Storage</strong>\n    <Badge size="xs" variant="success">HEALTHY</Badge>\n  </div>\n  <p>412 GB</p>\n</Card>',
    render: () => h("div", {style: {width: "min(420px,100%)"}},
      h(Card, {variant: "contrast"},
        h("div", {style: between}, h("strong", null, "Storage"), h(Badge, {size: "xs", variant: "success"}, "HEALTHY")),
        h("p", {style: {margin: "var(--space-2) 0 0", fontSize: "var(--text-3xl)", fontWeight: "var(--weight-bold)", fontVariantNumeric: "tabular-nums"}}, "412 GB"),
        h("p", {className: "muted", style: {margin: 0}}, "of 500 GB, last backup today"))),
  },
  {
    variant: "Accent",
    name: "A color stroke on top", endereco: "a-colour-stroke-on-top",
    description: "A stroke on the top edge in the tone's fill color, the same in both themes. It is decoration: the title already says the subject.",
    uses: ["Card"],
    code: '<Card accent="success">\n  <span className="muted">Last backup</span>\n  <strong>3 days ago</strong>\n</Card>',
    render: () => h("div", {style: grid3},
      ...[["brand", "Next invoice", "12 Jan"], ["success", "Last backup", "3 days ago"], ["info", "New members", "4"],
        ["warning", "Storage left", "88 GB"]].map(([tom, nome, valor]) =>
        h(Card, {key: tom, accent: tom}, h("span", {className: "muted"}, nome), h("br"), h("strong", null, valor)))),
  },
];
