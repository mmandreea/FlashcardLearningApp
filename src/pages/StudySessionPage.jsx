import { useCallback, useEffect, useReducer } from 'react';
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useDecks } from '../hooks/useDecks';
import {
  createInitialStudyState,
  studySessionReducer,
} from '../reducers/studySessionReducer';
import StudyCard from '../components/StudyCard';
import SessionSummary from '../components/SessionSummary';

export default function StudySessionPage() {
  const { deckId } = useParams();
  const { getDeckById, recordStudySession } = useDecks();
  const deck = getDeckById(deckId);

  const [state, dispatch] = useReducer(
    studySessionReducer,
    deck?.cards ?? [],
    (initialCards) => createInitialStudyState(initialCards, false)
  );

  const currentCard = state.queue[state.currentIndex];

  const handleReveal = useCallback(() => {
    dispatch({ type: 'REVEAL_ANSWER' });
  }, []);

  const handleRate = useCallback(
    (needsPractice) => {
      if (!deck || !currentCard || !state.isRevealed || state.isFinished) return;

      const isLastCard = state.currentIndex === state.queue.length - 1;
      if (isLastCard) {
        const finalRatings = {
          ...state.ratingsByCardId,
          [currentCard.id]: needsPractice,
        };
        const finalKnown = state.knownCount + (needsPractice ? 0 : 1);

        recordStudySession(deck.id, {
          known: finalKnown,
          total: state.queue.length,
          ratingsByCardId: finalRatings,
          isPracticeOnly: state.practiceOnlyMode,
        });
      }

      dispatch({ type: 'RATE_CARD', payload: { needsPractice } });
    },
    [
      deck,
      currentCard,
      state.isRevealed,
      state.isFinished,
      state.currentIndex,
      state.queue.length,
      state.ratingsByCardId,
      state.knownCount,
      state.practiceOnlyMode,
      recordStudySession,
    ]
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (state.isFinished || !currentCard) return;

      const tag = event.target?.tagName;
      if (event.code === 'Space' && !state.isRevealed && tag !== 'BUTTON' && tag !== 'A') {
        event.preventDefault();
        handleReveal();
      } else if (state.isRevealed && event.key === '1') {
        handleRate(true);
      } else if (state.isRevealed && event.key === '2') {
        handleRate(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isFinished, state.isRevealed, currentCard, handleReveal, handleRate]);

  if (!deck) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Alert severity="error" sx={{ mb: 3, justifyContent: 'center' }}>
          Deck not found. Cannot start a study session.
        </Alert>
        <Button variant="contained" component={RouterLink} to="/">
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  if (deck.cards.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Alert severity="info" sx={{ mb: 3, justifyContent: 'center' }}>
          This deck has no cards yet. Add at least one card before studying.
        </Alert>
        <Button variant="contained" component={RouterLink} to={`/decks/${deck.id}`}>
          Manage Deck
        </Button>
      </Box>
    );
  }

  const totalCards = state.queue.length;
  const completedCount = state.isFinished ? totalCards : state.currentIndex;
  const progressValue = totalCards > 0 ? (completedCount / totalCards) * 100 : 0;

  return (
    <Box>
      <Button
        component={RouterLink}
        to={`/decks/${deck.id}`}
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 4 }}
      >
        Back to {deck.title}
      </Button>

      <Box sx={{ maxWidth: 640, mx: 'auto', mb: 5 }}>
        <Stack
          direction="row"
          spacing={2}
          useFlexGap
          sx={{ mb: 2.5, alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography
            variant="h1"
            sx={{ fontSize: { xs: '1.5rem', sm: '1.85rem' }, lineHeight: 1.2 }}
          >
            {deck.title}
          </Typography>

          <Typography
            component="span"
            aria-hidden="true"
            color="text.disabled"
            sx={{ fontSize: '1.4rem', lineHeight: 1 }}
          >
            •
          </Typography>

          <Typography
            variant="h6"
            component="span"
            color="text.secondary"
            sx={{
              fontSize: { xs: '1.1rem', sm: '1.25rem' },
              fontWeight: 500,
              lineHeight: 1.2,
            }}
          >
            {state.isFinished
              ? `${totalCards} of ${totalCards} completed`
              : `Card ${state.currentIndex + 1} of ${totalCards}`}
          </Typography>
        </Stack>

        <LinearProgress
          variant="determinate"
          value={progressValue}
          aria-label="Study session progress"
          sx={{ height: 6, borderRadius: 1 }}
        />
      </Box>

      {state.isFinished ? (
        <SessionSummary
          deckId={deck.id}
          deckTitle={deck.title}
          total={totalCards}
          knownCount={state.knownCount}
          practiceCount={state.practiceCount}
          onRestartAll={() =>
            dispatch({
              type: 'RESTART_SESSION',
              payload: { cards: deck.cards, onlyNeedsPractice: false },
            })
          }
          onPracticeMissed={() =>
            dispatch({
              type: 'RESTART_SESSION',
              payload: { cards: deck.cards, onlyNeedsPractice: true },
            })
          }
        />
      ) : (
        <StudyCard
          card={currentCard}
          isRevealed={state.isRevealed}
          onReveal={handleReveal}
          onRate={handleRate}
        />
      )}
    </Box>
  );
}