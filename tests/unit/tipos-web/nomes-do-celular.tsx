// A SONDA DE TIPO do item 74 (30/12/2026): o que se escreve no nativo compila na web, e o nome que a web já tinha continua.
// Provado contra o defeito: com o tipo de antes, o `tsc` recusa cada uma destas linhas.
import {Avatar, Heading, Image, NavList, Paragraph, Text, useToast} from "../../../packages/react/src/index.js";

export function ComoNoCelular() {
  const aviso = useToast();
  aviso.add({title: "Saved", duration: 0});
  aviso.update("a", {duration: 2000});
  aviso.update("a", (antes) => ({title: antes.title, duration: 0}));
  void aviso.promise(Promise.resolve(2), {loading: {title: "Sending", duration: 0}, success: (n) => ({title: String(n * 2), duration: 0}), error: "No"});
  return (
    <>
      <Heading type="h2">Reports</Heading>
      <Paragraph type="body-sm">Two files</Paragraph>
      <Text weight={700}>Total</Text>
      <Avatar source="/ana.png" alt="Ana" />
      <Image source="/capa.png" sourceDark="/capa-escura.png" alt="Cover" />
      <NavList items={[{id: "a", label: "Ana", avatar: {source: "/ana.png"}}]} />
    </>
  );
}

export function ComoAntesNaWeb() {
  const aviso = useToast();
  aviso.add({title: "Saved", timeout: 0});
  return (
    <>
      <Heading level={2}>Reports</Heading>
      <Paragraph size="sm">Two files</Paragraph>
      <Text weight="bold">Total</Text>
      <Avatar src="/ana.png" alt="Ana" />
      <Image src="/capa.png" srcDark="/capa-escura.png" alt="Cover" />
      {/* @ts-expect-error — o peso é da lista fechada */}
      <Text weight={300}>Thin</Text>
      {/* @ts-expect-error — o nível vai de 1 a 6 */}
      <Heading type="h7">No</Heading>
    </>
  );
}
