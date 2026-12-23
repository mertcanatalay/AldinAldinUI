import { Container } from '@mui/material';
import BlockOutlined from '@mui/icons-material/BlockOutlined';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';

/** Giriş yapılmış ama rolü yetmeyen kullanıcılar buraya yönlendirilir */
export default function ForbiddenPage() {
  const { user } = useAuth();
  const isSeller = user?.role === 'seller';

  return (
    <Container maxWidth="sm" sx={{ py: 16 }}>
      <EmptyState
        icon={<BlockOutlined />}
        title="Bu sayfaya erişim yetkiniz yok"
        description={
          isSeller
            ? 'Bu sayfa alıcı hesapları içindir. Satıcı panelinize dönebilirsiniz.'
            : 'Bu sayfa yalnızca satıcı hesaplarına açıktır. Satıcı olmak için yeni bir satıcı hesabı oluşturabilirsiniz.'
        }
        actionLabel={isSeller ? 'Satıcı Paneline Git' : 'Ana Sayfaya Dön'}
        actionTo={isSeller ? '/seller' : '/'}
      />
    </Container>
  );
}
