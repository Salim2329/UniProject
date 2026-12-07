import { createContext, useEffect, useState } from "react";

export const ThemeContext = createContext(null);

const readTheme = () => (localStorage.getItem("theme") === "dark" ? "dark" : "light");

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme);

  // Synchronise la classe "dark" de la racine et le stockage (R10.2)
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const value = { theme, toggleTheme };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}