import { MenuItem, TextField } from '@mui/material';
import type { CategoryNode } from '../../types';
import { resolveCategory, type CategoryValue } from '../../utils/category';

interface Props {
  tree: CategoryNode[];
  value: CategoryValue;
  onChange: (value: CategoryValue) => void;
  /** Form gönderiminde FormData ile okunacaksa alan adları verilir */
  names?: { category: string; subCategory: string };
}

/** Mağaza türüne uygun ana kategori + alt kategori seçimi */
export default function CategoryPicker({ tree, value, onChange, names }: Props) {
  const root = tree.find((c) => c.name === value.category);
  const single = tree.length === 1;
  return (
    <>
      <TextField
        label="Ana Kategori"
        select
        required
        name={names?.category}
        value={value.category}
        disabled={single}
        helperText={single ? 'Mağaza türünüze göre belirlendi' : undefined}
        onChange={(e) => onChange(resolveCategory(tree, { category: e.target.value }))}
      >
        {tree.map((c) => <MenuItem key={c.id} value={c.name}>{c.name}</MenuItem>)}
      </TextField>
      {/* disabled alan FormData'ya girmez: tek kategoride değeri gizli alanla gönder */}
      {single && names && <input type="hidden" name={names.category} value={value.category} />}
      <TextField
        label="Alt Kategori"
        select
        required
        name={names?.subCategory}
        value={value.subCategory}
        onChange={(e) => onChange({ ...value, subCategory: e.target.value })}
      >
        {(root?.children ?? []).map((c) => <MenuItem key={c.id} value={c.name}>{c.name}</MenuItem>)}
      </TextField>
    </>
  );
}
