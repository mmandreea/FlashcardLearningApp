import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

export default function CardItem({ card, onEdit, onDelete }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack
          direction="row"
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                FRONT
              </Typography>
              {card.needsPractice && (
                <Chip
                  label="Needs practice"
                  size="small"
                  color="warning"
                  variant="outlined"
                />
              )}
            </Stack>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {card.front}
            </Typography>

            <Divider sx={{ my: 1.5 }} />

            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              display="block"
              sx={{ mb: 0.5 }}
            >
              BACK
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {card.back}
            </Typography>
          </Box>

          <Stack direction="row" spacing={0.5}>
            <IconButton
              size="small"
              aria-label={`Edit card ${card.front}`}
              onClick={() => onEdit(card)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              aria-label={`Delete card ${card.front}`}
              onClick={() => onDelete(card)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}