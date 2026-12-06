import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';

export default function DeckFormDialog({ open, initialData = null, onClose, onSubmit }) {
  // The Dialog unmounts its content when closed, so DeckForm starts fresh
  // from initialData every time the dialog opens.
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DeckForm initialData={initialData} onClose={onClose} onSubmit={onSubmit} />
    </Dialog>
  );
}

function DeckForm({ initialData, onClose, onSubmit }) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (trimmedTitle.length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (trimmedTitle.length > 60) {
      nextErrors.title = 'Title must be 60 characters or fewer.';
    }

    if (trimmedDesc.length > 160) {
      nextErrors.description = 'Description must be 160 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogTitle>{initialData ? 'Edit Deck' : 'Create New Deck'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Deck Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={Boolean(errors.title)}
            helperText={errors.title || `${title.trim().length}/60 characters`}
            required
            autoFocus
            fullWidth
          />
          <TextField
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={Boolean(errors.description)}
            helperText={errors.description || `${description.trim().length}/160 characters`}
            multiline
            rows={3}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained">
          {initialData ? 'Save Changes' : 'Create Deck'}
        </Button>
      </DialogActions>
    </form>
  );
}
