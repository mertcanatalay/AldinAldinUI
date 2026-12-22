import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Container, Paper, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { Link } from 'react-router';
import PageTitle from '../../components/common/PageTitle';
import { FAQ } from '../../data/infoPages';

export default function FaqPage() {
  return (
    <Container maxWidth="md" sx={{ py: 10 }}>
      <PageTitle breadcrumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: 'Sıkça Sorulan Sorular' }]} title="Sıkça Sorulan Sorular" />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {FAQ.map((group) => (
          <Box key={group.category} component="section">
            <Typography variant="h4" component="h2" sx={{ mb: 3 }}>
              {group.category}
            </Typography>
            {group.items.map((item) => (
              <Accordion key={item.q} variant="outlined" disableGutters sx={{ '&:not(:last-of-type)': { borderBottom: 0 } }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle1">{item.q}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" color="text.secondary">
                    {item.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        ))}
      </Box>
      <Paper variant="outlined" sx={{ mt: 10, p: 6, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography variant="h5" component="h2">Aradığınızı bulamadınız mı?</Typography>
          <Typography variant="body2" color="text.secondary">Müşteri hizmetlerimiz size yardımcı olmaktan memnuniyet duyar.</Typography>
        </Box>
        <Button component={Link} to="/contact" variant="contained">Bize Ulaşın</Button>
      </Paper>
    </Container>
  );
}
