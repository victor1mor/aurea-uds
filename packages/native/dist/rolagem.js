import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { ScrollView } from "react-native";
const JUSTIFICAR = { center: "center", end: "flex-end" };
export function FilaRolante({ children, style, testID, justify = "start", fill, marca }) {
    const [visivel, setVisivel] = React.useState(0);
    const [conteudo, setConteudo] = React.useState(0);
    const transbordou = conteudo > visivel && visivel > 0;
    return (_jsx(ScrollView
    , { 
        keyboardShouldPersistTaps: "handled", horizontal: true, testID: testID, onLayout: (e) => setVisivel(e.nativeEvent.layout.width), onContentSizeChange: (w) => setConteudo(w), 
        showsHorizontalScrollIndicator: transbordou, 
        contentContainerStyle: fill ? { flexGrow: 1 }
            : justify === "start" ? { flexGrow: 0 } : { flexGrow: 1, justifyContent: JUSTIFICAR[justify] }, style: style, ...marca, children: children }));
}
