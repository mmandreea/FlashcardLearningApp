function buildQueue(cards, onlyNeedsPractice = false) {
  const filtered = onlyNeedsPractice
    ? cards.filter((card) => card.needsPractice)
    : cards;

  // Punem cardurile "Needs practice" la început, fără să mutăm array-ul original
  return [...filtered].sort(
    (a, b) => Number(b.needsPractice) - Number(a.needsPractice)
  );
}

export function createInitialStudyState(cards, onlyNeedsPractice = false) {
  const queue = buildQueue(cards, onlyNeedsPractice);

  return {
    queue,
    currentIndex: 0,
    isRevealed: false,
    knownCount: 0,
    practiceCount: 0,
    ratingsByCardId: {},
    isFinished: queue.length === 0,
    practiceOnlyMode: onlyNeedsPractice,
  };
}

export function studySessionReducer(state, action) {
  switch (action.type) {
    case 'REVEAL_ANSWER':
      if (state.isRevealed || state.isFinished) return state;
      return {
        ...state,
        isRevealed: true,
      };

    case 'RATE_CARD': {
      const currentCard = state.queue[state.currentIndex];
      if (!currentCard || !state.isRevealed || state.isFinished) return state;

      const { needsPractice } = action.payload;
      const nextIndex = state.currentIndex + 1;
      const isFinished = nextIndex >= state.queue.length;

      return {
        ...state,
        currentIndex: nextIndex,
        isRevealed: false,
        knownCount: state.knownCount + (needsPractice ? 0 : 1),
        practiceCount: state.practiceCount + (needsPractice ? 1 : 0),
        ratingsByCardId: {
          ...state.ratingsByCardId,
          [currentCard.id]: needsPractice,
        },
        isFinished,
      };
    }

    case 'RESTART_SESSION':
      return createInitialStudyState(
        action.payload.cards,
        action.payload.onlyNeedsPractice
      );

    default:
      return state;
  }
}