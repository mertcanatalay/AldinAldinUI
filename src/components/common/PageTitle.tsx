import { Box, Breadcrumbs, Button, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import NavigateNext from '@mui/icons-material/NavigateNext';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { colors } from '../../theme/tokens';

interface Props {
  title?: ReactNode;
  meta?: ReactNode;
  breadcrumbs?: { label: string; to?: string }[];
  back?: { label: string; to: string };
  action?: ReactNode;
}

/** Sayfa başlığı + isteğe bağlı breadcrumb, geri linki ve aksiyon */
export default function PageTitle({ title, meta, breadcrumbs, back, action }: Props) {
  return (
    <Box sx={{ mb: 6 }}>
      {breadcrumbs && (
        <Breadcrumbs separator={<NavigateNext sx={{ fontSize: 16 }} />} sx={{ mb: 3, fontSize: 13 }}>
          {breadcrumbs.map((b) =>
            b.to ? (
              <Typography key={b.label} component={Link} to={b.to} variant="subtitle2" color="text.secondary" sx={{ '&:hover': { color: colors.primary } }}>
                {b.label}
              </Typography>
            ) : (
              <Typography key={b.label} variant="subtitle2" color="text.primary">
                {b.label}
              </Typography>
            ),
          )}
        </Breadcrumbs>
      )}
      {(title || back || action) && (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
          <Typography variant="h2" component="h1">
            {title}
          </Typography>
          {meta && (
            <Typography variant="body2" color="text.secondary">
              {meta}
            </Typography>
          )}
        </Box>
        {back && (
          <Button component={Link} to={back.to} variant="outlined" color="inherit" startIcon={<ArrowBack />}>
            {back.label}
          </Button>
        )}
        {action}
      </Box>
      )}
    </Box>
  );
}
