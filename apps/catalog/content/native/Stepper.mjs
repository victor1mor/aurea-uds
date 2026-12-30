// O Stepper do nativo no site (bloco 1, o 5-A — 23/10/2026). O tipo não tem lista fechada de valores nas props; os
// exemplos mostram os quatro estados do passo (`state`), o passo que se toca e os glifos.
import {createElement as h, useState} from "react";
import {Button, Cluster, Stack, Stepper, Text} from "../../../../packages/native/dist/index.js";

const largo = {width: "min(32rem, 100%)"};
const PASSOS = ["Account", "Profile", "Review"];

// A trilha que anda: o passo atual sai do estado da tela, e os de antes ficam feitos.
function Andando() {
  const [atual, setAtual] = useState(1);
  const items = PASSOS.map((label, n) => ({label,
    state: n < atual ? "done" : n === atual ? "active" : "default", onPress: () => setAtual(n)}));
  return h(Stack, null,
    h(Stepper, {label: "Sign-up steps", items}),
    h(Cluster, {justify: "center"},
      h(Button, {appearance: "outline", disabled: atual === 0, onPress: () => setAtual(n => n - 1)}, "Back"),
      h(Button, {tone: "brand", disabled: atual === PASSOS.length - 1, onPress: () => setAtual(n => n + 1)}, "Next")));
}

// O conteúdo da etapa (o lote 149): o quadro entra de lado e muda de altura com a mola.
function ComQuadro() {
  const [atual, setAtual] = useState(0);
  const conteudo = [h(Text, {key: 0, align: "center"}, "Name and e-mail."), h(Text, {key: 1, align: "center"}, "Street, number, city and state. The postcode fills in the rest."),
    h(Text, {key: 2, align: "center"}, "All set.")];
  return h(Stack, null,
    h(Stepper, {label: "Sign-up steps", items: PASSOS.map((label, n) => ({label, state: n < atual ? "done" : n === atual ? "active" : "default"}))}, conteudo[atual]),
    h(Cluster, {justify: "center"},
      h(Button, {appearance: "outline", disabled: atual === 0, onPress: () => setAtual(n => n - 1)}, "Back"),
      h(Button, {tone: "brand", disabled: atual === PASSOS.length - 1, onPress: () => setAtual(n => n + 1)}, "Next")));
}

