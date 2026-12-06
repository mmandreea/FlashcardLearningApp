import { useLocalStorage } from '../hooks/useLocalStorage';
import { DeckContext } from './DeckContextInstance';
import starterDecks from '../data/starterDecks.json';

export function DeckProvider({ children }) {
  const [decks, setDecks, storageError, clearStorageError] = useLocalStorage(
    'flashcard_app_decks_v1',
    [],
    Array.isArray
  );

  const createDeck = ({ title, description }) => {
    const newDeck = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      createdAt: new Date().toISOString(),
      recentScores: [],
      cards: [],
    };
    setDecks((prev) => [newDeck, ...prev]);
    return newDeck;
  };

  const updateDeck = (deckId, { title, description }) => {
    setDecks((prev) =>
      prev.map((deck) =>
        deck.id === deckId
          ? { ...deck, title: title.trim(), description: description.trim() }
          : deck
      )
    );
  };

  const deleteDeck = (deckId) => {
    setDecks((prev) => prev.filter((deck) => deck.id !== deckId));
  };

  const addCard = (deckId, { front, back }) => {
    const newCard = {
      id: crypto.randomUUID(),
      front: front.trim(),
      back: back.trim(),
      needsPractice: false,
    };
    setDecks((prev) =>
      prev.map((deck) =>
        deck.id === deckId
          ? { ...deck, cards: [...deck.cards, newCard] }
          : deck
      )
    );
  };

  const updateCard = (deckId, cardId, updates) => {
    setDecks((prev) =>
      prev.map((deck) =>
        deck.id === deckId
          ? {
              ...deck,
              cards: deck.cards.map((card) =>
                card.id === cardId
                  ? {
                      ...card,
                      ...updates,
                      front: updates.front !== undefined ? updates.front.trim() : card.front,
                      back: updates.back !== undefined ? updates.back.trim() : card.back,
                    }
                  : card
              ),
            }
          : deck
      )
    );
  };

  const deleteCard = (deckId, cardId) => {
    setDecks((prev) =>
      prev.map((deck) =>
        deck.id === deckId
          ? { ...deck, cards: deck.cards.filter((card) => card.id !== cardId) }
          : deck
      )
    );
  };

  const importStarterDecks = () => {
    const existingIds = new Set(decks.map((d) => d.id));
    const decksToImport = starterDecks.filter((d) => !existingIds.has(d.id));

    if (decksToImport.length > 0) {
      setDecks((prev) => {
        const currentIds = new Set(prev.map((d) => d.id));
        return [...starterDecks.filter((d) => !currentIds.has(d.id)), ...prev];
      });
    }
    return decksToImport.length;
  };

  // Practice-only sessions still update each card's needsPractice flag, but they
  // don't add to recentScores, so the score history always reflects full-deck runs.
  const recordStudySession = (deckId, { known, total, ratingsByCardId, isPracticeOnly }) => {
    const scoreEntry = {
      date: new Date().toISOString(),
      known,
      total,
    };

    setDecks((prev) =>
      prev.map((deck) => {
        if (deck.id !== deckId) return deck;

        const updatedCards = deck.cards.map((card) =>
          ratingsByCardId[card.id] !== undefined
            ? { ...card, needsPractice: ratingsByCardId[card.id] }
            : card
        );

        return {
          ...deck,
          cards: updatedCards,
          recentScores: isPracticeOnly
            ? deck.recentScores
            : [scoreEntry, ...deck.recentScores].slice(0, 5),
        };
      })
    );
  };

  const getDeckById = (deckId) => decks.find((deck) => deck.id === deckId);

  return (
    <DeckContext.Provider
      value={{
        decks,
        storageError,
        clearStorageError,
        getDeckById,
        createDeck,
        updateDeck,
        deleteDeck,
        addCard,
        updateCard,
        deleteCard,
        importStarterDecks,
        recordStudySession,
      }}
    >
      {children}
    </DeckContext.Provider>
  );
}