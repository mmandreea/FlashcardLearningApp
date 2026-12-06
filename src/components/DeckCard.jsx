import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { Link as RouterLink } from 'react-router-dom';

export default function DeckCard({ deck, onEdit, onDelete }) {
  const totalCards = deck.cards.length;
  const practiceCount = deck.cards.filter((c) => c.needsPractice).length;
  const latestScore = deck.recentScores[0];

  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          {deck.title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
          {deck.description || 'No description provided.'}
        </Typography>

        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Chip label={`${totalCards} ${totalCards === 1 ? 'card' : 'cards'}`} size="small" />
          {practiceCount > 0 && (
            <Chip
              label={`${practiceCount} needs practice`}
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
          {latestScore && (
            <Chip
              label={`Last: ${latestScore.known}/${latestScore.total}`}
              size="small"
              color="secondary"
              variant="outlined"
            />
          )}
        </Stack>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="contained"
            startIcon={<PlayArrowIcon />}
            component={RouterLink}
            to={`/decks/${deck.id}/study`}
            disabled={totalCards === 0}
          >
            Study
          </Button>
          <Button size="small" variant="outlined" component={RouterLink} to={`/decks/${deck.id}`}>
            Manage
          </Button>
        </Stack>

        <Box>
          <IconButton
            size="small"
            aria-label={`Edit deck ${deck.title}`}
            onClick={() => onEdit(deck)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            aria-label={`Delete deck ${deck.title}`}
            onClick={() => onDelete(deck)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      </CardActions>
    </Card>
  );
}