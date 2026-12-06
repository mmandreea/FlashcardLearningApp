import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ReplayIcon from '@mui/icons-material/Replay';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function StudyCard({ card, isRevealed, onReveal, onRate }) {
  return (
    <Card variant="outlined" sx={{ maxWidth: 640, mx: 'auto' }}>
      <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            width: '100%',
            mb: 2.5,
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            QUESTION
          </Typography>
          {card.needsPractice && (
            <Chip
              label="Prioritized: Needs practice"
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
        </Box>

        <Typography
          variant="h5"
          component="h2"
          sx={{ minHeight: 80, mb: 4, fontWeight: 500 }}
        >
          {card.front}
        </Typography>

        <Box aria-live="polite">
          {!isRevealed ? (
            <Stack spacing={2} sx={{ alignItems: 'center', pt: 2 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<VisibilityIcon />}
                onClick={onReveal}
              >
                Reveal Answer
              </Button>
              <Typography variant="body2" color="text.secondary">
                Tip: Press Space to reveal
              </Typography>
            </Stack>
          ) : (
            <Box>
              <Divider sx={{ my: 3 }} />
              <Typography
                variant="caption"
                color="secondary"
                fontWeight={700}
                display="block"
                sx={{ mb: 1 }}
              >
                ANSWER
              </Typography>
              <Typography variant="body1" sx={{ mb: 4, fontSize: '1.1rem' }}>
                {card.back}
              </Typography>

              <Typography
                variant="subtitle2"
                color="text.secondary"
                align="center"
                sx={{ mb: 2 }}
              >
                How well did you know this?
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'center' }}
              >
                <Button
                  variant="outlined"
                  color="warning"
                  size="large"
                  startIcon={<ReplayIcon />}
                  onClick={() => onRate(true)}
                  fullWidth
                >
                  Needs Practice (1)
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  size="large"
                  startIcon={<CheckCircleIcon />}
                  onClick={() => onRate(false)}
                  fullWidth
                >
                  Got It (2)
                </Button>
              </Stack>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}