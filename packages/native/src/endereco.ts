// O endereço que uma peça abre (`href`), num lugar só: o menu, o `Header`, o `Button` e o `IconButton`.
import {Linking} from "react-native";

/**
 * Abre o endereço pelo `Linking`. Só `https:`, `mailto:` e `tel:` (a D5 da auditoria externa): o endereço pode ter vindo de
 * dado, e os outros esquemas abrem app ou roda código. Para outro esquema, o app usa o `onPress`. O que não abre avisa só
 * quem desenvolve.
 */
export function abrirEndereco(href: string | undefined) {
  if (!href) return;
  if (!/^(https|mailto|tel):/i.test(href.trim())) {
    if (__DEV__) console.warn(`Aurea: o href abre só https:, mailto: e tel:. Use o onPress para ${href}`);
    return;
  }
  void Linking.openURL(href).catch((e) => { if (__DEV__) console.warn(`Aurea: não abriu o endereço ${href}`, e); });
}
