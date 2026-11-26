import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ReplayIcon from '@mui/icons-material/Replay';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link as RouterLink } from 'react-router-dom';

export default function SessionSummary({
  deckId,
  deckTitle,
  total,
  knownCount,
  practiceCount,
  onRestartAll,
  onPracticeMissed,
}) {
  const accuracy = total > 0 ? Math.round((knownCount / total) * 100) : 0;

  return (
    <Card elevation={2} sx={{ maxWidth: 640, mx: 'auto', textAlign: 'center' }}>
      <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
        <EmojiEventsIcon color="secondary" sx={{ fontSize: 56, mb: 1 }} />
        <Typography variant="h2" gutterBottom>
          Session Complete!
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          You finished reviewing <strong>{deckTitle}</strong>.
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h3" color="primary" fontWeight={700}>
            {knownCount} / {total}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {accuracy}% known in this session
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1.5}
          justifyContent="center"
          flexWrap="wrap"
          useFlexGap
          sx={{ mb: 4 }}
        >
          <Chip label={`${knownCount} Known`} color="success" variant="outlined" />
          <Chip
            label={`${practiceCount} Needs practice`}
            color="warning"
            variant="outlined"
          />
        </Stack>

        <Stack spacing={1.5}>
          {practiceCount > 0 && (
            <Button
              variant="contained"
              color="warning"
              startIcon={<ReplayIcon />}
              onClick={onPracticeMissed}
            >
              Study &ldquo;Needs Practice&rdquo; Cards ({practiceCount})
            </Button>
          )}
          <Button variant="outlined" startIcon={<ReplayIcon />} onClick={onRestartAll}>
            Restart Full Deck
          </Button>
          <Button
            component={RouterLink}
            to={`/decks/${deckId}`}
            startIcon={<ArrowBackIcon />}
          >
            Back to Deck
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}