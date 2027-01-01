import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { lineKey, lineLabel, parseLineKey, type OrderItem, type OrderOption } from './orderMenu';
import { formatRinggit } from './whatsapp';

export type OrderMode = 'takeaway' | 'dine-in';

export type OrderDetails = {
  mode: OrderMode;
  name: string;
  /** 'asap' or a slot value from pickupTimes.ts. */
  time: string;
  notes: string;
};

export type OrderLine = {
  key: string;
  item: OrderItem;
  option: OrderOption;
  quantity: number;
  label: string;
  total: number;
};

type OrderState = {
  lines: OrderLine[];
  itemCount: number;
  subtotal: number;
  details: OrderDetails;
  quantityOf: (itemId: string, optionId: string) => number;
  setQuantity: (itemId: string, optionId: string, quantity: number) => void;
  add: (itemId: string, optionId: string) => void;
  clear: () => void;
  updateDetails: (patch: Partial<OrderDetails>) => void;
  /** Bumps each time something is added, so the cart can acknowledge it. */
  addedTick: number;
};

const STORAGE_KEY = 'joy-order-v1';
const MAX_QUANTITY = 99;

const defaultDetails: OrderDetails = { mode: 'takeaway', name: '', time: '', notes: '' };

const OrderContext = createContext<OrderState | null>(null);

function readSaved(): { quantities: Record<string, number>; name: string } | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { quantities?: Record<string, number>; name?: string };
    const quantities: Record<string, number> = {};
    for (const [key, quantity] of Object.entries(saved.quantities ?? {})) {
      // Drop lines for items that have left the menu since the visit.
      if (parseLineKey(key) && Number.isInteger(quantity) && quantity > 0) {
        quantities[key] = Math.min(quantity, MAX_QUANTITY);
      }
    }
    return { quantities, name: typeof saved.name === 'string' ? saved.name : '' };
  } catch {
    return null;
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [details, setDetails] = useState<OrderDetails>(defaultDetails);
  const [addedTick, setAddedTick] = useState(0);
  // State, not a ref: the save effect must not run in the same commit as the
  // restore, or it writes the empty starting order over the saved one.
  const [loaded, setLoaded] = useState(false);

  // Restore after hydration so the prerendered markup (an empty order) matches.
  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setQuantities(saved.quantities);
      setDetails((current) => ({ ...current, name: saved.name }));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ quantities, name: details.name }),
      );
    } catch {
      // Private mode or storage disabled: the order still works for this visit.
    }
  }, [loaded, quantities, details.name]);

  const setQuantity = useCallback((itemId: string, optionId: string, quantity: number) => {
    const key = lineKey(itemId, optionId);
    setQuantities((current) => {
      const next = { ...current };
      const clamped = Math.max(0, Math.min(MAX_QUANTITY, Math.round(quantity)));
      if (clamped === 0) delete next[key];
      else next[key] = clamped;
      return next;
    });
  }, []);

  const add = useCallback((itemId: string, optionId: string) => {
    const key = lineKey(itemId, optionId);
    setQuantities((current) => ({
      ...current,
      [key]: Math.min(MAX_QUANTITY, (current[key] ?? 0) + 1),
    }));
    setAddedTick((tick) => tick + 1);
  }, []);

  const clear = useCallback(() => {
    setQuantities({});
    setDetails(defaultDetails);
  }, []);

  const updateDetails = useCallback(
    (patch: Partial<OrderDetails>) => setDetails((current) => ({ ...current, ...patch })),
    [],
  );

  const value = useMemo<OrderState>(() => {
    const lines: OrderLine[] = [];
    for (const [key, quantity] of Object.entries(quantities)) {
      const parsed = parseLineKey(key);
      if (!parsed) continue;
      lines.push({
        key,
        item: parsed.item,
        option: parsed.option,
        quantity,
        label: lineLabel(parsed.item, parsed.option),
        total: parsed.option.price * quantity,
      });
    }
    return {
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.total, 0),
      details,
      quantityOf: (itemId, optionId) => quantities[lineKey(itemId, optionId)] ?? 0,
      setQuantity,
      add,
      clear,
      updateDetails,
      addedTick,
    };
  }, [quantities, details, setQuantity, add, clear, updateDetails, addedTick]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrder must be used inside <OrderProvider>.');
  return context;
}

/** `timeLabel` is the slot as people read it, e.g. 'Today, 12:30 PM'. */
export function buildOrderMessage(
  lines: OrderLine[],
  subtotal: number,
  details: OrderDetails,
  timeLabel: string,
) {
  const isTakeaway = details.mode === 'takeaway';

  const rows = [
    'Hi JOY Dim Sum Kiara Bay! I would like to order:',
    '',
    ...lines.map((line) => `${line.quantity} x ${line.label} - ${formatRinggit(line.total)}`),
    '',
    `*Estimated total: ${formatRinggit(subtotal)}*`,
    '',
    `Order type: ${isTakeaway ? 'Takeaway' : 'Dine-in'}`,
    `${isTakeaway ? 'Pickup time' : 'Arriving'}: ${timeLabel}`,
  ];
  if (details.name.trim()) rows.push(`Name: ${details.name.trim()}`);
  if (details.notes.trim()) rows.push(`Notes: ${details.notes.trim()}`);
  rows.push('', 'Please confirm availability and the final total. Thank you!');

  return rows.join('\n');
}
