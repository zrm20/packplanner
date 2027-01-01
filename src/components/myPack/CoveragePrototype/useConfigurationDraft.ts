import { useState } from 'react';

import { normalizeTag, useCoveragePrototype } from './coveragePrototype';

export default function useConfigurationDraft(onSave: () => void) {
  const { configurations, save } = useCoveragePrototype();
  const [name, setName] = useState('');
  const [rows, setRows] = useState([{ tag: '', quantity: '1' }]);
  const [error, setError] = useState('');

  function updateRow(index: number, values: Partial<(typeof rows)[number]>) {
    setRows(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...values } : row)));
  }

  function submit() {
    const trimmedName = name.trim();
    const requirements = rows.map((row) => ({
      tag: normalizeTag(row.tag),
      minimum: Number(row.quantity),
    }));

    if (
      !trimmedName ||
      configurations.some((configuration) => configuration.name === trimmedName)
    ) {
      setError('Enter a unique configuration name.');
      return;
    }
    if (
      requirements.some(({ tag, minimum }) => !tag || !Number.isSafeInteger(minimum) || minimum < 1)
    ) {
      setError('Give each requirement a tag and a positive whole quantity.');
      return;
    }
    if (new Set(requirements.map(({ tag }) => tag)).size !== requirements.length) {
      setError('Use each tag once per configuration.');
      return;
    }

    save({ name: trimmedName, requirements });
    onSave();
  }

  return {
    name,
    setName,
    rows,
    updateRow,
    error,
    submit,
    addRow: () => setRows([...rows, { tag: '', quantity: '1' }]),
    removeRow: (index: number) => setRows(rows.filter((_, rowIndex) => rowIndex !== index)),
  };
}
