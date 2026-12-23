import { Alert, Box, Dialog, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
import Close from '@mui/icons-material/Close';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { useEffect, useRef, useState } from 'react';

/** Kamera ile barkod okuma (zxing ayrı paket olarak yüklenir) */
export default function BarcodeScanDialog({ onClose, onDetected }: { onClose: () => void; onDetected: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  // kamera yalnızca açılışta başlar; üst bileşen yeniden çizilince yeniden başlamaz
  const detectedRef = useRef(onDetected);
  useEffect(() => {
    detectedRef.current = onDetected;
  });

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera bu sayfada kullanılamıyor (HTTPS veya localhost gerekir).');
      return;
    }
    let controls: IScannerControls | undefined;
    let done = false;
    const reader = new BrowserMultiFormatReader();
    reader
      .decodeFromConstraints({ video: { facingMode: 'environment' } }, videoRef.current!, (result, _err, c) => {
        if (result && !done) {
          done = true;
          c.stop();
          detectedRef.current(result.getText());
        }
      })
      .then((c) => {
        controls = c;
        if (done) c.stop();
      })
      .catch((e: unknown) => {
        const name = e instanceof DOMException ? e.name : '';
        setError(
          name === 'NotAllowedError' ? 'Kamera izni verilmedi. Tarayıcı ayarlarından izin verin.'
            : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'Kamera bulunamadı.'
            : 'Kamera açılamadı.',
        );
      });
    // pencere kapanınca kamera kapanır
    return () => {
      done = true;
      controls?.stop();
    };
  }, []);

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Barkod Okut
        <IconButton aria-label="Kapat" onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {error ? (
          <Alert severity="warning">{error}</Alert>
        ) : (
          <>
            <Box component="video" ref={videoRef} muted playsInline sx={{ width: '100%', borderRadius: 2, bgcolor: 'black', aspectRatio: '4 / 3', objectFit: 'cover' }} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
              Barkodu kameranın ortasında tutun
            </Typography>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
