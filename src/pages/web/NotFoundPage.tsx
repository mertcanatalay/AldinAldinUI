import { Container } from '@mui/material';
import SearchOff from '@mui/icons-material/SearchOff';
import EmptyState from '../../components/common/EmptyState';

export default function NotFoundPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 16 }}>
      <EmptyState
        icon={<SearchOff />}
        title="Sayfa bulunamadı"
        description="Aradığınız sayfa taşınmış veya kaldırılmış olabilir."
        actionLabel="Ana Sayfaya Dön"
        actionTo="/"
      />
    </Container>
  );
}
