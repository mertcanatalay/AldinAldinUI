import { Box, Button, Divider, Switch, Typography } from '@mui/material';
import { Fragment, useState } from 'react';
import { toast } from 'react-toastify';
import { notificationService } from '../../api/services/notificationService';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import SectionCard from '../../components/common/SectionCard';
import type { NotificationPreferences } from '../../types';

const GROUPS: { title: string; subtitle: string; items: { key: keyof NotificationPreferences; label: string; hint: string }[] }[] = [
  {
    title: 'Sipariş Bildirimleri',
    subtitle: 'Sipariş, kargo ve iade durumunuzla ilgili bilgilendirmeler.',
    items: [
      { key: 'orderEmail', label: 'E-posta', hint: 'Sipariş onayı, kargo ve teslimat e-postaları' },
      { key: 'orderSms', label: 'SMS', hint: 'Kargo çıkışı ve teslimat günü SMS\'i' },
    ],
  },
  {
    title: 'Kampanya ve Fırsatlar',
    subtitle: 'Size özel indirimler ve kampanyalar (ticari elektronik ileti onayı).',
    items: [
      { key: 'campaignEmail', label: 'E-posta', hint: 'Haftalık fırsat bülteni' },
      { key: 'campaignSms', label: 'SMS', hint: 'Kısa süreli kampanya duyuruları' },
      { key: 'priceAlerts', label: 'Fiyat alarmı', hint: 'Favorilerinizdeki ürünlerin fiyatı düştüğünde' },
    ],
  },
];

function PreferencesForm({ initial }: { initial: NotificationPreferences }) {
  const [prefs, setPrefs] = useState(initial);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await notificationService.updatePreferences(prefs);
      toast.success('Bildirim tercihleriniz kaydedildi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ display: 'grid', gap: 6 }}>
      {GROUPS.map((g) => (
        <SectionCard key={g.title} title={g.title} subtitle={g.subtitle}>
          {g.items.map((i, idx) => (
            <Fragment key={i.key}>
              {idx > 0 && <Divider sx={{ my: 3 }} />}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" component="label" htmlFor={i.key}>{i.label}</Typography>
                  <Typography variant="body2" color="text.secondary">{i.hint}</Typography>
                </Box>
                <Switch id={i.key} checked={prefs[i.key]} onChange={(e) => setPrefs({ ...prefs, [i.key]: e.target.checked })} />
              </Box>
            </Fragment>
          ))}
        </SectionCard>
      ))}
      <Button variant="contained" onClick={save} loading={saving} sx={{ justifySelf: 'end' }}>Tercihleri Kaydet</Button>
    </Box>
  );
}

export default function NotificationSettingsPage() {
  const { data, loading } = useAsync(() => notificationService.getPreferences());
  return (
    <>
      <PageTitle title="Bildirim Tercihlerim" />
      {loading || !data ? <PageLoader /> : <PreferencesForm initial={data} />}
    </>
  );
}
