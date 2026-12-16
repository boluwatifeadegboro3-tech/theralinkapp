import { createContext, useContext } from 'react';

/**
 * True inside DesktopShell, whose top bar (computers and tablets) already
 * carries the screen's Back button. A screen's own Back button then shows on
 * phones only, so no screen ever has two.
 */
export const ShellBackBarContext = createContext(false);
export const useShellBackBar = () => useContext(ShellBackBarContext);
