import { useState, useEffect, useRef } from 'react';
import client from '../../api/client';

export default function CategoryDropdown({ value, onChange, transactionType }) {
  const [search, setSearch] = useState('');
  const [allCategories, setAllCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState('');
  const [customText, setCustomText] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    client.get('/categories').then(res => {
      const builtin = res.data.builtin.map(c => ({
        value: c.slug,
        label: c.label,
        type: c.type,
        isCustom: false,
      }));
      const custom = res.data.custom.map(c => ({
        value: `custom_${c.id}`,
        label: c.name,
        type: 'both',
        isCustom: true,
        id: c.id,
      }));
      setAllCategories([...builtin, ...custom]);
    }).catch(() => {});
  }, []);

  // Update label when value changes externally
  useEffect(() => {
    if (!value) { setSelectedLabel(''); setSearch(''); return; }
    const found = allCategories.find(c => c.value === value);
    if (found) { setSelectedLabel(found.label); setSearch(found.label); }
  }, [value, allCategories]);

  // Filter by search text and transaction type
  const filtered = allCategories.filter(c => {
    const matchesSearch = c.label.toLowerCase().includes(search.toLowerCase());
    const matchesType = !transactionType || c.type === 'both' || c.type === transactionType;
    return matchesSearch && matchesType;
  });

  function selectCategory(cat) {
    onChange(cat.value, null);
    setSelectedLabel(cat.label);
    setSearch(cat.label);
    setOpen(false);
    setCustomText('');
  }

  function handleSearchChange(e) {
    setSearch(e.target.value);
    setOpen(true);
    if (e.target.value === '') {
      onChange('', null);
      setSelectedLabel('');
    }
  }

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        // Restore label if user typed and didn't select
        if (selectedLabel) setSearch(selectedLabel);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [selectedLabel]);

  const isOthers = value === 'others';

  async function handleCustomSave() {
    if (!customText.trim()) return;
    try {
      const res = await client.post('/categories/custom', { name: customText.trim() });
      const newCat = { value: `custom_${res.data.id}`, label: res.data.name, type: 'both', isCustom: true, id: res.data.id };
      setAllCategories(prev => {
        const exists = prev.find(c => c.value === newCat.value);
        return exists ? prev : [...prev, newCat];
      });
      onChange(newCat.value, res.data.id);
      setSelectedLabel(newCat.label);
      setSearch(newCat.label);
      setCustomText('');
    } catch {}
  }

  return (
    <div className="category-dropdown" ref={wrapperRef}>
      <input
        type="text"
        value={search}
        onChange={handleSearchChange}
        onFocus={() => setOpen(true)}
        placeholder="Search category..."
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <ul className="category-list">
          {filtered.map(cat => (
            <li
              key={cat.value}
              className={cat.value === value ? 'active' : ''}
              onMouseDown={e => { e.preventDefault(); selectCategory(cat); }}
            >
              {cat.label}
            </li>
          ))}
        </ul>
      )}
      {isOthers && (
        <div className="custom-category-input">
          <input
            type="text"
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            placeholder="Type custom category name..."
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleCustomSave(); } }}
          />
          <button type="button" onClick={handleCustomSave} className="btn-small">Add</button>
        </div>
      )}
    </div>
  );
}
