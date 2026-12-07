import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext.jsx";

export default function useTheme() {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error("useTheme doit être utilisé à l'intérieur d'un ThemeProvider.");
  }
  return context;
}