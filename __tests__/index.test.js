import React from "react";
import renderer from "react-test-renderer";
import IndexScreen from "../app/index";
import { useCalculator } from "../hooks/useCalculator";

// Mock native Expo APIs
jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(),
  notificationAsync: jest.fn(),
  impactAsync: jest.fn(),
}));

jest.mock("expo-navigation-bar", () => ({
  setBackgroundColorAsync: jest.fn(),
}));

describe("Calculator App Tests", () => {
  // Helper wrapper for the hook
  function HookWrapper({ children }) {
    const hookData = useCalculator();
    return children(hookData);
  }

  // Hook operations unit tests
  describe("useCalculator Hook Operations", () => {
    it("should perform addition of two numbers correctly", () => {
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

      // 10 + 5 = 15
      renderer.act(() => {
        hookData.buildNumber("1");
      });
      renderer.act(() => {
        hookData.buildNumber("0");
      });
      expect(hookData.number).toBe("10");

      renderer.act(() => {
        hookData.addOperation();
      });

      renderer.act(() => {
        hookData.buildNumber("5");
      });
      expect(hookData.number).toBe("5");

      renderer.act(() => {
        hookData.calculateResult();
      });
      expect(hookData.formula).toBe("15");
    });

    it("should perform subtraction of two numbers correctly", () => {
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

      // 20 - 7 = 13
      renderer.act(() => {
        hookData.buildNumber("2");
      });
      renderer.act(() => {
        hookData.buildNumber("0");
      });
      expect(hookData.number).toBe("20");

      renderer.act(() => {
        hookData.subtractOperation();
      });

      renderer.act(() => {
        hookData.buildNumber("7");
      });

      renderer.act(() => {
        hookData.calculateResult();
      });
      expect(hookData.formula).toBe("13");
    });

    it("should perform multiplication of two numbers correctly", () => {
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

      // 6 * 8 = 48
      renderer.act(() => {
        hookData.buildNumber("6");
      });
      expect(hookData.number).toBe("6");

      renderer.act(() => {
        hookData.multiplyOperation();
      });

      renderer.act(() => {
        hookData.buildNumber("8");
      });

      renderer.act(() => {
        hookData.calculateResult();
      });
      expect(hookData.formula).toBe("48");
    });

    it("should perform division of two numbers correctly", () => {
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

      // 45 / 9 = 5
      renderer.act(() => {
        hookData.buildNumber("4");
      });
      renderer.act(() => {
        hookData.buildNumber("5");
      });
      expect(hookData.number).toBe("45");

      renderer.act(() => {
        hookData.divideOperation();
      });

      renderer.act(() => {
        hookData.buildNumber("9");
      });

      renderer.act(() => {
        hookData.calculateResult();
      });
      expect(hookData.formula).toBe("5");
    });
  });

  // Snapshot test
  describe("Snapshot Testing", () => {
    it("renders the main screen correctly and matches the snapshot", () => {
      let component;
      renderer.act(() => {
        component = renderer.create(<IndexScreen />);
      });
      expect(component.toJSON()).toMatchSnapshot();
    });
  });
});
