import { Box, Container, Paper, Typography } from '@mui/material';
import { Link } from 'react-router';
import PageTitle from '../../components/common/PageTitle';
import { INFO_PAGES, INFO_ROUTES as NAV, type InfoPageSlug } from '../../data/infoPages';
import { colors } from '../../theme/tokens';

/** Teslimat, iade, sözleşme, KVKK gibi metin ağırlıklı sayfalar */
export default function InfoPage({ slug }: { slug: InfoPageSlug }) {
  const page = INFO_PAGES[slug];

  return (
    <Container maxWidth="lg" sx={{ py: 10 }}>
      <PageTitle breadcrumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: page.title }]} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, gap: 8, alignItems: 'start' }}>
        <Paper variant="outlined" component="nav" aria-label="Bilgi sayfaları" sx={{ p: 3, position: { md: 'sticky' }, top: { md: 104 } }}>
          {NAV.map((n) => (
            <Typography
              key={n.slug}
              component={Link}
              to={n.path}
              variant="subtitle2"
              sx={{
                display: 'block',
                px: 3,
                py: 2.5,
                borderRadius: 2,
                color: n.slug === slug ? colors.onPrimary : colors.onSurfaceVariant,
                bgcolor: n.slug === slug ? colors.primary : 'transparent',
                '&:hover': n.slug === slug ? undefined : { bgcolor: colors.surfaceContainerLow },
              }}
            >
              {INFO_PAGES[n.slug].title}
            </Typography>
          ))}
        </Paper>

        <Paper variant="outlined" component="article" sx={{ p: { xs: 6, md: 10 } }}>
          <Typography variant="h2" component="h1">
            {page.title}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 3 }}>
            {page.description}
          </Typography>
          {'updatedAt' in page && (
            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
              Son güncelleme: {page.updatedAt}
            </Typography>
          )}
          {page.sections.map((s) => (
            <Box key={s.heading} component="section" sx={{ mt: 8 }}>
              <Typography variant="h4" component="h2" sx={{ mb: 3 }}>
                {s.heading}
              </Typography>
              {s.paragraphs.map((p) => (
                <Typography key={p} variant="body1" sx={{ mb: 3, lineHeight: 1.7 }}>
                  {p}
                </Typography>
              ))}
            </Box>
          ))}
        </Paper>
      </Box>
    </Container>
  );
}
