import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SearchIcon from '@mui/icons-material/Search';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useDecks } from '../hooks/useDecks';
import CardItem from '../components/CardItem';
import CardFormDialog from '../components/CardFormDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function DeckDetailPage() {
  const { deckId } = useParams();
  const { getDeckById, addCard, updateCard, deleteCard } = useDecks();
  const deck = getDeckById(deckId);

  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [cardToDelete, setCardToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const filteredCards = useMemo(() => {
    if (!deck) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return deck.cards;
    return deck.cards.filter(
      (card) =>
        card.front.toLowerCase().includes(q) ||
        card.back.toLowerCase().includes(q)
    );
  }, [deck, searchQuery]);

  if (!deck) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Alert severity="error" sx={{ mb: 3, justifyContent: 'center' }}>
          Deck not found. It may have been deleted or the URL is invalid.
        </Alert>
        <Button variant="contained" component={RouterLink} to="/">
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  const showToast = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenCreate = () => {
    setEditingCard(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (card) => {
    setEditingCard(card);
    setFormOpen(true);
  };

  const handleFormSubmit = (data) => {
    if (editingCard) {
      updateCard(deck.id, editingCard.id, data);
      showToast('Card updated successfully.');
    } else {
      addCard(deck.id, data);
      showToast('Card added to deck.');
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!cardToDelete) return;
    deleteCard(deck.id, cardToDelete.id);
    showToast('Card deleted.', 'info');
    setCardToDelete(null);
  };

  const practiceCount = deck.cards.filter((c) => c.needsPractice).length;

  return (
    <Box>
      <Button
        component={RouterLink}
        to="/"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to Decks
      </Button>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'flex-start' },
        }}
      >
        <Box>
          <Typography variant="h1" gutterBottom>
            {deck.title}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
            {deck.description || 'No description provided.'}
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <Chip label={`${deck.cards.length} ${deck.cards.length === 1 ? 'card' : 'cards'}`} size="small" />
            {practiceCount > 0 && (
              <Chip
                label={`${practiceCount} needs practice`}
                size="small"
                color="warning"
                variant="outlined"
              />
            )}
          </Stack>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<PlayArrowIcon />}
            component={RouterLink}
            to={`/decks/${deck.id}/study`}
            disabled={deck.cards.length === 0}
          >
            Start Study Session
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Add Card
          </Button>
        </Stack>
      </Stack>

      {deck.recentScores.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Typography variant="subtitle2" component="h2" gutterBottom>
            Recent Study Scores
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {deck.recentScores.map((score, index) => (
              <Chip
                key={`${score.date}-${index}`}
                size="small"
                color="primary"
                variant="outlined"
                label={`${score.known}/${score.total} (${new Date(score.date).toLocaleDateString()})`}
              />
            ))}
          </Stack>
        </Paper>
      )}

      {deck.cards.length > 0 && (
        <TextField
          label="Search cards"
          placeholder="Filter by question or answer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
          sx={{ mb: 3, bgcolor: 'background.paper' }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
      )}

      {deck.cards.length === 0 ? (
        <EmptyState
          title="No cards in this deck yet"
          description="Add your first flashcard to start studying."
          actionLabel="Add First Card"
          onAction={handleOpenCreate}
        />
      ) : filteredCards.length === 0 ? (
        <EmptyState
          title="No matching cards"
          description={`No cards matched "${searchQuery}".`}
          actionLabel="Clear Search"
          onAction={() => setSearchQuery('')}
        />
      ) : (
        <Stack spacing={2}>
          {filteredCards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onEdit={handleOpenEdit}
              onDelete={setCardToDelete}
            />
          ))}
        </Stack>
      )}

      <CardFormDialog
        open={formOpen}
        initialData={editingCard}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(cardToDelete)}
        title="Delete Card"
        message="Are you sure you want to delete this flashcard? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setCardToDelete(null)}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}