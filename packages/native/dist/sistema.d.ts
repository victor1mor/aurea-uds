import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
import { type AureaFieldSize } from "./inputs.js";
export interface DatePickerProps {
    /** `null` e `undefined` são o campo vazio (o `null` é o nome da web para "o app limpou"). */
    value?: Date | null;
    onChange?: (d: Date) => void;
    /** Padrão: a data de hoje, quando o diálogo abre sem valor. */
    mode?: "date" | "time";
    minimumDate?: Date;
    maximumDate?: Date;
    disabled?: boolean;
    size?: AureaFieldSize;
    /** Como a data vira texto no gatilho. Padrão: o formato do aparelho — a data, ou a hora e os minutos no `mode="time"`. */
    format?: (d: Date) => string;
    placeholder?: string;
    icon?: AureaIcon | false;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/**
 * O campo de data — **a nossa pele, o calendário DELES**.
 *
 * ⚠ **E isso é a decisão, não uma concessão.** A Aurea desenha o gatilho (mesma altura, mesma
 * borda e o mesmo raio do `Input`), e o que abre é o **diálogo do sistema**. Data é um controle
 * que o Android e o iOS fazem melhor e que a pessoa já sabe usar — reimplementá-lo daria um
 * calendário com a nossa cor e o comportamento errado em nove casos de borda (fuso, calendário
 * não gregoriano, entrada por teclado, TalkBack).
 *
 * ⚠ **As duas plataformas têm APIs DIFERENTES**, e isso não é detalhe de implementação — é o que
 * o componente existe para esconder:
 *
 *     Android  ->  `DateTimePickerAndroid.open({...})`  IMPERATIVO, o diálogo é do sistema
 *     iOS      ->  `<RNDateTimePicker>`                 DECLARATIVO, vira um nó na árvore
 *
 * Um app que não soubesse disso escreveria o caminho do Android e veria nada acontecer no iPhone.
 */
export declare function DatePicker({ value: doApp, onChange, mode, minimumDate, maximumDate, disabled, size, format, placeholder, icon, style, testID, }: DatePickerProps): React.JSX.Element;
export type AureaPhoto = {
    uri: string;
    width?: number;
    height?: number;
    /**
     * Quando a foto foi TIRADA, lida do EXIF (R-23). Só vem com a prop `exif`, e fica vazia quando
     * a foto não traz a data — a que passou por um aplicativo de mensagens, por exemplo, perde o EXIF no caminho.
     */
    takenAt?: Date;
};
export interface PhotoInputProps {
    value?: AureaPhoto[];
    onChange?: (fotos: AureaPhoto[]) => void;
    /** Quantas fotos cabem. Padrão: 1 — o plano do consumidor pede um anexo por lançamento. */
    max?: number;
    /**
     * De onde vem a foto. Padrão `camera`, que é o que o plano do consumidor pede.
     * `library` abre a galeria; quem quiser os dois desenha dois gatilhos.
     */
    source?: "camera" | "library";
    disabled?: boolean;
    /** Levar às configurações do app quando a pessoa negou e o sistema não pergunta mais. */
    offerSettings?: boolean;
    /** Avisado quando a permissão foi negada — o app pode querer contar uma história própria. */
    onPermissionDenied?: () => void;
    /**
     * Lê do EXIF a data em que a foto foi tirada e a entrega em `takenAt` (R-23). Desligado por
     * padrão: ler o EXIF custa (no iPhone, a foto que está no iCloud desce inteira) e o app só
     * paga quando precisa. Da galeria, é o que põe na ordem certa a foto que sobe dias depois.
     */
    exif?: boolean;
    addIcon?: AureaIcon | false;
    removeIcon?: AureaIcon;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function PhotoInput({ value, onChange, max, source, disabled, offerSettings, onPermissionDenied, exif, addIcon, removeIcon, style, testID, }: PhotoInputProps): React.JSX.Element;
