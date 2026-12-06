import { createContext } from 'react';

// Kept in its own file so DeckContext.jsx only exports a component (needed for Fast Refresh).
export const DeckContext = createContext(null);
