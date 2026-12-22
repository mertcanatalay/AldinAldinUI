import { Box, CircularProgress } from '@mui/material';

export default function PageLoader() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', py: 20 }}>
      <CircularProgress />
    </Box>
  );
}
