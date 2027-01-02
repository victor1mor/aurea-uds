import { Linking } from "react-native";
export function abrirEndereco(href) {
    if (!href)
        return;
    if (!/^(https|mailto|tel):/i.test(href.trim())) {
        if (__DEV__)
            console.warn(`Aurea: href opens only https:, mailto: and tel:. Use onPress for ${href}`);
        return;
    }
    void Linking.openURL(href).catch((e) => { if (__DEV__)
        console.warn(`Aurea: could not open the address ${href}`, e); });
}
