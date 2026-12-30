// A SONDA DE TIPO do aviso (item 79, 30/12/2026). O `useToast` da web devolvia o tipo do motor, em que `type` é `string`:
// um tipo escrito errado ("sucess") compilava e o aviso saía sem cor nem ícone. Agora a lista é fechada. Provado contra o
// defeito: com o tipo de antes, as cinco diretivas sobram.
import {useToast, type AureaToastType} from "../../../packages/react/src/index.js";

export function Bons() {
  const aviso = useToast();
  const tipos: AureaToastType[] = ["info", "success", "warning", "danger"];
  for (const type of tipos) aviso.add({title: "Saved", type});
  // o que o `promise()` usa, e que a pele já desenha
  aviso.add({title: "Sending", type: "loading"});
  aviso.add({title: "Failed", type: "error"});
  aviso.add({title: "No type", timeout: 0, data: {id: 1}});
  aviso.update("a", {type: "success"});
  aviso.update("a", (antes) => ({title: antes.title, type: "danger"}));
  void aviso.promise(Promise.resolve(2), {
    loading: "Sending…",
    success: (n) => ({title: String(n * 2), type: "success"}),
    error: "Could not send",
  });
  aviso.close("a");
  return <ul>{aviso.toasts.map((t) => <li key={t.id}>{t.title} {t.type}</li>)}</ul>;
}

export function Errados() {
  const aviso = useToast();
  // @ts-expect-error — tipo que não existe
  aviso.add({title: "Saved", type: "sucess"});
  // @ts-expect-error — tipo que não existe
  aviso.update("a", {type: "sucess"});
  // @ts-expect-error — tipo que não existe
  aviso.update("a", () => ({type: "sucess"}));
  // @ts-expect-error — tipo que não existe
  void aviso.promise(Promise.resolve(2), {loading: "…", success: {title: "Ok", type: "sucess"}, error: "No"});
  // @ts-expect-error — tipo que não existe
  return aviso.toasts.filter((t) => t.type === "sucess").length;
}
