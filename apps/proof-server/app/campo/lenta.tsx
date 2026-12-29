"use client";
// A peça do app que só chega depois (item 8b): um pedaço de JavaScript à parte, que o navegador busca na hora.
import {Input} from "@aurea-uds/react";

export default function Lenta(p: React.ComponentProps<typeof Input>) {
  return <Input data-lenta="" {...p}/>;
}