export default {
  install: 'import {Stepper} from "@aurea-uds/native";',
  api: {
    items: "One entry per step: {label, state?, optional?, onPress?, disabled?}. state is default, active, done or error; the number comes from the position. With onPress the step is a button; disabled dims it and the tap does nothing.",
    label: "Accessible name of the whole list. Without it, the provider's stepperLabel sentence.",
    doneIcon: "The glyph of a done step, check by default. Register it, or pass false to show the number.",
    errorIcon: "The glyph of a step with an error, x-circle by default. Register it, or pass false to show the number.",
    orientation: "horizontal (default) or vertical. vertical puts one step under the other, for a narrow column: the dot on the start side, the label beside it, and the line running down between the dots.",
    variant: "default, path or bar — the same three as the web. path: a path you choose on, large dots on the card with the small shadow, the chosen one inverted, four per row on a narrow screen. bar: progress in parts, each step a part of the bar, green when done. In both the labels stay for the screen reader.",
    startContent: "path: the start end that does not tap, in the brand yellow. bar: the name before the bar.",
    endContent: "path: the end that does not tap. bar: the count after the bar, announced when it changes.",
    children: "The content of the current step (a form in several steps), the same as the web: under the steps, it comes in from the side you move to and the frame springs to the new height. Only with the default variant.",
  },
  examples: [
    {
      title: "Usage",
      description: "Progress through steps that happen in a fixed order. The active step is announced as selected — React Native has no \"current step\".",
      code: `<Stepper label="Sign-up steps" items={[
  {label: "Account", state: "done"},
  {label: "Profile", state: "active"},
  {label: "Review"},
]} />`,
      render: () => h("div", {style: largo}, h(Stepper, {label: "Sign-up steps", items: [
        {label: "Account", state: "done"}, {label: "Profile", state: "active"}, {label: "Review"}]})),
    },
    {
      title: "States",
      description: "default, active, done and error — the color and the glyph change, and the label is always written.",
      code: `<Stepper items={[
  {label: "Cart", state: "done"},
  {label: "Payment", state: "error", optional: "Card declined"},
  {label: "Shipping", state: "active"},
  {label: "Confirm", state: "default"},
]} />`,
      render: () => h("div", {style: largo}, h(Stepper, {items: [
        {label: "Cart", state: "done"}, {label: "Payment", state: "error", optional: "Card declined"},
        {label: "Shipping", state: "active"}, {label: "Confirm", state: "default"}]})),
    },
    {
      title: "Steps you can tap",
      description: "With onPress each step is a button. The screen keeps the current step; Back and Next change it too.",
      code: `const [current, setCurrent] = useState(1);

<Stepper label="Sign-up steps" items={steps.map((label, n) => ({
  label,
  state: n < current ? "done" : n === current ? "active" : "default",
  onPress: () => setCurrent(n),
}))} />
<Cluster>
  <Button appearance="outline" disabled={current === 0} onPress={() => setCurrent(n => n - 1)}>Back</Button>
  <Button tone="brand" disabled={current === steps.length - 1} onPress={() => setCurrent(n => n + 1)}>Next</Button>
</Cluster>`,
      render: () => h("div", {style: largo}, h(Andando)),
    },
    {
      title: "Disabled step",
      description: "disabled dims a step and the tap does nothing; the screen reader still reaches it and hears it as unavailable, like the disabled tab and the unavailable row of NavList.",
      code: `<Stepper label="Publishing" items={[
  {label: "Configure", state: "done", onPress: () => go(0)},
  {label: "Permissions", state: "active", onPress: () => go(1)},
  {label: "Review", onPress: () => go(2)},
  {label: "Publish", onPress: () => go(3), disabled: true},
]} />`,
      render: () => h("div", {style: largo}, h(Stepper, {label: "Publishing", items: [
        {label: "Configure", state: "done", onPress: () => {}}, {label: "Permissions", state: "active", onPress: () => {}},
        {label: "Review", onPress: () => {}}, {label: "Publish", onPress: () => {}, disabled: true}]})),
    },
    {
      title: "Glyphs and notes",
      description: "doneIcon and errorIcon change the glyphs, false shows the number; optional adds a muted note under the label.",
      code: `<Stepper doneIcon="check-circle" errorIcon="warning" items={[
  {label: "Upload", state: "done"},
  {label: "Check", state: "error"},
  {label: "Publish", optional: "Optional"},
]} />
<Stepper doneIcon={false} errorIcon={false} items={[
  {label: "Upload", state: "done"},
  {label: "Check", state: "error"},
  {label: "Publish"},
]} />`,
      render: () => h("div", {style: {...largo, display: "grid", gap: "var(--space-6)"}},
        h(Stepper, {doneIcon: "check-circle", errorIcon: "warning", items: [
          {label: "Upload", state: "done"}, {label: "Check", state: "error"}, {label: "Publish", optional: "Optional"}]}),
        h(Stepper, {doneIcon: false, errorIcon: false, items: [
          {label: "Upload", state: "done"}, {label: "Check", state: "error"}, {label: "Publish"}]})),
    },
    {
      title: "The content of each step",
      description: "children is the content of the current step, under the steps: it comes in from the side you move to, and the frame springs to the new height. Tap Next and Back.",
      code: `<Stepper label="Sign-up steps" items={items}>
  {step === 0 ? <Text>Your account</Text> : step === 1 ? <Text>Your address</Text> : <Text>Review and send</Text>}
</Stepper>`,
      render: () => h("div", {style: largo}, h(ComQuadro)),
    },
    {
      title: "Orientation",
      description: "horizontal (the default) puts the steps in a row; vertical puts one under the other, for a narrow column where a row does not fit. The line between the dots is yellow up to the current step.",
      code: `<Stepper label="Publish" orientation="horizontal" items={[
  {label: "Account", state: "done"},
  {label: "Content", state: "active"},
  {label: "Review"},
]} />
<Stepper label="Publish" orientation="vertical" items={[
  {label: "Account", state: "done"},
  {label: "Profile", state: "done"},
  {label: "Content", state: "active"},
  {label: "Schedule"},
  {label: "Review", optional: "Optional"},
]} />`,
      render: () => h("div", {style: {...largo, display: "grid", gap: "var(--space-6)"}},
        h(Stepper, {label: "Publish", orientation: "horizontal", items: [
          {label: "Account", state: "done"}, {label: "Content", state: "active"}, {label: "Review"}]}),
        h("div", {style: {width: "150px", justifySelf: "center"}}, h(Stepper, {label: "Publish", orientation: "vertical", items: [
          {label: "Account", state: "done"}, {label: "Profile", state: "done"}, {label: "Content", state: "active"},
          {label: "Schedule"}, {label: "Review", optional: "Optional"}]}))),
    },
    {
      title: "Default, path and bar",
      description: "variant=\"default\" is the row of numbered dots. variant=\"path\" is a path you choose on: large dots, the chosen one inverted, the two ends that do not tap. variant=\"bar\" is progress in parts: each step is a part of the bar, green when done, with the name before it and the count after it. The labels stay for the screen reader.",
      code: `<Stepper label="Plan" variant="default" items={[
  {label: "Basics", state: "done"},
  {label: "Practice", state: "active"},
  {label: "Review"},
]} />
<Stepper label="Plan" variant="path" startContent="Start" endContent="Goal" items={[
  {label: "Basics", state: "done", onPress: () => go(0)},
  {label: "Practice", state: "active", onPress: () => go(1)},
  {label: "Review", onPress: () => go(2)},
  {label: "Exam", onPress: () => go(3)},
]} />
<Stepper label="Course" variant="bar" startContent="Course" endContent="2 of 5" items={[
  {label: "Lesson 1", state: "done"},
  {label: "Lesson 2", state: "done"},
  {label: "Lesson 3", state: "active"},
  {label: "Lesson 4"},
  {label: "Lesson 5"},
]} />`,
      render: () => h("div", {style: {...largo, display: "grid", gap: "var(--space-6)"}},
        h(Stepper, {label: "Plan", variant: "default", items: [
          {label: "Basics", state: "done"}, {label: "Practice", state: "active"}, {label: "Review"}]}),
        h(Stepper, {label: "Plan", variant: "path", startContent: "Start", endContent: "Goal", items: [
          {label: "Basics", state: "done", onPress: () => {}}, {label: "Practice", state: "active", onPress: () => {}},
          {label: "Review", onPress: () => {}}, {label: "Exam", onPress: () => {}}]}),
        h(Stepper, {label: "Course", variant: "bar", startContent: "Course", endContent: "2 of 5", items: [
          {label: "Lesson 1", state: "done"}, {label: "Lesson 2", state: "done"}, {label: "Lesson 3", state: "active"},
          {label: "Lesson 4"}, {label: "Lesson 5"}]})),
    },
  ],
};
