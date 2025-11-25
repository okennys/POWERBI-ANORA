import React, { useState, useMemo, useEffect, useRef } from 'react';
import { FilterBar } from './components/FilterBar';
import { KPICard } from './components/KPICard';
import { ChartsSection } from './components/ChartsSection';
import { processData, csvToJSON, formatCurrency, formatNumber, formatPercent } from './utils/parser';
import { ProcessedRow, ChannelType } from './types';
import { UploadCloud, DollarSign, Moon, Calendar, TrendingUp, Activity, FileSpreadsheet, Info, Download } from 'lucide-react';
import html2canvas from 'html2canvas';

const SAMPLE_CSV = `DATA,Quantidade de apartamentos,Prédio,Região,Noites vazias,Noites vendidas,Ocupação Mensal,Ocupação Diária,Receita por prédio,Diária média,Airbnb,Booking,Expedia,WebReady,Reserva Direta,Prorrogação de Reserva,LongStay,Unknown
14/11/2025,116,APS,Alphaville,1.784,1.696,48.74%,63.79%,"R$ 331,68",212,266,28,0,1,2,1,0,0
14/11/2025,12,BGV,Alphaville,200,160,44.44%,41.67%,"R$ 158,43",4,11,5,0,0,0,0,0,0
14/11/2025,18,QSA,Alphaville,245,295,54.63%,35.14%,"R$ 166,42",48,53,1,1,0,0,0,0,0
14/11/2025,11,SEQ,Alphaville,106,224,67.88%,81.82%,"R$ 393,26",16,46,20,0,0,0,1,0,0
14/11/2025,5,SOL,Alphaville,63,87,58.00%,40.00%,"R$ 351,61",9,16,0,0,0,0,0,0,0
14/11/2025,45,STD,Alphaville,990,870,46.77%,61.29%,"R$ 315,95",145,97,38,1,1,0,0,0,0
14/11/2025,1,ADB,São Paulo,6,24,48.74%,63.79%,"R$ 202,93",0,7,2,0,0,0,0,1,0
14/11/2025,1,ADD,São Paulo,9,21,70%,0%,"R$ 352,63",5,0,1,0,0,0,0,0,0
14/11/2025,1,AGA,São Paulo,13,17,56.67%,0%,"R$ 229,52",1,4,0,0,0,0,0,0
14/11/2025,1,BCI,São Paulo,10,20,66.67%,100%,"R$ 331,27",6,1,1,0,0,0,0,0
14/11/2025,3,BEN,São Paulo,62,28,31.11%,66.70%,"R$ 78,79",1,8,1,0,0,0,0,0
14/11/2025,4,BTT,São Paulo,46,74,61.67%,75%,"R$ 378,97",11,10,3,0,0,0,0,0
14/11/2025,3,CHP,São Paulo,27,67,70%,100%,"R$ 401,37",4,6,4,0,0,0,0,0
14/11/2025,10,DSG,São Paulo,757,203,21.15%,21.90%,"R$ 124,28",9,31,8,0,0,0,2,0
14/11/2025,11,DVN,São Paulo,282,168,37.33%,40%,"R$ 337,45",27,11,9,0,0,2,0,0
14/11/2025,1,FYM,São Paulo,15,15,50%,100%,"R$ 228,25",3,1,0,0,0,0,0,0
14/11/2025,1,GBL,São Paulo,26,4,13.33%,0%,"R$ 266,01",1,0,0,0,0,0,0,0
14/11/2025,1,GCB,São Paulo,15,15,50%,47.70%,"R$ 137,52",1,0,3,0,0,0,0,0
14/11/2025,2,GPP,São Paulo,37,23,38.33%,50%,"R$ 392,11",1,2,5,0,0,0,0,0
14/11/2025,1,LDM,São Paulo,3,27,90%,100%,"R$ 352,74",5,2,0,0,0,0,0,0
14/11/2025,5,LFR,São Paulo,110,70,39%,40%,"R$ 316,09",1,18,0,0,0,0,0,0
14/11/2025,1,MBV,São Paulo,11,19,63.33%,100%,"R$ 176,85",2,0,4,0,0,0,0,0
14/11/2025,3,MNU,São Paulo,31,59,65.56%,0%,"R$ 314,81",1,13,5,0,0,0,0,0
14/11/2025,1,MTP,São Paulo,14,16,53.33%,100%,"R$ 274,34",0,5,2,0,0,0,0,0
14/11/2025,1,NVO,São Paulo,12,18,60%,100%,"R$ 219,39",3,1,1,0,0,0,0,0
14/11/2025,1,OFP,São Paulo,7,23,76.67%,100%,"R$ 370,94",3,1,0,0,0,0,0,0
14/11/2025,10,SSP,São Paulo,178,182,50.56%,66.70%,"R$ 131,49",49,7,0,0,0,0,0,0
14/11/2025,1,SLM,São Paulo,11,19,63.33%,100%,"R$ 257,01",1,1,3,0,0,0,0,0
14/11/2025,1,TPZ,São Paulo,16,14,46.67%,0%,"R$ 115,87",2,3,0,0,1,0,0,0
14/11/2025,2,VNO,São Paulo,27,33,55%,100%,"R$ 235,82",5,4,5,0,0,0,0,0
14/11/2025,1,VON,São Paulo,17,13,43.33%,0%,"R$ 0,00",1,1,3,0,0,0,0,0
14/11/2025,5,VVN,São Paulo,39,111,74%,100%,"R$ 240,95",20,2,4,0,0,0,0,1
14/11/2025,1,ZCM,São Paulo,4,27,87.10%,0%,"R$ 43,92",4,1,2,0,0,0,0,0
17/11/2025,115,Sky - Geral,Sky,1.302,2.298,63.83%,47.8%,"R$ 825.486,79","R$ 359,22",195,441,93,7,8,9,0,0
14/11/2025,16,Sky - Executivo,Sky,178,302,62.92%,50.00%,"R$ 96.513,95","R$ 319,58",,,,,,,,
14/11/2025,7,Sky - Family,Sky,74,136,64.76%,85.70%,"R$ 83.343,52","R$ 612,82",,,,,,,,
14/11/2025,27,Sky - Luxo,Sky,436,374,46.17%,37.00%,"R$ 139.485,04","R$ 372,95",,,,,,,,
14/11/2025,9,Sky - PNE,Sky,123,147,54.44%,55.60%,"R$ 29.146,42","R$ 198,27",,,,,,,,
14/11/2025,41,Sky - Standard,Sky,385,845,68.70%,95.10%,"R$ 279.419,49","R$ 330,67",,,,,,,,
14/11/2025,15,Sky - Twin,Sky,81,369,82%,100.00%,"R$ 127.506,35","R$ 345,55",,,,,,,,
17/11/2025,16,Sky - Executivo,Sky,137,343,71.46%,31.3%,"R$ 111.626,66","R$ 325,44",39,41,22,1,0,2,0,0
17/11/2025,7,Sky - Family,Sky,69,141,67.14%,71.4%,"R$ 24.563,80","R$ 174,21",16,23,4,0,4,0,0,0
17/11/2025,27,Sky - Luxo,Sky,418,392,48%,29.6%,"R$ 146.014,34","R$ 372,49",41,47,38,2,1,0,0,0
17/11/2025,9,Sky - PNE,Sky,122,148,54.81%,33.3%,"R$ 24.624,46","R$ 166,38",2,27,6,0,1,2,0,0
17/11/2025,41,Sky - Standard,Sky,351,879,71%,51.2%,"R$ 289.564,35","R$ 329,42",63,225,6,2,8,4,0,0
17/11/2025,15,Sky - Twin,Sky,64,386,85.78%,86.7%,"R$ 133.357,94","R$ 345,49",33,77,20,2,0,1,0,0`;

