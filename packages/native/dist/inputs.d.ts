import * as React from "react";
import { TextInput, type KeyboardTypeOptions, type PressableProps, type StyleProp, type TextInputProps, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import { type AureaFilaJustify } from "./rolagem.js";
import { type AureaIconRegistry, type AureaIcon } from "./icon.js";
import type { AureaTokens } from "./tokens.js";
export type AureaFieldSize = "sm" | "md" | "lg";
export declare const alturaDoTamanho: (t: AureaTokens, s: AureaFieldSize) => number;
export declare const respiroDoTamanho: (t: AureaTokens, s: AureaFieldSize) => number;
export declare const respiroDoGatilho: (t: AureaTokens, s: AureaFieldSize) => number;
type ContextoDeCampo = {
    label?: string;
    hint?: string;
    invalido: boolean;
    disabled?: boolean;
    size: AureaFieldSize;
};
/** O que os controles leem do `Field` acima deles. Público porque um controle novo vai precisar. */
export declare function useCampo(): ContextoDeCampo | null;
interface ContextoDeGrupo {
    size: AureaFieldSize;
    disabled: boolean;
    /** O campo avisa o grupo quando ganha e perde o foco — no RN não existe `:focus-within`. */
    aoFocar: (v: boolean) => void;
}
/** O grupo em volta do campo, quando existe um. `null` quando o campo está sozinho. */
export declare function useGrupoDeCampo(): ContextoDeGrupo | null;
export interface FieldProps extends ViewProps {
    label?: string;
    hint?: React.ReactNode;
    /** Texto de erro. **Presente = o campo está inválido**, e o controle sabe disso pelo contexto. */
    error?: React.ReactNode;
    disabled?: boolean;
    size?: AureaFieldSize;
    /**
     * Obrigatório (14/11/2026, o "Input do nativo (b)" — a web já tinha): o asterisco no rótulo, na cor da frase de erro,
     * como na web. ⚠ O asterisco é desenho: no aparelho não existe o estado "obrigatório" para o leitor de tela (o
     * React Native não tem o `aria-required` nem um `accessibilityState` para isso), como na referência do celular.
     */
    required?: boolean;
    children?: React.ReactNode;
}
/**
 * Rótulo, controle, dica e erro — na ordem, com o respiro do CSS.
 *
 * ```tsx
 * <Field label="Quilometragem" hint="Só números" error={erro}>
 *   <Input keyboardType="numeric" value={km} onChangeText={setKm} />
 * </Field>
 * ```
 *
 * ⚠ **O `error` não é só um texto vermelho:** ele marca o controle como inválido para o leitor de
 * tela e vira a dica que ele anuncia. Um campo que fica vermelho e não diz nada é um campo que só
 * quem enxerga sabe que está errado.
 *
 * ⚠ **Não há `orientation="horizontal"`.** Na web ela põe rótulo e controle lado a lado numa
 * grade de `12rem`; num telefone de 360dp isso deixa o controle com menos de metade da largura.
 * Volta quando houver alvo de tela larga — tablet é outro lote.
 */
export declare function Field({ label, hint, error, disabled, size, required, children, style, ...rest }: FieldProps): React.JSX.Element;
export interface LabelProps extends ViewProps {
    children?: React.ReactNode;
    /** O que vai à direita — contagem de caracteres, "opcional". */
    trailing?: React.ReactNode;
}
/**
 * O rótulo.
 *
 * ⚠ **Ele NÃO nomeia o controle sozinho**, ao contrário do `<label for>` da web — no RN um texto
 * ao lado é só um texto. Quem nomeia é o `accessibilityLabel` do controle, e é o `Field` que o
 * entrega. Um `Label` solto é decoração; use-o dentro de um `Field`.
 */
export declare function Label({ children, trailing, style, ...rest }: LabelProps): React.JSX.Element;
/**
 * ⚠ **O `Input` HERDA do `TextInput`, e isso é conserto de defeito publicado na `0.8.2`.**
 *
 * Até ali a interface listava catorze props e o componente desestruturava as catorze **sem
 * `...rest`**: tudo o que não estivesse na lista era **descartado em silêncio**. O app achou na
 * tela de entrar, e o efeito não aparece na tela — aparece no uso: sem `autoComplete` e
 * `textContentType` o gerenciador de senhas não reconhece os campos; sem `autoCorrect` o teclado
 * "corrige" o e-mail; sem `returnKeyType`/`onSubmitEditing` o botão "próximo" não pula para a
 * senha; e sem `ref` não há como focar o campo por código.
 *
 * ⚠ **Era pior do que parece:** o `PasswordField` repassa `...rest` ao `Input` — e o `Input`
 * jogava fora. Duas camadas concordando em perder a prop.
 *
 * O que continua sendo da Aurea está no `Omit` abaixo, e a razão de cada um está ao lado.
 */
export interface InputProps extends Omit<TextInputProps, "style" | "editable" | "placeholderTextColor" | "onBlur" | "onFocus" | "accessibilityLabel" | "accessibilityHint" | "accessibilityState"> {
    /**
     * O nó do `TextInput` lá dentro — para focar por código (`ref.current?.focus()`), que é como
     * o "próximo" do teclado pula de um campo para o outro.
     *
     * Chega por PROPS e atravessa no `...rest`: é o padrão do React 19, sem `forwardRef`, o mesmo
     * que o `layout.tsx` já documenta. **Faltava na `0.8.2`** — não havia como focar campo nenhum.
     */
    ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
    value?: string;
    defaultValue?: string;
    onChangeText?: (v: string) => void;
    placeholder?: string;
    disabled?: boolean;
    size?: AureaFieldSize;
    /**
     * O teclado que sobe. **O plano do consumidor pede `numeric` nos campos de medida e moeda**, e
     * é a prop que faz a diferença entre digitar 12,4 em dois toques ou em oito.
     *
     * ⚠ **Teclado não é formato, e esta prop resolve só a metade fácil** — foi a segunda lacuna
     * que o consumidor mediu. Moeda, medida decimal e contador são o `NumberField` (Lote 7,
     * `numero.tsx`), que formata no blur e devolve `number`. Este campo continua devolvendo texto.
     */
    keyboardType?: KeyboardTypeOptions;
    secureTextEntry?: boolean;
    autoCapitalize?: "none" | "sentences" | "words" | "characters";
    /**
     * Normaliza o texto **quando o foco sai** — placa, documento, telefone.
     *
     * ⚠ **A Aurea entrega o MOMENTO, não o formato**, e isso é a [ADR-0024] inteira: formatar
     * enquanto se digita é o defeito que um design system público publicou com reprovação WCAG registrada e que uma
     * das bibliotecas de referência abandonou. O formato é conhecimento de DOMÍNIO — a Aurea não sabe o que é um
     * documento válido em lugar nenhum, e uma tabela de formatos por país dentro de uma biblioteca
     * de interface envelhece sem ninguém perceber.
     *
     *     <Input value={placa} onChangeText={setPlaca} formatOnBlur={(v) => v.toUpperCase()} />
     *
     * ⚠ **Exige o campo CONTROLADO** (`value` + `onChangeText`), e a diferença com a web é honesta:
     * lá o componente escreve em `e.currentTarget.value` e o `<input>` não controlado obedece. Aqui
     * o texto do `TextInput` não controlado vive dentro do nó nativo, e escrevê-lo de fora exigiria
     * `setNativeProps` — API que a Nova Arquitetura desencoraja. Então o que sai daqui é o valor
     * formatado por `onChangeText`; quem guarda o estado desenha.
     *
     * Para MOEDA e MEDIDA não use isto: use o `NumberField`, que já faz a conta e devolve `number`.
     */
    formatOnBlur?: (value: string) => string;
    onBlur?: () => void;
    onFocus?: () => void;
    /** Várias linhas. É o que o `Textarea` liga — raramente se põe à mão. */
    multiline?: boolean;
    /**
     * O jeito do campo (14/11/2026, o "Input do nativo (a)" — o mesmo nome e os mesmos valores da web): `secondary` é o
     * campo no cinza do `secondary`, sem a sombra, para pôr sobre um cartão. O padrão, `primary`, não muda (e continua
     * escolhendo sozinho o fundo pela superfície, ADR-0078).
     */
    variant?: "primary" | "secondary";
    /**
     * Inválido no próprio campo (14/11/2026, o "Input do nativo (c)"): `false` desmente o `Field` com erro em volta (o
     * campo que está certo dentro de um grupo com erro); `true` marca sem `Field`. Sem a prop, vale o do `Field`.
     */
    invalid?: boolean;
    style?: StyleProp<TextStyle>;
    testID?: string;
}
/**
 * O campo de uma linha.
 *
 * ⚠ **`:hover` não atravessa, e não é lacuna.** A web clareia a borda no ponteiro
 * (`aurea.css:686`); **não há ponteiro no telefone**. O foco continua existindo e é o que marca o
 * campo ativo.
 */
export declare function Input({ value, defaultValue, onChangeText, placeholder, disabled, size, keyboardType, secureTextEntry, autoCapitalize, formatOnBlur, onBlur, onFocus, multiline, variant, invalid, style, testID, ...rest }: InputProps): React.JSX.Element;
export interface TextareaProps extends Omit<InputProps, "multiline" | "secureTextEntry"> {
    /** Linhas visíveis. Vira altura mínima, porque no RN não há `rows`. */
    rows?: number;
}
/** A caixa alta. Mesmo campo, `multiline`, raio LG e altura mínima de 128 (a da referência, 0.32.0). */
export declare function Textarea({ rows, size, style, ...rest }: TextareaProps): React.JSX.Element;
interface ControleProps {
    label?: React.ReactNode;
    description?: React.ReactNode;
    checked?: boolean;
    onChange?: (v: boolean) => void;
    disabled?: boolean;
    size?: AureaFieldSize;
    style?: StyleProp<ViewStyle>;
    testID?: string;
    /**
     * Onde a marca fica na altura do texto — E5, 25/09/2026. `start` (o padrão desde o lote 139) põe o meio da marca no meio
     * da PRIMEIRA linha do rótulo, como a web; `center` a põe no meio do bloco inteiro. Só muda com texto de mais de uma
     * linha. Era `center` por padrão; o Victor escolheu olhando a bancada, pela maioria das referências (no alto: a caixa em
     * 9 de 13, o rádio em 8 de 13, a chave em 8 de 11) — *"No alto, nos dois"*, 03/12/2026.
     */
    align?: "center" | "start";
    /**
     * O nome para quem usa leitor de tela, quando ele NÃO deve aparecer escrito no controle.
     *
     * É o caso de uma linha de `NavList`: o nome já está na linha, então repeti-lo no `label` o
     * escreveria duas vezes — e omitir os dois deixaria o controle **MUDO** para o leitor de tela.
     * Ele vence o `label` quando os dois vêm.
     */
    accessibilityLabel?: string;
}
export interface InputGroupProps extends ViewProps {
    /** O degrau do sistema. Cai no `Field` em volta quando não vem, como no `Input`. */
    size?: AureaFieldSize;
    disabled?: boolean;
    testID?: string;
}
/**
 * A caixa de campo que aceita coisas dentro — glifo na frente, botão atrás, os dois.
 *
 *     <InputGroup>
 *       <InputGroupAddon><Icon name="envelope-simple" size="sm" /></InputGroupAddon>
 *       <Input value={email} onChangeText={setEmail} keyboardType="email-address" />
 *     </InputGroup>
 *
 * ⚠ **O `Input` lá dentro para de desenhar a própria caixa** — quem desenha borda, fundo, altura,
 * foco e inválido passa a ser o grupo. Isso é automático: o campo enxerga o grupo por contexto.
 */
export declare function InputGroup({ size, disabled, children, style, testID, ...rest }: InputGroupProps): React.JSX.Element;
export interface InputGroupAddonProps extends ViewProps {
    testID?: string;
}
/**
 * Um encaixe dentro do `InputGroup`. **A posição é a do JSX** — antes do campo fica na frente,
 * depois fica atrás. Não há prop de lado, e o porquê está no bloco do grupo lá em cima.
 */
export declare function InputGroupAddon({ children, style, testID, ...rest }: InputGroupAddonProps): React.JSX.Element;
/**
 * O campo de senha, com o botão que mostra e esconde.
 *
 *     <Field label="Senha"><PasswordField value={senha} onChangeText={setSenha} /></Field>
 *
 * ⚠ **`secureTextEntry` não entra**: um campo de senha que aceitasse essa prop deixaria de ser
 * um. É a mesma razão pela qual o `type` não atravessa no `PasswordField` da web.
 *
 * ⚠ **O rótulo do botão é o anúncio do estado** — ele troca entre "Mostrar senha" e "Ocultar
 * senha". Não há estado de pressionado junto, e isso é decisão copiada da web: com os dois, o
 * leitor de tela lê a mesma informação duas vezes.
 *
 * ⚠ **`autoCapitalize` nasce em `none`.** No Android o teclado maiúsculiza a primeira letra por
 * padrão, e numa senha isso é o erro de digitação mais caro que existe: o campo está escondido,
 * então ninguém vê o que deu errado.
 */
export interface PasswordFieldProps extends Omit<InputProps, "secureTextEntry" | "multiline" | "keyboardType" | "variant" | "invalid"> {
    /** Começa visível. Padrão: escondida. */
    defaultVisible?: boolean;
    /**
     * Controlado: a senha à vista (`true`) ou escondida. Quando presente, manda, e o olho só chama `onVisibleChange` — o
     * "mostrar as duas" que abre a senha e a confirmação juntas. O mesmo nome e o mesmo jeito da web (o AUD-1, grupo 6 —
     * 27/11/2026). Sem ele, o `defaultVisible` semeia como sempre.
     */
    visible?: boolean;
    /** Chamado com o novo valor quando a pessoa toca no olho — nos dois modos. */
    onVisibleChange?: (visible: boolean) => void;
    /**
     * Um desenho na FRENTE do campo — o cadeado, quase sempre.
     *
     * ⚠ **Faltava na `0.8.2`, e a falta era de desenho meu:** o `PasswordField` monta o grupo por
     * dentro, então não havia onde encaixar nada antes do campo. Quem quisesse um cadeado teria de
     * desmontar a peça e remontar à mão, perdendo o olho, o rótulo que anuncia o estado e o
     * `autoCapitalize` que nasce em `none`.
     *
     *     <PasswordField leading={<Icon name="lock" size="sm" />} … />
     */
    leading?: React.ReactNode;
    /**
     * O registro de glifos, quando o do `AureaProvider` não tem o que este componente usa.
     *
     * 🔴 **ELE PRECISA DO ÍCONE `eye`, e isto não estava escrito em lugar nenhum — defeito da
     * `0.8.2`:** se faltar no registro, **o botão fica invisível** e o aviso sai só em
     * desenvolvimento: em produção a pessoa simplesmente não consegue ver a senha que digitou, sem
     * nada na tela explicando. Desde a 0.99.0 (o lote 135) o risco do "esconder" é desenhado pela
     * Aurea por cima do olho; o `eye-slash` não é mais usado.
     *
     *     import Olho from "@aurea-uds/native/icons/eye";
     *     const ICONES = criarRegistroDeIcones({eye: Olho});
     *     // no provider, junto dos outros — ou aqui: <PasswordField icons={ICONES} />
     */
    icons?: AureaIconRegistry;
}
export declare function PasswordField({ defaultVisible, visible, onVisibleChange, size, disabled, autoCapitalize, leading, icons, testID, style, ...rest }: PasswordFieldProps): React.JSX.Element;
export type CheckboxProps = ControleProps & {
    /**
     * `pill` (o lote 139 — o mesmo nome da web, o site B): a cápsula em volta é o alvo inteiro — 44 com a caixa de 24, ou,
     * com `size` `sm`/`md`, 36 com a caixa de 20; o fundo `--fill-2` (sem linha) e o nome em 600. Sem ela, a caixa de sempre.
     */
    variant?: "default" | "pill";
    /** `success` (só com `pill`, como na web): a marcada é "feito" — a cápsula no fundo do selo de sucesso (`successBg`), a letra e a caixa no verde. */
    tone?: "success";
};
export type RadioProps = ControleProps;
/** A caixa que marca. `accessibilityRole="checkbox"` + `state.checked`. */
export declare function Checkbox(p: CheckboxProps): React.JSX.Element;
/**
 * O círculo que escolhe **um de vários**.
 *
 * ⚠ **Não há prop `name`.** Na web ela agrupa os rádios pelo DOM; aqui o agrupamento é do
 * estado do app — quem sabe qual está escolhido é o `useState` da tela, e `checked` sai dele.
 */
export declare function Radio(p: RadioProps): React.JSX.Element;
/** De que lado da linha a marca fica: `end` (padrão, como o exemplo da referência) ou `start`. `none` (o lote 139 — o mesmo
 *  nome da web) tira a marca, só no `card`, em que o cartão inteiro já mostra a escolha; na lista, vale o `end`. */
export type AureaRadioIndicatorPlacement = "start" | "end" | "none";
/**
 * O jeito dos itens (CHK-01, 06/10/2026): `list` (padrão) é a linha de sempre; `card` faz de cada
 * item um CARTÃO inteiro tocável — o cartão de escolha.
 */
export type AureaRadioGroupVariant = "list" | "card";
export interface RadioGroupProps extends ViewProps {
    /** O valor do item escolhido. Controlado: quem guarda é a tela. */
    value?: string;
    onValueChange?: (value: string) => void;
    /** Desliga o grupo inteiro. */
    disabled?: boolean;
    /** Pinta o grupo de erro (marca e rótulo na cor de perigo), como o estado inválido da referência. */
    invalid?: boolean;
    /** O nome do grupo para quem usa leitor de tela ("Forma de entrega"). */
    label?: string;
    /** `vertical` (padrão) ou `horizontal`, como a referência. */
    orientation?: "vertical" | "horizontal";
    /**
     * De que lado fica a marca, em todos os itens: `end` (padrão) ou `start`. A referência decide isso
     * pela ORDEM dos filhos do item (`<Radio />` antes ou depois do texto); aqui o texto é prop, então
     * o lado vira uma lista fechada de duas opções, com o nome que a referência usa para posição.
     */
    indicatorPlacement?: AureaRadioIndicatorPlacement;
    /**
     * `card` faz de cada item um cartão de escolha (CHK-01, 06/10/2026): o cartão INTEIRO é a opção,
     * com o papel de rádio para o leitor de tela. A pele é a do `Card` — o cartão comum, e o cartão
     * escolhido (`variant="selected"`) no item marcado. É como a referência monta essa peça (o exemplo
     * de `RadioGroup.Item` com uma superfície dentro); outra referência tem uma peça própria para isso.
     */
    variant?: AureaRadioGroupVariant;
    children?: React.ReactNode;
}
export interface RadioGroupItemProps extends Omit<PressableProps, "children" | "style" | "disabled"> {
    /** O valor que este item escreve no grupo quando é tocado. */
    value: string;
    label?: React.ReactNode;
    description?: React.ReactNode;
    /** Desliga só este item. */
    disabled?: boolean;
    /** Erro só neste item. */
    invalid?: boolean;
    /** O lado da marca só neste item; sem ele, vale o do grupo. */
    indicatorPlacement?: AureaRadioIndicatorPlacement;
    /**
     * Um ícone antes do texto (R-19, 01/10/2026). A referência não tem esta prop: no `RadioGroup.Item`
     * dela o ícone entra como mais um filho, e a Aurea traduz filho livre em nome de ícone, como em
     * todo o resto. Tamanho `iconLg` (24, o mesmo da marca; a referência usa 22 nos ícones de lista, que
     * não existe aqui — escolha do Victor), vão de 12 até o texto. Na opção escolhida sai a forma
     * cheia (ADR-0053), se o registro a tiver.
     */
    icon?: AureaIcon;
    /**
     * Conteúdo a mais, embaixo da descrição (CHK-01) — no cartão de escolha, o preço e a lista do
     * que o plano inclui. É texto para LER: o item inteiro já é o alvo do toque, e um botão aqui
     * dentro sumiria para o VoiceOver (a regra do `check 43`). O leitor de tela lê o `label` e a
     * `description`; o que este conteúdo diz de essencial vai no `accessibilityLabel` do item.
     */
    children?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
}
declare function RaizDoGrupoDeRadio({ value, onValueChange, disabled, invalid, label, orientation, indicatorPlacement, variant, style, children, ...rest }: RadioGroupProps): React.JSX.Element;
declare function ItemDoGrupoDeRadio({ value, label, description, disabled, invalid, indicatorPlacement, icon, style, accessibilityLabel, children, ...rest }: RadioGroupItemProps): React.JSX.Element;
/**
 * Um conjunto de opções em que só uma fica escolhida — o `RadioGroup` da referência.
 *
 *     <RadioGroup label="Forma de entrega" value={entrega} onValueChange={setEntrega}>
 *       <RadioGroup.Item value="normal" label="Normal" description="Em 5 a 7 dias úteis" />
 *       <Separator />
 *       <RadioGroup.Item value="expressa" label="Expressa" description="Em 2 a 3 dias úteis" />
 *     </RadioGroup>
 *
 * Os filhos são livres: entre os itens cabe um `Separator`, e o grupo inteiro cabe num `Card`,
 * como no exemplo da referência. Tocar no item já escolhido não muda nada. Com
 * `indicatorPlacement="start"` a marca vai para o início da linha.
 */
export declare const RadioGroup: typeof RaizDoGrupoDeRadio & {
    Item: typeof ItemDoGrupoDeRadio;
};
/**
 * ⚠ **Ele TIRAVA a `description`, e passou a aceitá-la em 17/09/2026** — pedido do consumidor
 * (uma linha de explicação embaixo de "Desbloqueio por digital", no Perfil).
 *
 * ⚠ **E isto é uma frente em que o nativo vai ADIANTE da web, não atrás — declarado, não
 * escondido.** Medido em `packages/react/src/markup.tsx`: lá o `Checkbox` tem `description`, o
 * `Radio` **não**, e o `Switch` **não**. Aqui os três têm. A dívida passa a ser da web, e quem
 * mexer nela deve fechar a diferença em vez de reabrir esta.
 */
export interface SwitchProps extends ControleProps {
    /**
     * O mesmo aviso do `onChange` (verdadeiro/falso), com o nome que o `Switch` da web também tem desde a 0.81.0 (DOC-11)
     * — o do item de marcar do menu, nos dois alvos. Com os dois, os dois rodam, o `onCheckedChange` primeiro.
     */
    onCheckedChange?: (checked: boolean) => void;
}
/**
 * O interruptor.
 *
 * ⚠ **NÃO é o `Switch` do React Native**, pela mesma razão que o `Spinner` não é o
 * `ActivityIndicator`: aquele desenha o interruptor do sistema no Android e o do iOS no iOS —
 * duas aparências que o `CLAUDE.md` proíbe em voz alta. As medidas são as do interruptor da
 * referência (0.32.0): trilho de 48 × 24 e bolinha em cápsula de 28 × 20, a 2 da borda.
 *
 * ⚠ **E ele respeita "menos movimento"**: com a preferência ligada, o polegar salta em vez de
 * deslizar. O estado continua o mesmo — o que some é a animação, não a informação.
 */
export declare function Switch({ label, description, checked, onChange, onCheckedChange, disabled, size, style, testID, accessibilityLabel, align, }: SwitchProps): React.JSX.Element;
export interface SegmentedControlProps extends ViewProps {
    /**
     * `disabled` no item (o AUD-1, parte 4 — 22/11/2026): só aquele segmento fica indisponível, apagado e sem escolha, e o leitor
     * de tela o ouve como indisponível — como a aba do `Tabs` e o segmento da web. O `disabled` do controle continua apagando todos.
     */
    items: Array<{
        value: string;
        label: React.ReactNode;
        disabled?: boolean;
        /** O desenho antes do nome (o lote 139 — o mesmo nome da web): 16, a 8 do nome; o escolhido troca para a forma cheia. */
        icon?: AureaIcon;
        /** O SELO depois do nome (o lote 148 — a chave de plano: "Economize 20%"), o mesmo nome da web. Escolhido, o selo ganha o
         *  tom de sucesso e o texto troca para o `selectedBadge`, só nas letras que mudam. */
        badge?: string;
        /** O texto do selo com o segmento escolhido ("Você economiza R$ 48"). Sem ele, o mesmo `badge`. */
        selectedBadge?: string;
        /** O PREÇO QUE ROLA (o lote 148, o mesmo nome da web): os algarismos do selo giram até o valor novo quando o texto dele
         *  muda — o rolo do número do `KPI`, em vez de as letras trocarem. Com menos movimento, de uma vez. */
        rollingBadge?: boolean;
    }>;
    value?: string;
    onChange?: (v: string) => void;
    /** Nome do grupo para o leitor de tela. */
    label?: string;
    /**
     * A altura (o lote 139 — os nomes e a conta da web): a cápsula na altura do controle do degrau — `sm`, `md` (o padrão),
     * `lg`, `xl` — e `2xl`, o segmento de 48 com o ícone de 20 e a letra 16.
     */
    size?: "sm" | "md" | "lg" | "xl" | "2xl";
    /** A chave QUEBRA a linha quando não cabe (o lote 139 — o nome da web), em vez de rolar; o trilho ganha o canto do cartão. */
    wrap?: boolean;
    /** `vertical` (o lote 139 — o nome da web): em pé, cada segmento na largura toda, com o canto do cartão. */
    orientation?: "horizontal" | "vertical";
    disabled?: boolean;
    /** Onde o controle fica quando cabe na linha: `start` (padrão), `center` ou `end` (E3). */
    justify?: AureaFilaJustify;
    /**
     * Ocupa a linha inteira, repartindo a sobra entre os segmentos — como na referência (A5,
     * 06/10/2026). Nenhum segmento fica menor que o rótulo: quando as opções não cabem, o controle
     * rola, como sem a prop. Com `fullWidth`, o `justify` não tem efeito.
     */
    fullWidth?: boolean;
    /**
     * A cor do segmento aceso (ADR-0084, 27/10/2026), em seis estilos aprovados pelo Victor em 26/10/2026, os mesmos da web:
     * `current` (a cápsula amarela de sempre — o padrão), `neutral` (a cápsula branca com sombra), `contrast` (o grafite),
     * `brand` (o amarelo), `ring` (a cápsula neutra com o aro amarelo) e `dot` (a cápsula neutra com o ponto amarelo antes
     * do nome — o lugar do ponto fica reservado em todos, para a largura não pular quando a escolha muda). E `emphasis` (o
     * site B, 02/11/2026): a cápsula branca com sombra e a letra do destaque — o amarelo no escuro, o texto no claro.
     */
    selectedStyle?: AureaSegmentedControlSelectedStyle;
}
/** Os seis estilos do segmento aceso (ADR-0084). */
export type AureaSegmentedControlSelectedStyle = "current" | "neutral" | "contrast" | "brand" | "ring" | "dot" | "emphasis";
/**
 * Um de poucos, lado a lado.
 *
 * É um dos **dois** componentes deste lote que declaram motor Base UI na web
 * (`@base-ui/react/radio-group`), e o que o motor entrega lá são as **setas do teclado**. **Não
 * há teclado aqui**, então o que resta é o que já se faz à mão: papel de grupo de rádio, um
 * `radio` por segmento, e o estado `selected` em quem está escolhido.
 */
export declare function SegmentedControl({ items, value, onChange, label, disabled, justify, fullWidth, selectedStyle, size, wrap, orientation, style, ...rest }: SegmentedControlProps): React.JSX.Element;
/**
 * O indicador da opção escolhida, nas listas do `Select` e do `Combobox` (0.32.0): o da referência
 * — a caixa de 20 com o `check` de 16 — e o mesmo glifo da coluna `.combobox-check` da web. A cor
 * é a do destaque (`primaryEmphasis`): o amarelo no escuro e, desde a ADR-0076, o azul no claro. Sai do
 * arquivo, não do pacote — e é função, não componente, para não contar como peça nova. ⚠ Pede o
 * `check` no registro de ícones do app; sem ele, o aviso de desenvolvimento do `Icon` diz o import.
 */
export declare const indicadorDaEscolhida: (t: AureaTokens) => React.JSX.Element;
export interface SelectProps {
    items: Array<{
        value: string;
        label: string;
        disabled?: boolean;
    }>;
    value?: string;
    onChange?: (v: string) => void;
    placeholder?: string;
    disabled?: boolean;
    size?: AureaFieldSize;
    /** O glifo da seta. Registre-o, ou passe `false`. */
    chevron?: AureaIcon | false;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/**
 * A escolha de um de muitos.
 *
 * ⚠ **Não existe `<select>` no React Native**, e é aqui que a §5.2.4 acertou a previsão: *"decisão
 * de motor nova, componente a componente, sobre `Modal`/`Pressable`/`AccessibilityInfo` do próprio
 * RN"*. O gatilho parece o `.input` da web (mesma altura, mesma borda, a mesma seta à direita); a
 * lista é uma folha que sobe de baixo, que é o idioma do telefone — um menu suspenso do tamanho de
 * um `<select>` de desktop seria intocável com o polegar.
 *
 * ⚠ **O papel é `button` e não `combobox`.** `combobox` promete um campo em que se DIGITA para
 * filtrar; isto só abre uma lista. Prometer o que não se faz é o mesmo defeito do `tablist` no
 * Lote 3.
 *
 * ⚠ **Quem DIGITA para filtrar é o `Combobox`** (Lote 7, `busca.tsx`), e ele nasceu desta
 * lacuna — o consumidor bateu nela no cadastro. **A escolha entre os dois é de tamanho de
 * lista, e a linha é dura:** este monta todos os itens num `ScrollView` (abaixo), o que serve
 * para unidades, estados e tipos; um catálogo de milhares de linhas aqui não fica lento, trava.
 * O `Combobox` usa `FlatList` e aceita busca remota.
 */
export declare function Select({ items, value, onChange, placeholder, disabled, size, chevron, style, testID, }: SelectProps): React.JSX.Element;
export interface FormProps extends ViewProps {
    children?: React.ReactNode;
}
/**
 * A pilha de campos, com o respiro do `--space-5`.
 *
 * ⚠ **Ele é MUITO menos do que o `Form` da web, e de propósito.** Lá ele é `@base-ui/react`: mapa
 * de erros por nome de campo, submissão nativa do `<form>`, validação do navegador. **Nada disso
 * existe no React Native** — não há `<form>`, não há `submit`, não há validação de plataforma. O
 * que sobra é o espaçamento, e o `Field` já leva o erro de cada campo pelo `error`.
 *
 * Fingir a API da web aqui criaria um `onSubmit` que nada dispara e um `errors` que ninguém lê.
 */
export declare function Form({ children, style, ...rest }: FormProps): React.JSX.Element;
export interface KeyboardAvoidingProps extends ViewProps {
    children?: React.ReactNode;
    /** Deslocamento extra no topo — a altura de um `Topbar`, por exemplo. */
    offset?: number;
}
/**
 * A casca que levanta o formulário quando o teclado sobe.
 *
 * ⚠ **É a peça mais chata deste lote, e a razão é que o comportamento certo DIFERE por
 * plataforma** — está na documentação do próprio React Native e é medido, não folclore:
 *
 *     iOS      -> `padding`  · a janela não encolhe; é preciso empurrar o conteúdo
 *     Android  -> `height`   · o sistema já redimensiona a janela com `adjustResize`
 *
 * Um `behavior` só nos dois lados deixa metade dos aparelhos com o botão de salvar embaixo do
 * teclado — e é exatamente o formulário de uma tela do consumidor (§5.1), com teclado numérico
 * aberto, que morde primeiro.
 *
 * ⚠ **Não é dependência nova:** o `KeyboardAvoidingView` é do próprio React Native. O que a Aurea
 * acrescenta é a escolha de `behavior` por plataforma, para o app não ter de saber disso.
 */
export declare function KeyboardAvoiding({ children, offset, style, ...rest }: KeyboardAvoidingProps): React.JSX.Element;
export {};
