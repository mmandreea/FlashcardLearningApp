import { useContext } from 'react';
import { DeckContext } from '../context/DeckContextInstance';

export function useDecks() {
  const context = useContext(DeckContext);
  if (!context) {
    throw new Error('useDecks must be used within a DeckProvider');
  }
  return context;
}
