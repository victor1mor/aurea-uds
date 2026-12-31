import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { canto } from "./estilos.js";
import { useReduceMotion, driverNativo } from "./movimento.js";
import { useAureaTokens } from "./theme.js";
const VOLTA = 700;
const VOLTA_DEVAGAR = 2100;
export function AnelQueGira({ lado, cor, acessibilidade, style, testID }) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const giro = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
        if (reduzir === null)
            return;
        const laco = Animated.loop(Animated.timing(giro, {
            toValue: 1, duration: reduzir ? VOLTA_DEVAGAR : VOLTA, easing: Easing.linear, useNativeDriver: driverNativo(),
        }));
        laco.start();
        return () => laco.stop();
    }, [giro, reduzir]);
    const traco = (2 * 16) / lado;
    const raio = 8 - traco / 2;
    const volta = 2 * Math.PI * raio;
    return (_jsx(Animated.View, { testID: testID, ...acessibilidade, style: [
            canto(t.size.radiusFull, "circular"),
            { width: lado, height: lado },
            { transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] },
            style,
        ], children: _jsx(Svg, { width: lado, height: lado, viewBox: "0 0 16 16", children: _jsx(Circle, { cx: 8, cy: 8, r: raio, fill: "none", stroke: cor, strokeWidth: traco, strokeDasharray: `${volta * 0.75} ${volta * 0.25}` }) }) }));
}
