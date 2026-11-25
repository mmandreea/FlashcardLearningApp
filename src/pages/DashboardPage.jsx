import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import SearchIcon from '@mui/icons-material/Search';
import { useDecks } from '../context/DeckContext';
import DeckCard from '../components/DeckCard';
import DeckFormDialog from '../components/DeckFormDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const { decks, storageError, createDeck, updateDeck, deleteDeck, importStarterDecks } =
    useDecks();

  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState(null);
  const [deckToDelete, setDeckToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const filteredDecks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return decks;
    return decks.filter(
      (deck) =>
        deck.title.toLowerCase().includes(q) ||
        deck.description.toLowerCase().includes(q)
    );
  }, [decks, searchQuery]);

  const showToast = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenCreate = () => {
    setEditingDeck(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (deck) => {
    setEditingDeck(deck);
    setFormOpen(true);
  };

  const handleFormSubmit = (data) => {
    if (editingDeck) {
      updateDeck(editingDeck.id, data);
      showToast('Deck updated successfully.');
    } else {
      createDeck(data);
      showToast('Deck created successfully.');
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deckToDelete) return;
    deleteDeck(deckToDelete.id);
    showToast(`Deleted "${deckToDelete.title}".`, 'info');
    setDeckToDelete(null);
  };

  const handleImportStarters = () => {
    const count = importStarterDecks();
    if (count > 0) {
      showToast(`Imported ${count} starter ${count === 1 ? 'deck' : 'decks'}.`);
    } else {
      showToast('Starter decks are already in your library.', 'info');
    }
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Typography variant="h1">My Decks</Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleImportStarters}
          >
            Import Starter Decks
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            New Deck
          </Button>
        </Stack>
      </Stack>

      {storageError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {storageError}
        </Alert>
      )}

      {decks.length > 0 && (
        <TextField
          label="Search decks"
          placeholder="Filter by title or description..."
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

      {decks.length === 0 ? (
        <EmptyState
          title="No decks yet"
          description="Create your first flashcard deck or import the starter decks to begin studying right away."
          actionLabel="Import Starter Decks"
          onAction={handleImportStarters}
        />
      ) : filteredDecks.length === 0 ? (
        <EmptyState
          title="No matching decks"
          description={`No decks matched "${searchQuery}". Try a different search term.`}
          actionLabel="Clear Search"
          onAction={() => setSearchQuery('')}
        />
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            },
            gap: 3,
          }}
        >
          {filteredDecks.map((deck) => (
            <DeckCard
              key={deck.id}
              deck={deck}
              onEdit={handleOpenEdit}
              onDelete={setDeckToDelete}
            />
          ))}
        </Box>
      )}

      <DeckFormDialog
        open={formOpen}
        initialData={editingDeck}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deckToDelete)}
        title="Delete Deck"
        message={`Are you sure you want to delete "${deckToDelete?.title}" and all of its cards? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeckToDelete(null)}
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