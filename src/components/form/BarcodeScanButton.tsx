import { IconButton, InputAdornment, Tooltip } from '@mui/material';
import QrCodeScanner from '@mui/icons-material/QrCodeScanner';
import { lazy, Suspense, useCallback, useState } from 'react';

const BarcodeScanDialog = lazy(() => import('./BarcodeScanDialog'));

/** Input sağına konan "Barkod okut" ikonu: kamerayla okunan kodu onDetected'e verir */
export default function BarcodeScanButton({ onDetected, disabled }: { onDetected: (code: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const handle = useCallback(
    (code: string) => {
      setOpen(false);
      onDetected(code);
    },
    [onDetected],
  );
  return (
    <InputAdornment position="end">
      <Tooltip title="Barkod okut">
        <span>
          <IconButton aria-label="Barkod okut" edge="end" disabled={disabled} onClick={() => setOpen(true)}>
            <QrCodeScanner />
          </IconButton>
        </span>
      </Tooltip>
      {open && (
        <Suspense fallback={null}>
          <BarcodeScanDialog onClose={() => setOpen(false)} onDetected={handle} />
        </Suspense>
      )}
    </InputAdornment>
  );
}
