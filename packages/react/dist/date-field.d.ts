import React from "react";
import { type Responsive } from "./pure.js";
import type { FieldSize } from "./markup.js";
interface Comum {
    /** A língua: a ordem das partes, os separadores e o nome de cada parte. Padrão: inglês (`en-US`), como o `DatePicker`. */
    locale?: string;
    disabled?: boolean;
    size?: Responsive<FieldSize>;
    /** Vai no formulário: a data como `aaaa-mm-dd`; a hora como `hh:mm` (o mesmo do `Input type="time"`). Vazio enquanto falta parte. */
    name?: string;
    id?: string;
    className?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
    /** O inválido: o campo fica vermelho como os outros (ADR-0094). Dentro de um `Field` com `error`, chega sozinho. */
    "aria-invalid"?: boolean | "true" | "false";
}
export interface DateFieldProps extends Comum {
    /** A data. Controlado: quem guarda é a tela. `null` = vazio. */
    value?: Date | null;
    defaultValue?: Date | null;
    /** Chamado com a data quando as três partes estão preenchidas, e com `null` quando alguma é apagada. */
    onChange?: (date: Date | null) => void;
}
/**
 * A data digitada por partes — dia, mês e ano, na ordem da língua. As setas sobem e descem a parte (e ela rola), os números
 * entram e o foco pula para a próxima parte quando a de agora está cheia. É a peça para quem SABE a data (nascimento,
 * vencimento); para escolher num calendário, o `DatePicker`.
 */
export declare function DateField(props: DateFieldProps): React.JSX.Element;
export interface TimeFieldProps extends Comum {
    /** A hora como `hh:mm` (24 horas), o mesmo valor do `Input type="time"`. Controlado. `null` = vazio. */
    value?: string | null;
    defaultValue?: string | null;
    /** Chamado com `hh:mm` quando a hora e o minuto estão preenchidos, e com `null` quando algum é apagado. */
    onChange?: (time: string | null) => void;
    /** Força o relógio de 12 horas (com AM/PM) ou o de 24. Padrão: o da língua. */
    hourCycle?: 12 | 24;
}
/**
 * A hora digitada por partes — hora e minuto (e o AM/PM quando a língua usa). As setas sobem e descem a parte: a hora
 * depois SOBE de baixo, a de antes DESCE de cima. Para escolher a hora num relógio do sistema, o `Input type="time"`.
 */
export declare function TimeField(props: TimeFieldProps): React.JSX.Element;
export {};
