"use client";

/*
 * Author: Aman Kumar
 * Description: ThemeToggle is the button in the navbar that switches PhoneHub
 * between light mode and dark mode. It takes no props. When the page first
 * loads, a useEffect hook reads the saved theme from the browser's
 * localStorage and turns dark mode back on if it was chosen before. Clicking
 * the button adds or removes the "dark" class on the <html> tag (which the
 * styles in globals.css use) and saves the new choice. Its output is a button
 * showing a moon icon in light mode and a sun icon in dark mode.
 */

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

// Key used to remember the chosen theme in the browser
const THEME_KEY = "phonehub-theme";

export default function ThemeToggle() {
  // Turn dark mode back on when the page loads, if it was chosen last time
  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "dark") {
        document.documentElement.classList.add("dark");
      }
    } catch {
      // Storage can be blocked (for example in private browsing): stay light
    }
  }, []);

  // Switch between light and dark, and remember the choice
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");

    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {
      // The theme still changes for this visit even if it can't be saved
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
    >
      <Moon className="h-6 w-6 dark:hidden" />
      <Sun className="hidden h-6 w-6 dark:block" />
    </button>
  );
}