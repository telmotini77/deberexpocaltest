# Explicación Detallada de la Suite de Pruebas

Este documento detalla la estructura y el funcionamiento de la suite de pruebas unitarias y de instantánea (snapshot) implementada en el archivo [index.test.js](file:///c:/Users/USUARIO/Documents/expo_proyecto/ExpoCalculatorApp/__tests__/index.test.js).

---

## 1. Importaciones del Sistema y Componentes
```javascript
import React from "react";
import renderer from "react-test-renderer";
import { Pressable } from "react-native";
import IndexScreen from "../app/index";
import { useCalculator } from "../hooks/useCalculator";
```
- **`React`**: Necesario para poder interpretar y compilar código JSX (las etiquetas de componentes de React).
- **`renderer` (`react-test-renderer`)**: Herramienta que nos permite renderizar componentes de React Native en un entorno de pruebas de Node.js puro sin necesidad de un emulador o dispositivo real.
- **`Pressable`**: Importado de `react-native` para identificar y simular la interacción física con los botones de la calculadora durante las pruebas.
- **`IndexScreen`**: La pantalla principal de la calculadora ([app/index.tsx](file:///c:/Users/USUARIO/Documents/expo_proyecto/ExpoCalculatorApp/app/index.tsx)) que contiene toda la interfaz de usuario.
- **`useCalculator`**: El hook personalizado ([hooks/useCalculator.ts](file:///c:/Users/USUARIO/Documents/expo_proyecto/ExpoCalculatorApp/hooks/useCalculator.ts)) donde reside la lógica matemática de la calculadora (suma, resta, multiplicación, división, construcción de números, etc.).

---

## 2. Mocking de APIs Nativas de Expo
```javascript
jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(),
  notificationAsync: jest.fn(),
  impactAsync: jest.fn(),
}));

jest.mock("expo-navigation-bar", () => ({
  setBackgroundColorAsync: jest.fn(),
}));
```
- **¿Por qué hacemos esto?**  
  Las APIs nativas como `expo-haptics` (vibración) y `expo-navigation-bar` (color de barra de navegación en Android) dependen de código de dispositivo móvil nativo de Android/iOS. Como Jest corre en un entorno de computadora pura (Node.js), estas APIs fallarían inmediatamente al no encontrar el hardware móvil.
- **`jest.fn()`**: Reemplaza las funciones reales con funciones "espía" vacías (mocks). Esto previene errores de ejecución y permite rastrear si la aplicación llamó o no a esos métodos.

---

## 3. Contenedor de Prueba para Hooks (`HookWrapper`)
```javascript
function HookWrapper({ children }) {
  const hookData = useCalculator();
  return children(hookData);
}
```
- **¿Por qué es necesario?**  
  Los hooks de React (como `useCalculator`) solo se pueden invocar dentro del contexto de un componente funcional de React.
- **¿Cómo funciona?**  
  Este componente auxiliar actúa como un puente: inicializa el hook `useCalculator` en su interior y le pasa los datos resultantes a su función hija (`children`), permitiendo que el test capture y ejecute los métodos del hook desde afuera.

---

## 4. Tests Unitarios del Hook `useCalculator` (Lógica Matemática)
Las operaciones de cálculo se prueban individualmente utilizando la siguiente estrategia para cada test:

### A. Inicialización y captura del Hook
```javascript
let hookData;
renderer.act(() => {
  renderer.create(
    <HookWrapper>
      {(calculator) => {
        hookData = calculator;
        return null;
      }}
    </HookWrapper>
  );
});
```
- Renderiza el `HookWrapper` para ejecutar la lógica interna del hook y almacena las funciones/estados resultantes en `hookData`.
- Se envuelve en `renderer.act(...)` porque la carga inicial del hook dispara efectos (`useEffect`) que actualizan el estado de la calculadora.

### B. Simulación secuencial de dígitos con `renderer.act`
```javascript
renderer.act(() => {
  hookData.buildNumber("1");
});
renderer.act(() => {
  hookData.buildNumber("0");
});
expect(hookData.number).toBe("10");
```
- **`renderer.act`**: En React 19, los cambios de estado son asíncronos y por lotes. Para probar la inserción secuencial de dígitos (por ejemplo, escribir `1` y luego `0` para formar `10`), debemos envolver cada pulsación en su propio bloque `act`. Esto fuerza a React a procesar y renderizar el cambio del primer dígito antes de que se agregue el segundo.

### C. Selección de Operación y Cálculo
```javascript
renderer.act(() => {
  hookData.addOperation(); // Activa la suma
});

renderer.act(() => {
  hookData.buildNumber("5"); // Introduce el segundo número
});

renderer.act(() => {
  hookData.calculateResult(); // Presiona "="
});
expect(hookData.formula).toBe("15"); // Comprobación final
```
- Llama a las operaciones correspondientes (`addOperation`, `subtractOperation`, `multiplyOperation`, `divideOperation`), ingresa el segundo operando y evalúa el resultado llamando a `calculateResult()`, validando el valor final de la fórmula.

---

## 5. Test de Instantánea (Snapshot Testing)
```javascript
describe("Snapshot Testing", () => {
  it("renders the main screen correctly and matches the snapshot", () => {
    let component;
    renderer.act(() => {
      component = renderer.create(<IndexScreen />);
    });
    expect(component.toJSON()).toMatchSnapshot();
  });
});
```
- **¿Qué hace?**  
  Renderiza la pantalla completa de la calculadora (`IndexScreen`) en formato JSON.
- **`toMatchSnapshot()`**:  
  Compara la estructura JSX resultante con una versión previamente guardada de forma segura en la carpeta [__tests__/__snapshots__](file:///c:/Users/USUARIO/Documents/expo_proyecto/ExpoCalculatorApp/__tests__/__snapshots__). Si en el futuro modificamos la interfaz (como quitar un botón por error o alterar su estilo), Jest nos avisará que el renderizado visual ha cambiado.
