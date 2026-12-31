'use client';
import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { cost, empty, labels, type Offer } from '@/lib/premium';
import { current, type Snapshot } from '@/lib/spot';
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const keys = Object.keys(labels) as (keyof Offer)[];
export default function Offers() {
  const [offers, set] = useState([empty, empty]);
  const [spot, update] = useState('');
  const [status, note] = useState('Requesting spot…');
  const [busy, loading] = useState(true);
  const version = useRef(0);
  const counted = useRef(false);
  async function refresh() {
    const id = ++version.current;
    loading(true);
    try {
      const response = await fetch('/api/spot', {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      const q: Snapshot = response.ok ? await response.json() : {};
      if (!q.XAG || !current(q.XAG, Date.now())) throw Error();
      if (version.current !== id) return;
      update(String(q.XAG.price));
      note('Frozen · ' + q.XAG.updatedAt.slice(0, 19).replace('T', ' ') + ' UTC');
    } catch {
      if (version.current === id)
        note('No fresh quote. Check the current input or enter spot manually.');
    } finally {
      if (version.current === id) loading(false);
    }
  }
  useEffect(() => {
    void refresh();
    return () => {
      version.current++;
    };
  }, []);
  const results = offers.map((o) => cost(o, Number(spot)));
  const [a, b] = results;
  const ready = !!a && !!b;
  useEffect(() => {
    if (ready && !counted.current) {
      counted.current = true;
      track('Offers compared');
    }
  }, [ready]);
  return (
    <>
      <div className="reference">
        <label>
          Silver spot ($ per fine troy oz)
          <input
            type="number"
            min="0"
            step="any"
            value={spot}
            onChange={(e) => {
              version.current++;
              loading(false);
              update(e.target.value);
              note('Manual reference');
            }}
          />
        </label>
        <button disabled={busy} onClick={refresh}>
          Refresh spot
        </button>
        <div role="status">
          {status}
          <br />
          <a href="https://gold-api.com/">Gold API ↗</a> · Both offers use this fixed price.
        </div>
      </div>
      <div className="offers">
        {offers.map((o, i) => {
          const result = results[i];
          return (
            <fieldset key={i}>
              <legend>Offer {i ? 'B' : 'A'}</legend>
              <div className="fields">
                {keys.map((key) => (
                  <label key={key}>
                    {labels[key]}
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step={key === 'quantity' ? 1 : key === 'weight' ? 'any' : 0.01}
                      placeholder="0"
                      value={o[key]}
                      onChange={(e) => {
                        const value = e.target.value;
                        set(offers.map((item, j) => (i === j ? { ...item, [key]: value } : item)));
                      }}
                    />
                  </label>
                ))}
              </div>
              {result ? (
                <dl>
                  {[
                    ['Total paid', usd.format(result.total)],
                    ['Fine troy ounces', String(result.ounces)],
                    ['Cost per ounce', usd.format(result.unit)],
                    [
                      'Premium per ounce',
                      usd.format(result.premium) + ' (' + result.percent.toFixed(2) + '%)',
                    ],
                  ].map(([name, value]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>
                  Use a positive spot, whole quantity, weight and item price. Enter nonnegative
                  costs in dollars and cents.
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
      <div className="verdict" aria-live="polite">
        {a && b
          ? Math.abs(a.unit - b.unit) < 0.005
            ? 'Same cost per ounce to within half a cent.'
            : 'Offer ' +
              (a.unit < b.unit ? 'A' : 'B') +
              ' costs ' +
              usd.format(Math.abs(a.unit - b.unit)) +
              ' less per fine ounce.'
          : 'Enter both offers to compare.'}
        {a &&
          b &&
          a.ounces === b.ounces &&
          a.total !== b.total &&
          ' Difference per order: ' + usd.format(Math.abs(a.total - b.total)) + '.'}
      </div>
      <p>
        Only this page holds your entries. Reload to clear them. We count completed comparisons
        without recording amounts or weights.
      </p>
    </>
  );
}
