'use client';
import { useState } from 'react';
export default function Ratio() {
  const [gold, g] = useState('');
  const [silver, s] = useState('');
  const value = Number(gold) / Number(silver);
  return (
    <>
      <p>
        Enter prices per troy ounce in the same currency at the same time. The result shows how many
        ounces of silver equal one ounce of gold.
      </p>
      <label>
        Gold price
        <input type="number" min="0" step="any" value={gold} onChange={(e) => g(e.target.value)} />
      </label>
      <label>
        Silver price
        <input
          type="number"
          min="0"
          step="any"
          value={silver}
          onChange={(e) => s(e.target.value)}
        />
      </label>
      <output>
        {Number(gold) > 0 && Number(silver) > 0 && isFinite(value)
          ? value.toFixed(2) + ' : 1'
          : 'Enter two positive prices'}
      </output>
    </>
  );
}
