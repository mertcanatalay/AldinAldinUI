import { Box, Chip, Container, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { colors, radius } from '../../theme/tokens';

interface Props {
  eyebrow: string;
  title: string;
  description: string;
  features: { icon: ReactNode; text: string }[];
  children: ReactNode;
}

/** Sol: lacivert tanıtım paneli, sağ: form. Giriş ve şifre sayfalarında kullanılır. */
export default function AuthSplitCard({ eyebrow, title, description, features, children }: Props) {
  return (
    <Container maxWidth="lg">
      <Paper variant="outlined" sx={{ overflow: 'hidden', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Box
          component="aside"
          sx={{
            bgcolor: colors.primary,
            color: colors.onPrimary,
            p: { xs: 8, md: 12 },
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <Chip label={eyebrow} sx={{ alignSelf: 'flex-start', bgcolor: colors.primaryContainer, color: colors.onPrimaryContainer }} />
          <Typography variant="h2" component="h1">
            {title}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.8 }}>
            {description}
          </Typography>
          <Box sx={{ display: 'grid', gap: 3, mt: 2 }}>
            {features.map((f) => (
              <Box key={f.text} sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: `${radius.md}px`,
                    bgcolor: colors.primaryContainer,
                    color: colors.secondaryContainer,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {f.icon}
                </Box>
                <Typography variant="subtitle1">{f.text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
        <Box component="section" sx={{ p: { xs: 6, md: 12 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {children}
        </Box>
      </Paper>
    </Container>
  );
}
