import { ProcessedRow, RawRow } from '../types';

// Helper to normalize headers (remove accents, lowercase, trim)
const normalizeKey = (key: string): string => {
  return key
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
};

// Robust number parser
export const parseBrNumber = (val: string | undefined): number => {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  
  let clean = val.trim();
  clean = clean.replace(/[R$\s%]/g, '');
  if (!clean) return 0;

  const lastCommaIndex = clean.lastIndexOf(',');
  const lastDotIndex = clean.lastIndexOf('.');
  
  if (lastCommaIndex > lastDotIndex) {
    clean = clean.replace(/\./g, '').replace(',', '.');
  } else if (lastDotIndex > lastCommaIndex && lastCommaIndex > -1) {
    clean = clean.replace(/,/g, '');
  } else if (lastCommaIndex === -1 && lastDotIndex > -1) {
    const parts = clean.split('.');
    if (parts.length > 1 && parts[parts.length - 1].length === 3) {
       clean = clean.replace(/\./g, '');
    }
  } else if (lastCommaIndex > -1) {
    clean = clean.replace(',', '.');
  }

  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
};

export const parseBrDate = (dateStr: string): Date => {
  if (!dateStr) return new Date();
  try {
    const cleanDate = dateStr.trim();
    const parts = cleanDate.split('/');
    if (parts.length === 3) {
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    const isoParts = cleanDate.split('-');
    if (isoParts.length === 3) {
      return new Date(parseInt(isoParts[0]), parseInt(isoParts[1]) - 1, parseInt(isoParts[2]));
    }
  } catch (e) {
    return new Date();
  }
  return new Date();
};

export const csvToJSON = (csv: string): RawRow[] => {
  const lines = csv.split(/\r?\n/);
  if (lines.length < 2) return [];

  const rawHeaders = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const headerMap: Record<string, number> = {};
  rawHeaders.forEach((h, i) => {
    headerMap[normalizeKey(h)] = i;
  });

  const result: RawRow[] = [];

  const splitCSVLine = (line: string): string[] => {
    const res: string[] = [];
    let current = '';
    let inQuote = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuote = !inQuote;
      } else if (char === ',' && !inQuote) {
        res.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    res.push(current);
    return res.map(c => c.trim().replace(/^"|"$/g, ''));
  };

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = splitCSVLine(lines[i]);
    const row: any = {};
    Object.keys(headerMap).forEach(normKey => {
      const idx = headerMap[normKey];
      if (idx < values.length) {
        row[normKey] = values[idx];
      }
    });
    rawHeaders.forEach((h, idx) => {
       if (idx < values.length) {
         row[h] = values[idx];
       }
    });
    result.push(row);
  }
  return result;
};

export const processData = (rawRows: RawRow[]): ProcessedRow[] => {
  return rawRows.map((row, index) => {
    const getVal = (keys: string[]) => {
      for (const k of keys) {
        const n = normalizeKey(k);
        if (row[n] !== undefined) return row[n];
        if (row[k] !== undefined) return row[k];
      }
      return undefined;
    };

    const dateStr = getVal(['DATA', 'Data', 'date']) || '';
    const date = parseBrDate(dateStr);
    
    // Explicit Column Mapping
    const revenue = parseBrNumber(getVal(['Receita por prédio', 'Receita'])); // Col H
    const emptyNights = parseBrNumber(getVal(['Noites vazias'])); // Col D
    const soldNights = parseBrNumber(getVal(['Noites vendidas'])); // Col E
    const occupancyMonthly = parseBrNumber(getVal(['Ocupação Mensal'])); // Col F
    const adrRaw = parseBrNumber(getVal(['Diária média'])); // Col I

    // Building & Region Logic
    let building = getVal(['Prédio', 'Predio']) || 'Desconhecido'; // Col B
    let region = getVal(['Região', 'Regiao']) || 'Desconhecido'; // Col C

    // Force 'Sky' Region Logic
    if (building.toUpperCase().startsWith('SKY')) {
      region = 'Sky';
    } else if (region.toLowerCase().includes('paulo')) {
      region = 'São Paulo';
    } else if (region.toLowerCase().includes('alphaville')) {
      region = 'Alphaville';
    }

    // Channels (Cols J - Q)
    const airbnb = parseBrNumber(getVal(['Airbnb'])); 
    const booking = parseBrNumber(getVal(['Booking']));
    const expedia = parseBrNumber(getVal(['Expedia']));
    const webReady = parseBrNumber(getVal(['WebReady']));
    const direct = parseBrNumber(getVal(['Reserva Direta']));
    const extension = parseBrNumber(getVal(['Prorrogação de Reserva']));
    const longStay = parseBrNumber(getVal(['LongStay']));
    const unknown = parseBrNumber(getVal(['Unknown']));

    return {
      id: `row-${index}`,
      date,
      dateString: dateStr,
      building,
      region,
      emptyNights,
      soldNights,
      occupancyMonthly,
      revenue,
      adrRaw,
      airbnb,
      booking,
      expedia,
      webReady,
      directReservation: direct,
      extension,
      longStay,
      unknown,
    };
  });
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatNumber = (value: number) => {
  return new Intl.NumberFormat('pt-BR').format(value);
};

export const formatPercent = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(value / 100); 
};