const App: React.FC = () => {
  const [googleSheetLink, setGoogleSheetLink] = useState('');
  const [allData, setAllData] = useState<ProcessedRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedBuilding, setSelectedBuilding] = useState('All');
  const [selectedChannel, setSelectedChannel] = useState<ChannelType>(ChannelType.ALL);

  // Ref for Exporting
  const dashboardRef = useRef<HTMLDivElement>(null);

  // Auto-fix Google Sheet Links
  const getCleanLink = (link: string) => {
    let url = link.trim();
    if (!url) return '';
    if (url.includes('/edit')) {
      return url.split('/edit')[0] + '/export?format=csv';
    }
    if (url.includes('/pub') && !url.includes('output=csv')) {
       return url + (url.includes('?') ? '&' : '?') + 'output=csv';
    }
    return url;
  };

  const loadData = (csvText: string) => {
    try {
      const rawRows = csvToJSON(csvText);
      const processed = processData(rawRows);
      
      if (processed.length === 0) {
        throw new Error("Nenhum dado válido encontrado. Verifique o formato do CSV.");
      }

      processed.sort((a, b) => a.date.getTime() - b.date.getTime());
      setAllData(processed);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Erro ao processar dados. Verifique os cabeçalhos da planilha.");
    }
  };

  const handleFetchData = async () => {
    if (!googleSheetLink) return;
    setLoading(true);
    setError(null);
    const fetchUrl = getCleanLink(googleSheetLink);
    try {
      const response = await fetch(fetchUrl);
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      const csvText = await response.text();
      loadData(csvText);
    } catch (err: any) {
      console.error(err);
      setError("Falha ao carregar link. Verifique permissões.");
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setLoading(true);
    setTimeout(() => {
      loadData(SAMPLE_CSV);
      setLoading(false);
      setGoogleSheetLink("(Dados de Exemplo Carregados)");
    }, 500);
  };

  const handleExport = async () => {
    if (!dashboardRef.current) return;
    
    setExporting(true);
    
    // Give time for any UI updates to settle (switching selects to divs)
    await new Promise(resolve => setTimeout(resolve, 500)); 

    try {
      const element = dashboardRef.current;
      
      // Save current scroll position
      const scrollY = window.scrollY;
      
      // Scroll top for clean capture
      window.scrollTo(0, 0);

      const canvas = await html2canvas(element, {
        backgroundColor: '#1A1E49',
        scale: 2, 
        useCORS: true,
        logging: false,
        // Ensure we capture the full scroll height of the element
        height: element.scrollHeight,
        windowHeight: element.scrollHeight + 100, // Add buffer to window height
        scrollY: 0, // Reset scrollY offset for capture
        x: 0,
        y: 0
      });
      
      // Restore scroll
      window.scrollTo(0, scrollY);

      const image = canvas.toDataURL("image/png");
      const link = document.createElement('a');
      link.href = image;
      link.download = `Relatorio_Ocupacao_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.png`;
      link.click();
    } catch (err) {
      console.error("Erro ao exportar:", err);
      alert("Não foi possível gerar a imagem.");
    } finally {
      setExporting(false);
    }
  };

  // Reset Building when Region changes
  useEffect(() => {
    setSelectedBuilding('All');
  }, [selectedRegion]);

  // Derived Filter Options
  const { uniqueRegions, uniqueBuildings } = useMemo(() => {
    const regions = new Set<string>();
    const buildings = new Set<string>();
    
    // 1. Get all unique regions
    allData.forEach(row => {
      if (row.region) regions.add(row.region);
    });

    // 2. Get buildings based on Selected Region
    allData.forEach(row => {
      if (selectedRegion === 'All' || row.region === selectedRegion) {
        if (row.building) buildings.add(row.building);
      }
    });

    return {
      uniqueRegions: Array.from(regions).sort(),
      uniqueBuildings: Array.from(buildings).sort(),
    };
  }, [allData, selectedRegion]);

  // Filtering Logic - Step 1: Filter by Region/Building
  const filteredRows = useMemo(() => {
    return allData.filter(row => {
      if (selectedRegion !== 'All' && row.region !== selectedRegion) return false;
      if (selectedBuilding !== 'All' && row.building !== selectedBuilding) return false;
      return true;
    });
  }, [allData, selectedRegion, selectedBuilding]);

  // Snapshot Logic - Step 2: Get the LATEST row for each building in the filtered set
  // This is crucial to avoid double counting history. We only want the current status.
  const snapshotData = useMemo(() => {
    const latestMap = new Map<string, ProcessedRow>();
    filteredRows.forEach(row => {
      const existing = latestMap.get(row.building);
      // If we don't have this building yet, OR this row is newer than what we have
      if (!existing || row.date > existing.date) {
        latestMap.set(row.building, row);
      }
    });
    return Array.from(latestMap.values());
  }, [filteredRows]);

  // KPI Calculations (Based on Snapshot Data)
  const metrics = useMemo(() => {
    let totalRev = 0;      // Column H
    let totalEmpty = 0;    // Column D
    let totalSold = 0;     // Column E (Needed for weighted ADR)
    let weightedOccupancySum = 0;
    let totalCapacity = 0;

    snapshotData.forEach(row => {
      // Receita Total (Col H)
      totalRev += row.revenue;
      
      // Noites Vazias (Col D)
      totalEmpty += row.emptyNights;
      
      // Noites Vendidas (Col E) - Used for calculations
      totalSold += row.soldNights;

      // Capacity for this row
      const rowCap = row.emptyNights + row.soldNights;
      totalCapacity += rowCap;
    });

    // Average Daily Rate (Diária Média - Col I)
    let finalAdr = 0;
    if (snapshotData.length === 1) {
      finalAdr = snapshotData[0].adrRaw;
    } else {
      finalAdr = totalSold > 0 ? totalRev / totalSold : 0;
    }

    // Occupancy (Ocupação Mensal - Col F)
    let finalOcc = 0;
    if (snapshotData.length === 1) {
      finalOcc = snapshotData[0].occupancyMonthly;
    } else {
      finalOcc = totalCapacity > 0 ? (totalSold / totalCapacity) * 100 : 0;
    }

    return {
      totalRevenue: totalRev,
      totalEmptyNights: totalEmpty,
      totalSoldNights: totalSold,
      occupancyRate: finalOcc,
      averageDailyRate: finalAdr,
    };
  }, [snapshotData]);

  // Last update date found in the filtered data
  const referenceDateDisplay = useMemo(() => {
    if (snapshotData.length === 0) return '';
    const maxTime = Math.max(...snapshotData.map(d => d.date.getTime()));
    return new Date(maxTime).toLocaleDateString('pt-BR');
  }, [snapshotData]);

  return (
    <div className="min-h-screen bg-[#1A1E49] pb-20 font-sans">
      
      {/* Input Section */}
      <div className="bg-[#15183d] p-6 border-b border-gray-800 shadow-md">
        <div className="container mx-auto">
          <div className="flex flex-col xl:flex-row gap-6 items-start xl:items-center justify-between">
            <div className="text-sm text-gray-300 space-y-1">
              <h2 className="text-white font-bold text-lg mb-2 flex items-center gap-2">
                <FileSpreadsheet className="text-[#F41972]" /> 
                Conectar Planilha
              </h2>
              <p>Cole o link da sua planilha Google.</p>
            </div>
            <div className="flex flex-col sm:flex-row w-full xl:w-1/2 gap-3">
              <input 
                type="text" 
                placeholder="Link da Planilha..." 
                className="flex-1 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-[#F41972] focus:ring-1 focus:ring-[#F41972] text-sm"
                value={googleSheetLink}
                onChange={(e) => setGoogleSheetLink(e.target.value)}
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleFetchData}
                  disabled={loading}
                  className="bg-[#F41972] hover:bg-[#d61663] text-white px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap shadow-lg shadow-[#F41972]/20"
                >
                  {loading ? '...' : <><UploadCloud size={18} /> Sincronizar</>}
                </button>
                <button 
                  onClick={loadSampleData}
                  className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-semibold transition-all text-sm whitespace-nowrap border border-white/10"
                >
                  Exemplo
                </button>
                 <button 
                  onClick={handleExport}
                  disabled={snapshotData.length === 0 || exporting}
                  className="bg-transparent border border-[#F41972] text-[#F41972] hover:bg-[#F41972]/10 px-4 py-2 rounded-lg font-semibold transition-all text-sm whitespace-nowrap disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                  title="Exportar tela atual como imagem"
                >
                  {exporting ? 'Gerando...' : <><Download size={18} /> Exportar</>}
                </button>
              </div>
            </div>
          </div>
          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 text-sm flex items-center gap-2">
              ⚠️ {error}
            </div>
          )}
        </div>
      </div>

      {/* Main Content (Wrapped for Export) */}
      <div ref={dashboardRef} className="container mx-auto px-4 mt-8 bg-[#1A1E49] p-4">
        
        <FilterBar 
          regions={uniqueRegions}
          buildings={uniqueBuildings}
          selectedRegion={selectedRegion}
          selectedBuilding={selectedBuilding}
          selectedChannel={selectedChannel}
          onRegionChange={setSelectedRegion}
          onBuildingChange={setSelectedBuilding}
          onChannelChange={setSelectedChannel}
          isExporting={exporting}
        />

        {referenceDateDisplay && (
          <div className="mb-4 flex items-center gap-2 text-sm text-gray-400 bg-white/5 p-2 rounded-lg border border-white/10 w-fit">
            <Info size={16} className="text-[#F41972]" />
            <span>
              Exibindo dados consolidados do mês. Última atualização: 
              <strong className="text-white ml-1">{referenceDateDisplay}</strong>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <KPICard 
            title="Diária Média" 
            value={formatCurrency(metrics.averageDailyRate)} 
            icon={<DollarSign size={20} />}
            subValue="Coluna I"
          />
          <KPICard 
            title="Noites Vazias" 
            value={formatNumber(metrics.totalEmptyNights)} 
            icon={<Moon size={20} />}
            subValue="Coluna D"
          />
          <KPICard 
            title="Ocupação Mensal" 
            value={formatPercent(metrics.occupancyRate)} 
            icon={<Calendar size={20} />}
            subValue="Coluna F"
          />
          <KPICard 
            title="Receita Total" 
            value={formatCurrency(metrics.totalRevenue)} 
            icon={<TrendingUp size={20} />}
            subValue="Coluna H"
          />
          <KPICard 
            title="Noites Vendidas" 
            value={formatNumber(metrics.totalSoldNights)} 
            icon={<Activity size={20} />}
            subValue="Coluna E"
          />
        </div>

        {/* Charts Section */}
        {snapshotData.length > 0 ? (
          <ChartsSection 
            snapshotData={snapshotData} 
            historyData={filteredRows} 
            selectedChannel={selectedChannel}
            isExporting={exporting}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-24 bg-[#1A1E49] border-2 border-dashed border-[#F41972]/20 rounded-2xl">
            <Activity className="w-16 h-16 text-[#F41972]/30 mb-4" />
            <h2 className="text-xl font-semibold text-white/60">Aguardando Dados</h2>
            <p className="text-sm text-gray-500 mt-2 max-w-md text-center">
              Cole o link da planilha ou clique em "Exemplo".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;