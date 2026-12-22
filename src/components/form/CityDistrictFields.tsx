import { Autocomplete, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { locationService } from '../../api/services/locationService';
import type { City, District } from '../../types';

interface Props {
  /** Kontrollü kullanım: değerleri ve değişimleri dışarıdan yönet */
  city?: string;
  district?: string;
  onChange?: (value: { city: string; district: string }) => void;
  /** FormData ile okunan formlar için input name'leri (varsayılan city / district) */
  cityName?: string;
  districtName?: string;
  defaultCity?: string;
  defaultDistrict?: string;
  required?: boolean;
  /** İlçe alanı gösterilmesin (sadece il) */
  hideDistrict?: boolean;
  cityLabel?: string;
  districtLabel?: string;
}

/** Veritabanındaki 81 il / 973 ilçeden aranabilir seçim */
export default function CityDistrictFields({
  city: cityProp, district: districtProp, onChange, cityName = 'city', districtName = 'district',
  defaultCity = '', defaultDistrict = '', required, hideDistrict, cityLabel = 'İl', districtLabel = 'İlçe',
}: Props) {
  const controlled = cityProp !== undefined;
  const [innerCity, setInnerCity] = useState(defaultCity);
  const [innerDistrict, setInnerDistrict] = useState(defaultDistrict);
  const city = controlled ? cityProp : innerCity;
  const district = (controlled ? districtProp : innerDistrict) ?? '';

  const [cities, setCities] = useState<City[]>([]);
  // Yüklenen ilçeler hangi ile ait: il değişince eski liste otomatik geçersiz olur
  const [loaded, setLoaded] = useState<{ plate: number; list: District[] } | null>(null);

  useEffect(() => {
    locationService.getCities().then(setCities).catch(() => undefined);
  }, []);

  const selectedCity = cities.find((c) => c.name === city) ?? null;
  const plate = hideDistrict ? undefined : selectedCity?.plateCode;
  const districts = plate !== undefined && loaded?.plate === plate ? loaded.list : [];
  const loadingDistricts = plate !== undefined && loaded?.plate !== plate;

  useEffect(() => {
    if (plate === undefined) return;
    let active = true;
    locationService
      .getDistricts(plate)
      .then((list) => active && setLoaded({ plate, list }))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [plate]);

  const update = (next: { city: string; district: string }) => {
    if (!controlled) {
      setInnerCity(next.city);
      setInnerDistrict(next.district);
    }
    onChange?.(next);
  };

  return (
    <>
      <Autocomplete
        options={cities}
        value={selectedCity}
        getOptionLabel={(c) => c.name}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, c) => update({ city: c?.name ?? '', district: '' })}
        loading={cities.length === 0}
        noOptionsText="İl bulunamadı"
        renderInput={(params) => <TextField {...params} name={cityName} label={cityLabel} required={required} placeholder="İl seçin" />}
      />
      {!hideDistrict && (
        <Autocomplete
          options={districts}
          value={districts.find((d) => d.name === district) ?? null}
          getOptionLabel={(d) => d.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, d) => update({ city, district: d?.name ?? '' })}
          disabled={!selectedCity}
          loading={loadingDistricts}
          noOptionsText="İlçe bulunamadı"
          renderInput={(params) => (
            <TextField
              {...params}
              name={districtName}
              label={districtLabel}
              required={required}
              placeholder={selectedCity ? 'İlçe seçin' : 'Önce il seçin'}
            />
          )}
        />
      )}
    </>
  );
}
