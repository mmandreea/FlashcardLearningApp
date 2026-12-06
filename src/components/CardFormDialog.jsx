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

export default function CardFormDialog({ open, initialData = null, onClose, onSubmit }) {
  // The Dialog unmounts its content when closed, so CardForm starts fresh
  // from initialData every time the dialog opens.
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <CardForm initialData={initialData} onClose={onClose} onSubmit={onSubmit} />
    </Dialog>
  );
}

function CardForm({ initialData, onClose, onSubmit }) {
  const [front, setFront] = useState(initialData?.front ?? '');
  const [back, setBack] = useState(initialData?.back ?? '');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const trimmedFront = front.trim();
    const trimmedBack = back.trim();

    if (!trimmedFront) {
      nextErrors.front = 'Front (question/prompt) is required.';
    } else if (trimmedFront.length > 300) {
      nextErrors.front = 'Front must be 300 characters or fewer.';
    }

    if (!trimmedBack) {
      nextErrors.back = 'Back (answer) is required.';
    } else if (trimmedBack.length > 300) {
      nextErrors.back = 'Back must be 300 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({ front, back });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogTitle>{initialData ? 'Edit Card' : 'Add New Card'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Front (Question / Term)"
            value={front}
            onChange={(e) => setFront(e.target.value)}
            error={Boolean(errors.front)}
            helperText={errors.front || `${front.trim().length}/300 characters`}
            multiline
            rows={3}
            required
            autoFocus
            fullWidth
          />
          <TextField
            label="Back (Answer / Definition)"
            value={back}
            onChange={(e) => setBack(e.target.value)}
            error={Boolean(errors.back)}
            helperText={errors.back || `${back.trim().length}/300 characters`}
            multiline
            rows={3}
            required
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained">
          {initialData ? 'Save Changes' : 'Add Card'}
        </Button>
      </DialogActions>
    </form>
  );
}
