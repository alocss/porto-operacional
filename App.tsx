import React, { useState, useEffect } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  LabelList
} from 'recharts';
import { UserRole, PortData, Berth, StorageUnit, Hold, ProductTonnage, ClientCargo, User, LogEntry, ShiftLogs, Ship, LineUpItem, SubCargoLineUp, KPI } from './types';
import { generateOperationalInsight } from './geminiService';
import { supabase } from './supabaseClient';
import { Icons } from './Icons';

// --- Visual Components ---

const ShiftLogTable = ({ logs }: { logs?: ShiftLogs }) => {
  if (!logs) return null;

  const renderLogRows = (entries: LogEntry[]) => {
    if (!entries || entries.length === 0) return (
      <tr><td colSpan={3} className="p-4 text-center text-slate-500 italic">Sem registros neste turno</td></tr>
    );
    return entries.map((entry, idx) => (
      <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
        <td className="p-3 font-medium text-white">{entry.description}</td>
        <td className="p-3 text-center font-mono text-slate-300">{entry.start}</td>
        <td className="p-3 text-center font-mono text-slate-300">{entry.end}</td>
      </tr>
    ));
  };

  return (
    <div className="w-full space-y-4">
       <div className="bg-[#0070c0] text-white font-bold text-center py-2 uppercase tracking-wide rounded-t-lg shadow-sm border border-slate-600 border-b-0">
         Registro de Paradas e Operação - {logs.date}
       </div>
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border border-slate-600 rounded-b-lg overflow-hidden bg-slate-800">
          <div className="border-b lg:border-b-0 lg:border-r border-slate-600">
             <div className="bg-slate-700/50 p-2 text-center font-bold text-slate-200 border-b border-slate-600">1º Terno</div>
             <table className="w-full text-sm">
                <thead>
                   <tr className="text-xs uppercase text-slate-500 border-b border-slate-700 bg-slate-800/50">
                      <th className="p-2 text-left w-full">Motivo</th>
                      <th className="p-2 text-center w-20">Início</th>
                      <th className="p-2 text-center w-20">Fim</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">{renderLogRows(logs.shift1)}</tbody>
             </table>
          </div>
          <div>
             <div className="bg-slate-700/50 p-2 text-center font-bold text-slate-200 border-b border-slate-600">2º Terno</div>
             <table className="w-full text-sm">
                <thead>
                   <tr className="text-xs uppercase text-slate-500 border-b border-slate-700 bg-slate-800/50">
                      <th className="p-2 text-left w-full">Motivo</th>
                      <th className="p-2 text-center w-20">Início</th>
                      <th className="p-2 text-center w-20">Fim</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">{renderLogRows(logs.shift2)}</tbody>
             </table>
          </div>
       </div>
    </div>
  );
};

const TonnageTable = ({ tonnageList }: { tonnageList: ProductTonnage[] }) => {
  const formatNum = (n: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n);
  const total0713 = tonnageList.reduce((acc, curr) => acc + curr.shifts.shift0713, 0);
  const total1319 = tonnageList.reduce((acc, curr) => acc + curr.shifts.shift1319, 0);
  const total1901 = tonnageList.reduce((acc, curr) => acc + curr.shifts.shift1901, 0);
  const total0107 = tonnageList.reduce((acc, curr) => acc + curr.shifts.shift0107, 0);
  const totalDay = tonnageList.reduce((acc, curr) => acc + curr.accumulatedDay, 0);
  const totalShip = tonnageList.reduce((acc, curr) => acc + curr.accumulatedShip, 0);

  return (
    <div className="w-full overflow-hidden rounded-lg shadow-lg border border-slate-700 font-sans text-sm">
       <div className="bg-[#0070c0] text-white font-bold text-center py-2 uppercase tracking-wide border-b border-slate-600">Volume por Arqueação</div>
       <div className="overflow-x-auto">
         <table className="w-full text-center border-collapse">
           <thead>
             <tr className="bg-[#0070c0] text-white text-xs md:text-sm">
               <th className="p-3 border-r border-slate-400 font-bold min-w-[100px]">Produto</th>
               <th className="p-3 border-r border-slate-400 font-semibold min-w-[100px]">07h às 13h</th>
               <th className="p-3 border-r border-slate-400 font-semibold min-w-[100px]">13h às 19h</th>
               <th className="p-3 border-r border-slate-400 font-semibold min-w-[100px]">19h às 01h</th>
               <th className="p-3 border-r border-slate-400 font-semibold min-w-[100px]">01h às 07h</th>
               <th className="p-3 border-r border-slate-400 font-bold min-w-[100px]">Acum. Dia</th>
               <th className="p-3 font-bold min-w-[120px]">Acum. Navio</th>
             </tr>
           </thead>
           <tbody className="bg-white text-slate-900">
             {tonnageList.map((item, idx) => (
               <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                 <td className="p-3 border-r border-slate-300 font-bold text-[#0070c0]">{item.product}</td>
                 <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.shifts.shift0713)}</td>
                 <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.shifts.shift1319)}</td>
                 <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.shifts.shift1901)}</td>
                 <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.shifts.shift0107)}</td>
                 <td className="p-3 border-r border-slate-300 font-bold">{formatNum(item.accumulatedDay)}</td>
                 <td className="p-3 font-bold">{formatNum(item.accumulatedShip)}</td>
               </tr>
             ))}
           </tbody>
           <tfoot className="bg-[#ffc000] text-slate-900 font-bold border-t-2 border-slate-800">
              <tr>
                <td className="p-3 border-r border-slate-800">TOTAL</td>
                <td className="p-3 border-r border-slate-800">{formatNum(total0713)}</td>
                <td className="p-3 border-r border-slate-800">{formatNum(total1319)}</td>
                <td className="p-3 border-r border-slate-800">{formatNum(total1901)}</td>
                <td className="p-3 border-r border-slate-800">{formatNum(total0107)}</td>
                <td className="p-3 border-r border-slate-800">{formatNum(totalDay)}</td>
                <td className="p-3">{formatNum(totalShip)}</td>
              </tr>
           </tfoot>
         </table>
       </div>
    </div>
  );
};

const ClientCargoTable = ({ clientList, berthId }: { clientList: ClientCargo[], berthId?: string }) => {
  const isTGSNorte = berthId === 'tgs-1-norte';
  const formatNum = (n: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n);

  return (
    <div className="w-full overflow-hidden rounded-lg shadow-lg border border-slate-700 font-sans text-sm">
       <div className="overflow-x-auto">
         <table className="w-full text-center border-collapse">
           <thead>
             {isTGSNorte ? (
                 <tr className="bg-[#0070c0] text-white text-xs md:text-sm">
                    <th className="p-3 border-r border-b border-slate-400 font-bold min-w-[120px]">Exportador</th>
                    <th className="p-3 border-r border-b border-slate-400 font-bold min-w-[100px]">Produto</th>
                    <th className="p-3 border-r border-b border-slate-400 font-bold min-w-[120px]">Manifestado</th>
                    <th className="p-3 border-r border-b border-slate-400 font-bold min-w-[120px]">Navio x Cliente</th>
                    <th className="p-3 border-b border-slate-400 font-bold min-w-[60px]">%</th>
                 </tr>
             ) : (
                <>
                 <tr className="bg-[#0070c0] text-white text-xs md:text-sm">
                   <th rowSpan={2} className="p-3 border-r border-b border-slate-400 font-bold min-w-[120px]">Exportador</th>
                   <th rowSpan={2} className="p-3 border-r border-b border-slate-400 font-bold min-w-[100px]">Produto</th>
                   <th rowSpan={2} className="p-3 border-r border-b border-slate-400 font-bold min-w-[120px]">Manifestado</th>
                   <th colSpan={3} className="p-2 border-b border-slate-400 font-bold">Saldo</th>
                 </tr>
                 <tr className="bg-[#0070c0] text-white text-xs md:text-sm">
                   <th className="p-2 border-r border-slate-400 font-semibold min-w-[100px]">Az x Cliente</th>
                   <th className="p-2 border-r border-slate-400 font-semibold min-w-[100px]">Volume</th>
                   <th className="p-2 font-semibold min-w-[60px]">%</th>
                 </tr>
                </>
             )}
           </thead>
           <tbody className="bg-white text-slate-900">
             {clientList.map((item, idx) => {
               if (isTGSNorte) {
                   const percent = item.manifested > 0 ? (item.accumulated / item.manifested) * 100 : 0;
                   return (
                     <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                       <td className="p-3 border-r border-slate-300 font-medium text-left pl-4">{item.exporter}</td>
                       <td className="p-3 border-r border-slate-300 font-bold text-[#0070c0]">{item.product}</td>
                       <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.manifested)}</td>
                       <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.accumulated)}</td>
                       <td className="p-3 font-bold text-slate-900">{percent.toFixed(0)}%</td>
                     </tr>
                   );
               } else {
                   const balance = item.manifested - item.accumulated;
                   const percent = item.manifested > 0 ? (balance / item.manifested) * 100 : 0;
                   return (
                     <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                       <td className="p-3 border-r border-slate-300 font-medium text-left pl-4">{item.exporter}</td>
                       <td className="p-3 border-r border-slate-300 font-bold text-[#0070c0]">{item.product}</td>
                       <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.manifested)}</td>
                       <td className="p-3 border-r border-slate-300 font-medium">{formatNum(item.accumulated)}</td>
                       <td className="p-3 border-r border-slate-300 font-medium">{formatNum(balance)}</td>
                       <td className={`p-3 font-bold ${percent < 10 ? 'text-red-500' : 'text-slate-900'}`}>{percent.toFixed(0)}%</td>
                     </tr>
                   );
               }
             })}
           </tbody>
         </table>
       </div>
    </div>
  );
};

const ShipProfileVisual = ({ holds }: { holds: Hold[] }) => {
  const formatNum = (n: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n);
  const holdWidth = 120;
  const holdHeight = 90;
  const spacing = 4;
  const numHolds = holds.length;
  const holdsTotalWidth = numHolds * (holdWidth + spacing);
  const sternWidth = 140; 
  const bowWidth = 150;
  const startX = sternWidth; 
  const width = Math.max(900, startX + holdsTotalWidth + bowWidth); 
  const height = 320; 
  const displayHolds = [...holds].sort((a, b) => b.id - a.id);
  const hullEnd = startX + holdsTotalWidth;

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="min-w-[850px] px-8 flex justify-center">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" style={{ maxWidth: '100%', overflow: 'visible' }}>
          <defs>
            <linearGradient id="hullGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="antifoulGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>
          </defs>
          <g transform="translate(30, 60)">
             <rect x="10" y="40" width="90" height="70" fill="#e2e8f0" rx="4" />
             <rect x="25" y="55" width="12" height="12" fill="#334155" rx="2" />
             <rect x="45" y="55" width="12" height="12" fill="#334155" rx="2" />
             <rect x="65" y="55" width="12" height="12" fill="#334155" rx="2" />
             <rect x="20" y="10" width="70" height="30" fill="#cbd5e1" rx="2" />
             <path d="M 25,10 L 25,-15 L 30,-15 L 30,10 Z" fill="#94a3b8" /> 
             <path d="M 25,-15 L 45,-15 L 25,-5 Z" fill="#ef4444" opacity="0.8" /> 
             <rect x="15" y="80" width="30" height="12" fill="#f59e0b" rx="6" />
          </g>
          <path d={`M 30,130 L ${hullEnd},130 C ${hullEnd + 80},130 ${hullEnd + 120},90 ${hullEnd + 130},60 L ${hullEnd + 130},130 L ${hullEnd + 110},220 L 50,220 C 30,220 30,180 30,130 Z`} fill="url(#hullGradient)" />
          <path d={`M ${hullEnd + 110},220 Q ${hullEnd + 130},230 ${hullEnd + 135},210 Q ${hullEnd + 120},200 ${hullEnd + 115},190`} fill="url(#antifoulGradient)" />
          <path d={`M 45,180 L ${hullEnd + 80},180 C ${hullEnd + 100},180 ${hullEnd + 105},190 ${hullEnd + 110},220 L 50,220 C 40,220 35,200 45,180 Z`} fill="url(#antifoulGradient)" />
          <g transform="translate(50, 210)"><path d="M0,0 L15,-10 L15,10 Z" fill="#b45309" className="animate-pulse origin-center rotate-45" /></g>
          <g transform={`translate(${startX}, 130)`}>
             {displayHolds.map((hold, index) => {
               const percentage = hold.manifest > 0 ? Math.max(0, Math.min(100, (hold.balance / hold.manifest) * 100)) : 0;
               const cargoHeight = (percentage / 100) * holdHeight;
               return (
                 <g key={hold.id} transform={`translate(${index * (holdWidth + spacing)}, 0)`} className="group">
                    <text x={holdWidth/2} y="-25" textAnchor="middle" className="fill-slate-400 text-sm font-bold">#{hold.id}</text>
                    <text x={holdWidth/2} y="-10" textAnchor="middle" className="fill-slate-300 text-[10px] font-medium uppercase tracking-wider">{hold.product}</text>
                    <rect x="0" y="0" width={holdWidth} height={holdHeight} fill="#fef3c7" stroke="#475569" strokeWidth="2" />
                    <rect x="2" y={holdHeight - cargoHeight} width={holdWidth - 4} height={cargoHeight} fill="#ef4444" className="transition-all duration-1000 ease-in-out opacity-90"/>
                    <text x={holdWidth/2} y={holdHeight / 2} textAnchor="middle" className="fill-slate-800 text-sm font-bold" style={{textShadow: '0px 0px 2px rgba(255,255,255,0.5)'}}>{hold.manifest > 0 ? formatNum(hold.balance) : "S/P"}</text>
                    <g transform={`translate(${holdWidth/2}, ${holdHeight + 25})`}>
                       {hold.manifest > 0 ? (<><text y="0" textAnchor="middle" className="fill-slate-400 text-[9px] uppercase font-bold tracking-wider">Saldo</text><text y="14" textAnchor="middle" className="fill-slate-100 text-sm font-mono font-bold">{formatNum(hold.balance)}</text></>) : null}
                    </g>
                    <rect x="0" y="-30" width={holdWidth} height={holdHeight + 80} fill="transparent" className="cursor-help"><title>{`Porão ${hold.id} - ${hold.product}\nManifestado: ${formatNum(hold.manifest)}\nRealizado: ${formatNum(hold.accumulated)}\nSaldo: ${formatNum(hold.balance)}`}</title></rect>
                 </g>
               )
             })}
          </g>
          <g transform={`translate(${startX}, 80)`}>
             {displayHolds.map((hold, index) => (
                <text key={`man-${hold.id}`} x={index * (holdWidth + spacing) + holdWidth/2} y="0" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">{hold.manifest > 0 ? formatNum(hold.manifest) : '-'}</text>
             ))}
          </g>
        </svg>
      </div>
    </div>
  );
};

const KPICard = ({ label, value, unit, colorClass = "text-white" }: { label: string, value: number, unit?: string, colorClass?: string }) => (
  <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 flex flex-col items-center justify-center min-w-[120px] flex-1 shadow-sm hover:border-slate-600 transition-colors">
    <span className={`text-3xl font-bold ${colorClass}`}>{value.toFixed(2)}</span>
    <span className="text-xs text-slate-400 uppercase tracking-wide mt-2 text-center font-semibold">{label} {unit && `(${unit})`}</span>
  </div>
);

const BerthCard: React.FC<{ berth: Berth, onClick?: () => void }> = ({ berth, onClick }) => {
  const data = [{ name: 'Completed', value: berth.ship?.progress || 0 }, { name: 'Remaining', value: 100 - (berth.ship?.progress || 0) }];
  const COLORS = ['#3b82f6', '#1e293b']; 
  const sortedStoppages = berth.ship?.topStoppages ? [...berth.ship.topStoppages].sort((a, b) => b.duration - a.duration) : [];

  return (
    <div 
      onClick={onClick}
      className={`bg-slate-800 rounded-xl border border-slate-700 flex flex-col h-full relative overflow-hidden shadow-lg transition-all ${onClick ? 'cursor-pointer hover:border-blue-500/50 hover:shadow-blue-500/10' : ''}`}
    >
      <div className="bg-slate-900/50 p-4 border-b border-slate-700/50 flex justify-between items-center">
        <div>
           <h3 className="text-slate-100 font-bold text-xl tracking-tight">{berth.name}</h3>
           {berth.ship && (
             <div className="flex flex-col gap-1 mt-1">
                <div className="flex items-center gap-2">
                   <Icons.Calendar className="w-3.5 h-3.5 text-slate-500" />
                   <div className="flex items-center gap-3 text-xs">
                     <span className="text-slate-400 font-medium">ETB: <span className="text-white font-bold">{berth.ship.etb}</span></span>
                     <span className="text-slate-600">|</span>
                     <span className="text-slate-400 font-medium">ETS: <span className="text-red-400 font-bold">{berth.ship.ets}</span></span>
                   </div>
                </div>
             </div>
           )}
        </div>
        {berth.status === 'occupied' && (
           <div className="bg-green-500/10 text-green-400 text-xs px-2.5 py-1 rounded-full border border-green-500/20 flex items-center gap-1.5 font-semibold"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>EM OPERAÇÃO</div>
        )}
        {berth.status === 'stopped' && (
           <div className="bg-amber-500/10 text-amber-400 text-xs px-2.5 py-1 rounded-full border border-green-500/20 flex items-center gap-1.5 font-semibold"><div className="w-2 h-2 rounded-full bg-amber-500"></div>OPERAÇÃO PARADA</div>
        )}
        {(berth.status === 'empty' || !berth.status) && (<div className="bg-slate-700 text-slate-400 text-xs px-2.5 py-1 rounded-full font-medium">VAZIO</div>)}
      </div>

      <div className="p-5 flex-1 flex flex-col gap-6">
        {berth.ship ? (
          <>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex-1 space-y-4 w-full">
                 <div className="flex items-center gap-3">
                   <div className="bg-blue-900/20 p-2 rounded-lg"><Icons.Ship className="w-8 h-8 text-blue-400" /></div>
                   <div className="overflow-hidden">
                      <p className="text-xs text-slate-400 uppercase font-bold">Navio</p>
                      <span className="font-bold text-lg text-white truncate block">{berth.ship.name}</span>
                   </div>
                 </div>
                 <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm border-t border-slate-700/50 pt-3">
                   <div className="flex flex-col"><span className="text-slate-500 text-xs">Manifestado</span><span className="text-white font-mono font-bold">{berth.ship.manifest.toLocaleString()}</span></div>
                   <div className="flex flex-col"><span className="text-slate-500 text-xs">Acumulado</span><span className="text-white font-mono font-bold">{berth.ship.accumulated.toLocaleString()}</span></div>
                 </div>
              </div>
              <div className="relative w-32 h-32 flex-shrink-0">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                      <Pie 
                        data={data} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius="70%" 
                        outerRadius="95%" 
                        startAngle={180} 
                        endAngle={-180} 
                        paddingAngle={0} 
                        dataKey="value" 
                        stroke="none"
                      >
                        {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                      </Pie>
                    </PieChart>
                 </ResponsiveContainer>
                 <div className="absolute inset-0 flex items-center justify-center"><span className="text-xl font-black text-white">{berth.ship.progress}%</span></div>
              </div>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-700/50">
               <p className="text-xs font-bold text-red-400 mb-3 flex items-center gap-1.5 uppercase tracking-wider"><Icons.Alert className="w-3.5 h-3.5" /> Top 3 Paradas (Horas)</p>
               <div className="h-[120px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart layout="vertical" data={sortedStoppages} margin={{ top: 5, right: 35, left: 5, bottom: 5 }}>
                     <XAxis type="number" hide />
                     <YAxis type="category" dataKey="reason" width={80} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 600}} axisLine={false} tickLine={false} />
                     <Bar dataKey="duration" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20}><LabelList dataKey="duration" position="right" fill="#ffffff" fontSize={11} fontWeight="bold" formatter={(val: number) => `${val.toFixed(1)}h`} /></Bar>
                   </BarChart>
                 </ResponsiveContainer>
               </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-600 h-64">
            <Icons.Anchor className="w-16 h-16 mb-4 opacity-10" />
            <p className="font-medium text-slate-500">Aguardando Atracação</p>
          </div>
        )}
      </div>
    </div>
  );
};

const getStatusColor = (percent: number) => {
  if (percent > 90) return '#ef4444'; 
  if (percent > 75) return '#f59e0b'; 
  return '#3b82f6'; 
};

const SiloVisual = ({ unit }: { unit: StorageUnit }) => {
  const fillColor = getStatusColor(unit.percent);
  const fillHeight = Math.min(Math.max(unit.percent, 0), 100);

  return (
    <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl flex flex-col justify-between shadow-sm hover:border-slate-500 transition-colors h-full">
      <div className="flex justify-between items-start mb-2">
        <div><span className="font-bold text-slate-100 text-base block flex items-center gap-2"><Icons.Container className="w-4 h-4 text-amber-500" />{unit.name}</span><span className="text-xs text-slate-500 uppercase">Capacidade: {unit.capacity} Kt</span></div>
        <div className="text-right"><span className="text-xl font-bold text-white block">{unit.current.toFixed(1)}</span></div>
      </div>
      <div className="flex-1 flex items-center justify-center py-4">
         <svg viewBox="0 0 100 200" className="h-36 w-auto drop-shadow-2xl">
            <defs>
               <linearGradient id={`grad-${unit.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: '#334155', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#334155', stopOpacity: 1 }} />
               </linearGradient>
               <clipPath id={`clip-${unit.id}`}><rect x="10" y="10" width="80" height="180" rx="0" ry="0" /></clipPath>
            </defs>
            <path d="M10,20 L10,180 A40,15 0 0,0 90,180 L90,20 A40,15 0 0,0 10,20" fill="url(#grad-empty)" className="fill-slate-700" stroke="#1e293b" strokeWidth="2" />
            <ellipse cx="50" cy="20" rx="40" ry="10" className="fill-slate-800" stroke="#1e293b" strokeWidth="2" />
            <g clipPath={`url(#clip-${unit.id})`}><rect x="10" y={180 - (160 * (fillHeight / 100))} width="80" height={160 * (fillHeight / 100) + 20} fill={fillColor} className="transition-all duration-1000 ease-in-out opacity-80" /></g>
             <path d="M10,20 L10,180 A40,15 0 0,0 90,180 L90,20" fill="none" stroke="#94a3b8" strokeWidth="2" opacity="0.3" />
            <ellipse cx="50" cy="180" rx="40" ry="10" fill="none" stroke="#94a3b8" strokeWidth="2" opacity="0.3" />
            <text x="50" y="100" textAnchor="middle" fill="white" fontSize="24" fontWeight="bold" style={{ textShadow: '1px 1px 2px black' }}>{unit.percent.toFixed(0)}%</text>
         </svg>
      </div>
    </div>
  );
};

const YardVisual = ({ unit }: { unit: StorageUnit }) => {
  const fillColor = getStatusColor(unit.percent);
  const offset = 100 - Math.min(Math.max(unit.percent, 0), 100);
  return (
    <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl flex flex-col justify-between shadow-sm hover:border-slate-500 transition-colors h-full">
      <div className="flex justify-between items-start mb-2">
        <div><span className="font-bold text-slate-100 text-base block flex items-center gap-2"><Icons.Dashboard className="w-4 h-4 text-indigo-400" />{unit.name}</span><span className="text-xs text-slate-500 uppercase">Capacidade: {unit.capacity} Kt</span></div>
        <div className="text-right"><span className="text-xl font-bold text-white block">{unit.current.toFixed(1)}</span></div>
      </div>
      <div className="flex-1 flex items-end justify-center pb-4">
         <svg viewBox="0 0 200 120" className="h-36 w-auto drop-shadow-xl" preserveAspectRatio="xMidYMid meet">
            <defs><linearGradient id={`pile-grad-${unit.id}`} x1="0" x2="0" y1="0" y2="1"><stop offset={`${offset}%`} stopColor="transparent" /><stop offset={`${offset}%`} stopColor={fillColor} stopOpacity="0.8" /><stop offset="100%" stopColor={fillColor} /></linearGradient></defs>
            <path d="M10,110 L100,10 L190,110 Z" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="5,5" />
            <path d="M10,110 L100,10 L190,110 Z" fill={`url(#pile-grad-${unit.id})`} stroke="none" className="transition-all duration-1000 ease-in-out" />
            <line x1="0" y1="110" x2="200" y2="110" stroke="#475569" strokeWidth="4" />
            <text x="100" y="80" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold" style={{ textShadow: '1px 1px 2px black' }}>{unit.percent.toFixed(0)}%</text>
         </svg>
      </div>
    </div>
  );
};

const WarehouseStorage = ({ unit }: { unit: StorageUnit }) => {
  if (!unit.subUnits) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl shadow-sm hover:border-slate-500 transition-colors h-full flex flex-col">
       <div className="flex justify-between items-center mb-4 border-b border-slate-700/50 pb-3">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-900/20 text-indigo-400 p-2 rounded-lg"><Icons.Warehouse className="w-5 h-5" /></div>
            <div><span className="font-bold text-slate-100 text-lg block">{unit.name}</span><span className="text-xs text-slate-500 uppercase">Capacidade Total: {unit.capacity} Kt</span></div>
          </div>
          <div className="text-right"><span className="text-xl font-bold text-white">{unit.current.toFixed(1)} <span className="text-sm font-normal text-slate-500">Kt</span></span></div>
       </div>
       <div className="flex-1 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 items-end">
          {unit.subUnits.map((bay) => {
             const bayPercent = (bay.current / bay.capacity) * 100;
             return (
               <div key={bay.id} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full h-32 bg-slate-900 rounded-md relative overflow-hidden border border-slate-700/50 group">
                    <div className={`absolute bottom-0 w-full transition-all duration-700 ${bayPercent > 90 ? 'bg-red-500' : bayPercent > 75 ? 'bg-amber-500' : 'bg-blue-600'}`} style={{ height: `${bayPercent}%` }} />
                    <div className="absolute inset-0 flex flex-col justify-between p-1 opacity-20 pointer-events-none"><div className="w-full h-[1px] bg-white"></div><div className="w-full h-[1px] bg-white"></div><div className="w-full h-[1px] bg-white"></div></div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40"><span className="text-white text-xs font-bold">{bayPercent.toFixed(0)}%</span></div>
                  </div>
                  <div className="text-center"><span className="text-[10px] text-slate-400 font-bold uppercase block tracking-tighter">{bay.name}</span><span className="text-sm font-bold text-white font-mono">{bay.current.toFixed(1)}</span></div>
               </div>
             );
          })}
       </div>
    </div>
  );
};

const LineUpView = ({ lineUp }: { lineUp: LineUpItem[] }) => {
  const formatNum = (n: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n);
  
  const berthsInfo = [
    { id: 'tgs-1-sul', name: 'TGS I SUL', prescript: 'LOA: 250m ::: DRAFT: 11,40m ::: DWT: 125kt' },
    { id: 'tgs-1-norte', name: 'TGS I NORTE', prescript: 'LOA: 200m ::: DRAFT: 11,40m ::: DWT: 125kt' },
    { id: 'tgs-2', name: 'TGS II', prescript: 'LOA: 200m ::: DRAFT: 12,00m ::: DWT: 80kt' } 
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-[#f08c35] text-white p-3 font-bold uppercase text-xl px-6 rounded-t-lg shadow-sm flex items-center gap-3">
        <Icons.List className="w-6 h-6" /> Line Up
      </div>
      <div className="bg-white rounded-b-lg overflow-hidden shadow-xl border border-slate-700">
         {berthsInfo.map((berth) => {
             const items = lineUp.filter(i => i.berthId === berth.id);
             if (items.length === 0) return null;

             return (
               <div key={berth.id} className="mb-0 border-b-4 border-slate-800 last:border-b-0">
                  <div className="bg-[#c4d79b] text-slate-900 flex justify-between items-center px-4 py-2 text-sm border-b border-slate-400">
                      <span className="font-black text-base uppercase tracking-wide">{berth.name}</span>
                      <span className="font-bold italic text-xs text-slate-700">{`PRESCRIPTION:  ${berth.prescript}`}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-center text-sm border-collapse text-slate-900">
                       <thead>
                          <tr className="bg-[#4a7ebb] text-white uppercase text-xs font-bold tracking-wider">
                             <th className="p-3 border-r border-slate-300/50">Vessel</th>
                             <th className="p-3 border-r border-slate-300/50">Category</th>
                             <th className="p-3 border-r border-slate-300/50">ETA</th>
                             <th className="p-3 border-r border-slate-300/50">ETB</th>
                             <th className="p-3 border-r border-slate-300/50">ETC</th>
                             <th className="p-3 border-r border-slate-300/50">Wait (Days)</th>
                             <th className="p-3 border-r border-slate-300/50">Quantity</th>
                             <th className="p-3 border-r border-slate-300/50">Cargo</th>
                             <th className="p-3 border-r border-slate-300/50">Draft</th>
                             <th className="p-3 border-r border-slate-300/50">Consignee</th>
                             <th className="p-3 border-r border-slate-300/50">Agent</th>
                             <th className="p-3">Status</th>
                          </tr>
                       </thead>
                       <tbody className="bg-slate-50 font-medium">
                          {items.map((item, idx) => (
                             <tr key={idx} className="border-b border-slate-300 hover:bg-slate-100 transition-colors">
                                <td className="p-3 border-r border-slate-300 align-top text-left">
                                    <span className="font-black text-slate-800 block text-base">{item.vessel}</span>
                                </td>
                                <td className="p-3 border-r border-slate-300 align-top pt-3">{item.category}</td>
                                <td className="p-3 border-r border-slate-300 align-top pt-3">{item.eta}</td>
                                <td className="p-3 border-r border-slate-300 align-top pt-3"><span className={`${item.draft >= 11.40 ? 'bg-[#ffeb3b] px-2 py-0.5 rounded shadow-sm text-slate-900 border border-yellow-400' : ''} font-bold inline-block`}>{item.etb}</span></td>
                                <td className="p-3 border-r border-slate-300 align-top pt-3">{item.etc}</td>
                                <td className="p-3 border-r border-slate-300 align-top pt-3">{item.waitingDays.toFixed(2)}</td>
                                <td className="p-0 border-r border-slate-300 align-top">
                                   <div className="flex flex-col w-full">
                                      <div className={`p-3 font-bold ${item.subCargos && item.subCargos.length > 1 ? 'border-b border-slate-300 bg-slate-200/50' : ''}`}>{formatNum(item.totalQuantity)}</div>
                                      {item.subCargos && item.subCargos.length > 1 && item.subCargos.map((sub, sIdx) => (<div key={sIdx} className="p-2 text-xs border-b border-slate-200 last:border-b-0">{formatNum(sub.quantity)}</div>))}
                                   </div>
                                </td>
                                <td className="p-0 border-r border-slate-300 align-top">
                                   <div className="flex flex-col w-full">
                                      <div className={`p-3 font-bold ${item.subCargos && item.subCargos.length > 1 ? 'border-b border-slate-300 bg-slate-200/50' : ''}`}>{item.subCargos && item.subCargos.length > 0 ? item.subCargos[0].cargo : '-'}</div>
                                      {item.subCargos && item.subCargos.length > 1 && item.subCargos.map((sub, sIdx) => (<div key={sIdx} className="p-2 text-xs border-b border-slate-200 last:border-b-0">{sub.cargo}</div>))}
                                   </div>
                                </td>
                                <td className="p-3 border-r border-slate-300 align-top pt-3"><span className={`${item.draft >= 11.40 ? 'bg-[#ffeb3b] px-2 py-0.5 rounded shadow-sm text-slate-900 border border-yellow-400' : ''} font-bold inline-block`}>{item.draft.toFixed(2)} m</span></td>
                                <td className="p-0 border-r border-slate-300 align-top">
                                   <div className="flex flex-col w-full">
                                      {item.subCargos && item.subCargos.length === 1 ? (<div className="p-3">{item.subCargos[0].consignee}</div>) : (<>{item.subCargos && item.subCargos.map((sub, sIdx) => (<div key={sIdx} className="p-2 text-xs border-b border-slate-200 last:border-b-0">{sub.consignee}</div>))}</>)}
                                   </div>
                                </td>
                                <td className="p-3 border-r border-slate-300 align-top font-bold pt-3">{item.agent}</td>
                                <td className="p-3 font-bold align-top pt-3">{item.status}</td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                  </div>
               </div>
             );
         })}
      </div>
    </div>
  );
};

// --- Top Level View Components ---

const OperationsView = ({ portData, onGenerateInsight }: { portData: PortData, onGenerateInsight: () => void }) => {
    const [opsBerthId, setOpsBerthId] = useState<string>('all');
    const formatNum = (n: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
           <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-800 w-full overflow-x-auto mb-4">
               <button onClick={() => setOpsBerthId('all')} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${opsBerthId === 'all' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>Visão Geral</button>
               {portData.berths.map(b => (
                  <button key={b.id} onClick={() => setOpsBerthId(b.id)} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${opsBerthId === b.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>{b.name}</button>
               ))}
           </div>

           {opsBerthId === 'all' ? (
             <>
               <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                  <KPICard label="Orçado" value={portData.kpis.volume.budgeted} unit="Kt" colorClass="text-slate-200" />
                  <KPICard label="Realizado" value={portData.kpis.volume.accumulated} unit="Kt" colorClass="text-white" />
                  <KPICard label="Tendência" value={portData.kpis.volume.trend} unit="Kt" colorClass={portData.kpis.volume.trend < 90 ? "text-red-400" : "text-green-400"} />
                  <KPICard label="Prancha Real" value={portData.kpis.performance.realRate} unit="Kt/h" colorClass="text-blue-400" />
                  <KPICard label="Prancha NEC" value={portData.kpis.performance.necRate} unit="Kt/h" colorClass="text-amber-400" />
                  <KPICard label="Ritmo" value={portData.kpis.performance.rhythm} unit="%" colorClass={portData.kpis.performance.rhythm > 95 ? "text-green-400" : "text-yellow-400"} />
               </div>

               <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-10"><Icons.AI className="w-32 h-32" /></div>
                   <div className="flex items-start gap-4 relative z-10">
                      <div className="bg-purple-600/20 p-3 rounded-lg"><Icons.AI className="w-6 h-6 text-purple-400" /></div>
                      <div className="flex-1">
                         <h3 className="text-lg font-bold text-white mb-2">Análise Operacional IA</h3>
                         <p className="text-slate-300 text-sm leading-relaxed mb-4">{portData.aiSummary || 'Clique abaixo para gerar uma análise estratégica baseada nos dados atuais...'}</p>
                         <button onClick={onGenerateInsight} disabled={portData.isAiLoading} className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                            {portData.isAiLoading ? <Icons.Clock className="w-3 h-3 animate-spin" /> : <Icons.AI className="w-3 h-3" />}
                            {portData.isAiLoading ? 'Analisando dados em tempo real...' : 'Gerar Nova Análise Estratégica'}
                         </button>
                      </div>
                   </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                  {portData.berths.map(berth => (<BerthCard key={berth.id} berth={berth} onClick={() => setOpsBerthId(berth.id)} />))}
               </div>
             </>
           ) : (
             (() => {
                const berth = portData.berths.find(b => b.id === opsBerthId);
                if (!berth || !berth.ship) return <div className="p-8 text-center text-slate-500 bg-slate-900/50 rounded-xl border border-slate-800">Berço vazio ou não encontrado.</div>;
                const data = [{ name: 'Completed', value: berth.ship.progress }, { name: 'Remaining', value: 100 - berth.ship.progress }];

                return (
                  <div className="space-y-8 animate-in fade-in duration-300">
                     <div className="flex flex-col md:flex-row justify-between items-end border-b border-slate-800 pb-6 gap-4">
                        <div>
                           <span className="text-blue-400 font-bold tracking-wider text-sm uppercase mb-1 block">Navio em Operação</span>
                           <h2 className="text-3xl lg:text-5xl font-black text-white">{berth.ship.name}</h2>
                           <div className="flex flex-wrap gap-6 mt-4 text-sm text-slate-400">
                              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800"><Icons.Anchor className="w-4 h-4 text-blue-500" /><span>Berço: <b className="text-white">{berth.name}</b></span></div>
                              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800"><Icons.Calendar className="w-4 h-4 text-emerald-500" /><span>ETB: <b className="text-white">{berth.ship.etb}</b></span></div>
                              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800"><Icons.Calendar className="w-4 h-4 text-red-500" /><span>ETS: <b className="text-white">{berth.ship.ets}</b></span></div>
                           </div>
                        </div>
                        <div className="text-right">
                           {berth.status === 'occupied' && (<div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.2)]"><span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span></span><span className="text-green-400 font-bold text-sm tracking-wide">EM OPERAÇÃO</span></div>)}
                           {berth.status === 'stopped' && (<div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.2)]"><div className="w-3 h-3 rounded-full bg-amber-500"></div><span className="text-amber-400 font-bold text-sm tracking-wide">OPERAÇÃO PARADA</span></div>)}
                        </div>
                     </div>

                     <div className="space-y-8">
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col relative overflow-hidden group">
                           <div className="flex items-center justify-between mb-8 relative z-10"><h3 className="text-xl font-bold text-white flex items-center gap-2"><Icons.Container className="w-5 h-5 text-blue-500" />Perfil de Carga (Porões)</h3><span className="text-xs text-slate-500 font-mono">LIVE SYNC</span></div>
                           <div className="flex-1 flex items-center justify-center relative z-10 min-h-[300px]">{berth.ship.holds && berth.ship.holds.length > 0 ? (<ShipProfileVisual holds={berth.ship.holds} />) : (<div className="flex flex-col items-center text-slate-500"><Icons.Alert className="w-8 h-8 mb-2" /><p>Dados detalhados indisponíveis</p></div>)}</div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-100">
                           <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg relative overflow-hidden flex flex-col items-center justify-center">
                              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                              <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6 text-center">Progresso Total</h4>
                              <div className="relative w-40 h-40">
                                 <ResponsiveContainer>
                                   <PieChart margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                                     <Pie 
                                        data={data} 
                                        innerRadius="65%" 
                                        outerRadius="90%" 
                                        startAngle={90} 
                                        endAngle={-270} 
                                        dataKey="value" 
                                        stroke="none"
                                     >
                                       <Cell fill="#3b82f6" /><Cell fill="#1e293b" />
                                     </Pie>
                                   </PieChart>
                                 </ResponsiveContainer>
                                 <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-black text-white">{berth.ship.progress}%</span><span className="text-[10px] text-slate-500 font-bold uppercase mt-1">Concluído</span></div>
                              </div>
                           </div>

                           <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-lg relative flex flex-col justify-center">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 items-center h-full">
                                 <div className="space-y-2 text-center sm:text-left"><span className="text-xs text-slate-500 uppercase font-bold flex items-center gap-2 justify-center sm:justify-start"><Icons.FileText className="w-4 h-4" /> Total Manifestado</span><div className="text-3xl font-bold text-white">{formatNum(berth.ship.manifest)} <span className="text-sm font-normal text-slate-500">Kt</span></div></div>
                                 <div className="space-y-2 text-center sm:text-left relative"><div className="hidden sm:block absolute -left-4 top-1/2 w-px h-12 bg-slate-800 -translate-y-1/2"></div><span className="text-xs text-slate-500 uppercase font-bold flex items-center gap-2 justify-center sm:justify-start"><Icons.Check className="w-4 h-4 text-blue-500" /> Total Realizado</span><div className="text-3xl font-bold text-blue-400">{formatNum(berth.ship.accumulated)} <span className="text-sm font-normal text-slate-500">Kt</span></div></div>
                                 <div className="space-y-2 text-center sm:text-left relative"><div className="hidden sm:block absolute -left-4 top-1/2 w-px h-12 bg-slate-800 -translate-y-1/2"></div><span className="text-xs text-slate-500 uppercase font-bold flex items-center gap-2 justify-center sm:justify-start"><Icons.TrendingUp className="w-4 h-4" /> Saldo Restante</span><div className="text-3xl font-bold text-white">{formatNum(berth.ship.balance)} <span className="text-sm font-normal text-slate-500">Kt</span></div></div>
                              </div>
                           </div>
                        </div>

                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
                           {berth.ship.tonnageList && berth.ship.tonnageList.length > 0 && (<div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200"><TonnageTable tonnageList={berth.ship.tonnageList} /></div>)}
                           {berth.ship.clientList && berth.ship.clientList.length > 0 && (<div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300"><ClientCargoTable clientList={berth.ship.clientList} berthId={berth.id} /></div>)}
                           {berth.ship.shiftLogs && (<div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300"><ShiftLogTable logs={berth.ship.shiftLogs} /></div>)}
                        </div>
                     </div>
                  </div>
                );
             })()
           )}
        </div>
    );
};

const StorageView = ({ portData }: { portData: PortData }) => {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-[minmax(0,1fr)]">
                {portData.storage.map(unit => {
                    if (unit.type === 'warehouse') {
                       return (<div key={unit.id} className="col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4 min-h-[300px]"><WarehouseStorage unit={unit} /></div>);
                    }
                    return (<div key={unit.id} className="h-64">{unit.type === 'silo' ? <SiloVisual unit={unit} /> : <YardVisual unit={unit} />}</div>);
                })}
            </div>
        </div>
    );
};

const ControlRoom = ({ portData, setPortData }: { portData: PortData, setPortData: React.Dispatch<React.SetStateAction<PortData>> }) => {
    const [subTab, setSubTab] = useState<'access' | 'kpi' | 'ships' | 'storage' | 'lineup'>('access');
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [selectedBerthId, setSelectedBerthId] = useState<string>(portData.berths.length > 0 ? portData.berths[0].id : '');
    const [editingLineUpItem, setEditingLineUpItem] = useState<LineUpItem | null>(null);

    const handleSaveUser = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const username = formData.get('new_username') as string;
        const password = formData.get('new_password') as string;
        const role = formData.get('new_role') as UserRole;
        const assignedBerthId = formData.get('new_berth') as string;
        const clientName = formData.get('new_client_name') as string;

        if (!username || !password) return;

        if (editingUser) {
            const { error } = await supabase.from('app_users').update({ username, password, role, assigned_berth_id: assignedBerthId || null, client_name: clientName || null }).eq('id', editingUser.id);
            if (!error) {
              setPortData(prev => ({
                  ...prev,
                  users: prev.users.map(u => u.id === editingUser.id ? { ...u, username, password, role, assignedBerthId: role === UserRole.CLIENT ? assignedBerthId : undefined, clientName } : u)
              }));
              setEditingUser(null);
              alert('Usuário atualizado no banco!');
            }
        } else {
            const newId = Date.now().toString();
            const { error } = await supabase.from('app_users').insert([{ id: newId, username, password, role, assigned_berth_id: assignedBerthId || null, client_name: clientName || null }]);
            if (!error) {
               setPortData(prev => ({
                   ...prev,
                   users: [...prev.users, { id: newId, username, password, role, assignedBerthId: role === UserRole.CLIENT ? assignedBerthId : undefined, clientName }]
               }));
               alert('Usuário criado no banco!');
            }
        }
        (e.target as HTMLFormElement).reset();
    };

    const handleDeleteUser = async (id: string) => {
        if(window.confirm('Remover usuário?')) {
            const { error } = await supabase.from('app_users').delete().eq('id', id);
            if (!error) {
               setPortData(prev => ({ ...prev, users: prev.users.filter(u => u.id !== id) }));
            }
        }
    };

    const handleUpdateKPI = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newKpi = {
            volume: { budgeted: Number(formData.get('budgeted')), accumulated: Number(formData.get('accumulated')), trend: Number(formData.get('trend')) },
            performance: { realRate: Number(formData.get('realRate')), necRate: Number(formData.get('necRate')), rhythm: Number(formData.get('rhythm')) }
        };
        
        const { error } = await supabase.from('kpis').upsert({ id: 1, volume: newKpi.volume, performance: newKpi.performance });
        if (!error) {
           setPortData(prev => ({ ...prev, lastUpdated: new Date(), kpis: newKpi }));
           alert("KPIs salvos com sucesso!");
        } else {
           alert("Erro ao salvar KPIs: " + error.message);
        }
    };

    const handleUpdateBerth = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const berthId = selectedBerthId;
        const currentBerth = portData.berths.find(b => b.id === berthId);
        if (!currentBerth) return;

        const shipName = formData.get('shipName') as string;
        const status = formData.get('status') as 'occupied' | 'stopped' | 'empty';
        let shipData: Ship | null = null;

        if (shipName || status !== 'empty') {
            const currentHoldsCount = Number(formData.get('holds_count')) || 0;
            const holds: Hold[] = [];
            for (let i = 1; i <= currentHoldsCount; i++) {
                const product = formData.get(`hold_${i}_product`) as string;
                const manifest = Number(formData.get(`hold_${i}_manifest`));
                const accumulated = Number(formData.get(`hold_${i}_accumulated`));
                holds.push({ id: i, product: product || 'S/P', manifest: manifest || 0, accumulated: accumulated || 0, balance: (manifest || 0) - (accumulated || 0), status: (manifest - accumulated) <= 0 ? 'completed' : 'working' });
            }
            
            const currentTonnageCount = Number(formData.get('tonnage_count')) || 0;
            const tonnageList: ProductTonnage[] = [];
            for(let idx = 0; idx < currentTonnageCount; idx++) {
               const prefix = `tonnage_${idx}`;
               const productName = formData.get(`${prefix}_name`) as string;
               const shift0713 = Number(formData.get(`${prefix}_0713`));
               const shift1319 = Number(formData.get(`${prefix}_1319`));
               const shift1901 = Number(formData.get(`${prefix}_1901`));
               const shift0107 = Number(formData.get(`${prefix}_0107`));
               const accumulatedShip = Number(formData.get(`${prefix}_acc_ship`));
               const accumulatedDay = shift0713 + shift1319 + shift1901 + shift0107;
               tonnageList.push({ product: productName || 'Produto', shifts: { shift0713, shift1319, shift1901, shift0107 }, accumulatedDay, accumulatedShip });
            }

            const currentClientCount = Number(formData.get('client_count')) || 0;
            const clientList: ClientCargo[] = [];
            for(let idx = 0; idx < currentClientCount; idx++) {
               const prefix = `client_${idx}`;
               const exporter = formData.get(`${prefix}_exporter`) as string;
               const product = formData.get(`${prefix}_product`) as string;
               const manifested = Number(formData.get(`${prefix}_manifested`));
               const accumulated = Number(formData.get(`${prefix}_accumulated`));
               clientList.push({ exporter: exporter || 'Cliente', product: product || 'Produto', manifested, accumulated });
            }

            const logDate = formData.get('log_date') as string;
            const shift1Logs: LogEntry[] = [];
            let i1 = 0;
            while(formData.get(`log_shift1_${i1}_desc`) !== null) {
              const desc = formData.get(`log_shift1_${i1}_desc`) as string;
              if (desc) shift1Logs.push({ description: desc, start: formData.get(`log_shift1_${i1}_start`) as string, end: formData.get(`log_shift1_${i1}_end`) as string });
              i1++;
            }

            const shift2Logs: LogEntry[] = [];
            let i2 = 0;
            while(formData.get(`log_shift2_${i2}_desc`) !== null) {
              const desc = formData.get(`log_shift2_${i2}_desc`) as string;
              if (desc) shift2Logs.push({ description: desc, start: formData.get(`log_shift2_${i2}_start`) as string, end: formData.get(`log_shift2_${i2}_end`) as string });
              i2++;
            }

            const manifest = Number(formData.get('manifest'));
            const accumulated = Number(formData.get('accumulated'));

            shipData = {
                name: shipName || 'Novo Navio',
                etb: formData.get('etb') as string,
                ets: formData.get('ets') as string,
                manifest,
                accumulated,
                balance: manifest - accumulated,
                progress: manifest > 0 ? Math.round((accumulated / manifest) * 100) : 0,
                topStoppages: [
                  { reason: formData.get('stop1_reason') as string, duration: Number(formData.get('stop1_duration')) },
                  { reason: formData.get('stop2_reason') as string, duration: Number(formData.get('stop2_duration')) },
                  { reason: formData.get('stop3_reason') as string, duration: Number(formData.get('stop3_duration')) },
                ],
                holds: holds,
                tonnageList: tonnageList,
                clientList: clientList,
                shiftLogs: {
                    date: logDate || new Date().toLocaleDateString(),
                    shift1: shift1Logs,
                    shift2: shift2Logs
                }
            };
        }

        const { error } = await supabase.from('berths').upsert({ id: berthId, name: currentBerth.name, status, ship_data: shipData });
        
        if (!error) {
           setPortData(prev => ({
              ...prev,
              lastUpdated: new Date(),
              berths: prev.berths.map(b => b.id === berthId ? { ...b, status: status || 'empty', ship: shipData } : b)
           }));
           alert(`Dados do berço ${currentBerth.name} salvos!`);
        } else {
           alert("Erro ao salvar berço: " + error.message);
        }
    };

    const handleUpdateStorage = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const updatedStorage = portData.storage.map(item => {
            if (item.subUnits && item.subUnits.length > 0) {
               let totalCurrent = 0;
               let totalCapacity = 0;
               const updatedSubUnits = item.subUnits.map(sub => {
                  const val = formData.get(`storage_${item.id}_${sub.id}`);
                  return val !== null ? { ...sub, current: Number(val) } : sub;
               });
               updatedSubUnits.forEach(sub => { totalCurrent += sub.current; totalCapacity += sub.capacity; });
               const percent = totalCapacity > 0 ? Math.round((totalCurrent / totalCapacity) * 100 * 10) / 10 : 0;
               return { ...item, current: totalCurrent, capacity: totalCapacity, percent, subUnits: updatedSubUnits };
            } 
            const currentVal = formData.get(`storage_${item.id}`);
            if (currentVal !== null) {
              const current = Number(currentVal);
              const percent = Math.min(Math.round((current / item.capacity) * 100 * 10) / 10, 100);
              return { ...item, current, percent };
            }
            return item;
        });

        for (const item of updatedStorage) {
            await supabase.from('storage').upsert({ id: item.id, data: item });
        }

        setPortData(prev => ({ ...prev, storage: updatedStorage, lastUpdated: new Date() }));
        alert("Estoque salvo!");
    };

    const handleSaveLineUpItem = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const id = editingLineUpItem?.id || Date.now().toString();
        const subCargos: SubCargoLineUp[] = [];
        let totalQuantity = 0;
        let idx = 0;
        while(formData.get(`subCargo_${idx}_quantity`) !== null) {
            const qty = Number(formData.get(`subCargo_${idx}_quantity`));
            const cargo = formData.get(`subCargo_${idx}_cargo`) as string;
            const consignee = formData.get(`subCargo_${idx}_consignee`) as string;
            if (qty > 0 || cargo || consignee) { subCargos.push({ quantity: qty, cargo, consignee }); totalQuantity += qty; }
            idx++;
        }
        const newItem: LineUpItem = {
            id,
            berthId: formData.get('berthId') as string,
            vessel: formData.get('vessel') as string,
            category: formData.get('category') as string,
            eta: formData.get('eta') as string,
            etb: formData.get('etb') as string,
            etc: formData.get('etc') as string,
            waitingDays: Number(formData.get('waitingDays')),
            totalQuantity, 
            draft: Number(formData.get('draft')),
            agent: formData.get('agent') as string,
            status: formData.get('status') as 'Berthed' | 'Expected',
            subCargos
        };
        
        const { error } = await supabase.from('lineups').upsert({ id: newItem.id, data: newItem });
        if (!error) {
           if (editingLineUpItem?.id) {
                setPortData(prev => ({ ...prev, lineUp: prev.lineUp.map(item => item.id === id ? newItem : item) }));
           } else {
                setPortData(prev => ({ ...prev, lineUp: [...prev.lineUp, newItem] }));
           }
           setEditingLineUpItem(null);
           alert("Line Up atualizado!");
        } else {
           alert("Erro ao salvar Line Up: " + error.message);
        }
    };

    const handleAddSubCargo = () => {
        setEditingLineUpItem(prev => {
            const current = prev || { id: '', berthId: 'tgs-1-sul', vessel: '', category: '', eta: '', etb: '', etc: '', waitingDays: 0, totalQuantity: 0, draft: 0, agent: '', status: 'Expected', subCargos: [] };
            return { ...current, subCargos: [...(current.subCargos || []), { quantity: 0, cargo: '', consignee: '' }] };
        });
    };

    const handleRemoveSubCargo = (index: number) => {
        setEditingLineUpItem(prev => prev ? { ...prev, subCargos: prev.subCargos.filter((_, i) => i !== index) } : null);
    };

    const startEditingLineUp = (item?: LineUpItem) => {
        setEditingLineUpItem(item || { id: '', berthId: 'tgs-1-sul', vessel: '', category: 'Handysize', eta: '', etb: '', etc: '', waitingDays: 0, totalQuantity: 0, draft: 0, agent: '', status: 'Expected', subCargos: [{ quantity: 0, cargo: '', consignee: '' }] });
    };

    const ensureShip = (prev: PortData, bId: string) => {
      const b = prev.berths.find(x => x.id === bId);
      if (b && !b.ship) {
        return { ...prev, berths: prev.berths.map(x => x.id === bId ? { ...x, ship: { name: '', etb: '', ets: '', manifest: 0, accumulated: 0, balance: 0, progress: 0, topStoppages: [], holds: [], tonnageList: [], clientList: [], shiftLogs: { date: new Date().toLocaleDateString(), shift1: [], shift2: [] } } } : x) };
      }
      return prev;
    };

    const handleAddHold = () => {
      setPortData(prev => {
        const p = ensureShip(prev, selectedBerthId);
        return {...p, berths: p.berths.map(b => b.id === selectedBerthId && b.ship ? {...b, ship: {...b.ship, holds: [...(b.ship.holds || []), {id: (b.ship.holds?.length||0)+1, product: 'S/P', manifest:0, accumulated:0, balance:0, status:'working'}]}} : b)};
      });
    };

    const handleRemoveHold = (idx: number) => setPortData(prev => ({...prev, berths: prev.berths.map(b => b.id === selectedBerthId && b.ship && b.ship.holds ? {...b, ship: {...b.ship, holds: b.ship.holds.filter((_, i) => i !== idx).map((h, i) => ({...h, id: i+1}))}} : b)}));

    const handleAddTonnage = () => {
      setPortData(prev => {
        const p = ensureShip(prev, selectedBerthId);
        return {...p, berths: p.berths.map(b => b.id === selectedBerthId && b.ship ? {...b, ship: {...b.ship, tonnageList: [...(b.ship.tonnageList || []), {product:'Produto', shifts:{shift0713:0,shift1319:0,shift1901:0,shift0107:0}, accumulatedDay:0, accumulatedShip:0}]}} : b)};
      });
    };

    const handleRemoveTonnage = (idx: number) => setPortData(prev => ({...prev, berths: prev.berths.map(b => b.id === selectedBerthId && b.ship && b.ship.tonnageList ? {...b, ship: {...b.ship, tonnageList: b.ship.tonnageList.filter((_, i) => i !== idx)}} : b)}));

    const handleAddClient = () => {
      setPortData(prev => {
        const p = ensureShip(prev, selectedBerthId);
        return {...p, berths: p.berths.map(b => b.id === selectedBerthId && b.ship ? {...b, ship: {...b.ship, clientList: [...(b.ship.clientList || []), {exporter:'Cliente', product:'Prod', manifested:0, accumulated:0}]}} : b)};
      });
    };

    const handleRemoveClient = (idx: number) => setPortData(prev => ({...prev, berths: prev.berths.map(b => b.id === selectedBerthId && b.ship && b.ship.clientList ? {...b, ship: {...b.ship, clientList: b.ship.clientList.filter((_, i) => i !== idx)}} : b)}));

    const handleAddLog = (shift: 'shift1' | 'shift2') => {
      setPortData(prev => {
        const p = ensureShip(prev, selectedBerthId);
        return {...p, berths: p.berths.map(b => b.id === selectedBerthId && b.ship ? {...b, ship: {...b.ship, shiftLogs: {...(b.ship.shiftLogs || {date: new Date().toLocaleDateString(), shift1: [], shift2: []}), [shift]: [...(b.ship.shiftLogs?.[shift] || []), {description: '', start: '', end: ''}]}}} : b)};
      });
    };

    const handleRemoveLog = (shift: 'shift1' | 'shift2', idx: number) => setPortData(prev => ({...prev, berths: prev.berths.map(b => b.id === selectedBerthId && b.ship && b.ship.shiftLogs ? {...b, ship: {...b.ship, shiftLogs: {...b.ship.shiftLogs, [shift]: b.ship.shiftLogs[shift].filter((_, i) => i !== idx)}}} : b)}));

    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-in slide-in-from-bottom-4 duration-500">
        <div className="border-b border-slate-800 pb-4"><h2 className="text-2xl font-bold text-white flex items-center gap-2"><Icons.Settings className="w-6 h-6 text-blue-500" />Sala de Controle</h2></div>
        <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-800 w-full overflow-x-auto">
           <button onClick={() => setSubTab('access')} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${subTab === 'access' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>Acessos</button>
           <button onClick={() => setSubTab('kpi')} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${subTab === 'kpi' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>KPIs</button>
           <button onClick={() => setSubTab('lineup')} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${subTab === 'lineup' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>Line Up</button>
           <button onClick={() => setSubTab('ships')} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${subTab === 'ships' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>Navios</button>
           <button onClick={() => setSubTab('storage')} className={`flex-1 py-2 px-4 text-sm font-bold rounded-md transition-all whitespace-nowrap ${subTab === 'storage' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-white'}`}>Estoque</button>
        </div>

        {subTab === 'access' && (
          <form onSubmit={handleSaveUser} className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg" key={editingUser?.id || 'new'}>
             <h3 className="text-lg font-bold text-blue-400 mb-6 flex items-center gap-2 border-b border-slate-700/50 pb-2"><Icons.Users className="w-5 h-5" />{editingUser ? 'Editar Usuário' : 'Gestão de Acessos'}</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Usuário</label><input name="new_username" placeholder="Login" defaultValue={editingUser?.username} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" required /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Senha</label><input name="new_password" type="text" placeholder="••••" defaultValue={editingUser?.password} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" required /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Nome do Cliente</label><input name="new_client_name" placeholder="Ex: Genco" defaultValue={editingUser?.clientName} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Perfil</label><select name="new_role" defaultValue={editingUser?.role || UserRole.CLIENT} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none"><option value={UserRole.CLIENT}>Cliente</option><option value={UserRole.ADMIN}>Administrador</option></select></div>
                <div className="space-y-1.5 md:col-span-2"><label className="text-xs text-slate-400 font-semibold uppercase">Vincular ao Berço</label><select name="new_berth" defaultValue={editingUser?.assignedBerthId || ""} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none"><option value="">Selecione...</option>{portData.berths.map(b => (<option key={b.id} value={b.id}>{b.name}</option>))}</select></div>
             </div>
             <div className="text-right border-b border-slate-700/50 pb-6 mb-6 flex justify-end gap-3">
                {editingUser && <button type="button" onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-white text-sm">Cancelar</button>}
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-6 py-2.5 rounded font-medium flex items-center gap-2">{editingUser ? 'Salvar' : 'Criar'}</button>
             </div>
             <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase">Usuários Ativos</h4>
                {portData.users.map(u => (
                   <div key={u.id} className="flex items-center justify-between bg-slate-900/50 p-3 rounded border border-slate-800">
                      <div className="flex items-center gap-3"><div className={`w-2 h-2 rounded-full ${u.role === UserRole.ADMIN ? 'bg-red-500' : 'bg-green-500'}`}></div><p className="text-sm font-bold text-white">{u.username}</p></div>
                      <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setEditingUser(u)} className="text-slate-600 hover:text-blue-400"><Icons.Edit className="w-4 h-4" /></button>
                          <button type="button" onClick={() => handleDeleteUser(u.id)} className="text-slate-600 hover:text-red-400"><Icons.Trash className="w-4 h-4" /></button>
                      </div>
                   </div>
                ))}
             </div>
          </form>
        )}

        {subTab === 'kpi' && (
          <form onSubmit={handleUpdateKPI} className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg">
             <h3 className="text-lg font-bold text-blue-400 mb-6 flex items-center gap-2 border-b border-slate-700/50 pb-2"><Icons.Activity className="w-5 h-5" />Atualizar KPIs</h3>
             <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Orçado (Kt)</label><input name="budgeted" defaultValue={portData.kpis.volume.budgeted} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Acumulado (Kt)</label><input name="accumulated" defaultValue={portData.kpis.volume.accumulated} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Tendência (Kt)</label><input name="trend" defaultValue={portData.kpis.volume.trend} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Prancha Real</label><input name="realRate" defaultValue={portData.kpis.performance.realRate} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Prancha NEC</label><input name="necRate" defaultValue={portData.kpis.performance.necRate} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Ritmo Exc</label><input name="rhythm" defaultValue={portData.kpis.performance.rhythm} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none" /></div>
             </div>
             <div className="mt-6 text-right"><button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-6 py-2.5 rounded font-medium">Salvar KPIs</button></div>
          </form>
        )}

        {subTab === 'lineup' && (
          <div className="space-y-6">
             {editingLineUpItem ? (
               <form onSubmit={handleSaveLineUpItem} className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg animate-in fade-in zoom-in duration-300">
                  <div className="flex justify-between items-center mb-6 border-b border-slate-700/50 pb-4">
                     <h3 className="text-lg font-bold text-white flex items-center gap-2"><Icons.List className="w-5 h-5 text-blue-500" />{editingLineUpItem.id ? 'Editar Navio' : 'Adicionar Novo Navio'}</h3>
                     <button type="button" onClick={() => setEditingLineUpItem(null)} className="text-xs text-slate-400 hover:text-white flex items-center gap-1"><Icons.Minimize className="w-3 h-3" /> Cancelar</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Berço</label><select name="berthId" defaultValue={editingLineUpItem.berthId} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none"><option value="tgs-1-sul">TGS I SUL</option><option value="tgs-1-norte">TGS I NORTE</option><option value="tgs-2">TGS II</option></select></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Navio</label><input name="vessel" defaultValue={editingLineUpItem.vessel} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" required /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Categoria</label><input name="category" defaultValue={editingLineUpItem.category} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">ETA</label><input name="eta" defaultValue={editingLineUpItem.eta} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">ETB</label><input name="etb" defaultValue={editingLineUpItem.etb} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">ETC</label><input name="etc" defaultValue={editingLineUpItem.etc} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Waiting Days</label><input name="waitingDays" type="number" step="0.01" defaultValue={editingLineUpItem.waitingDays} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Calado (m)</label><input name="draft" type="number" step="0.01" defaultValue={editingLineUpItem.draft} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Agente</label><input name="agent" defaultValue={editingLineUpItem.agent} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] text-slate-500 font-bold uppercase">Status</label><select name="status" defaultValue={editingLineUpItem.status} className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none"><option value="Expected">Expected</option><option value="Berthed">Berthed</option></select></div>
                  </div>
                  <div className="bg-slate-900/30 p-4 rounded-lg border border-slate-700/50 mb-6">
                     <div className="flex justify-between items-center mb-3">
                        <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2"><Icons.Container className="w-4 h-4" /> Produtos & Clientes</label>
                        <button type="button" onClick={handleAddSubCargo} className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded flex items-center gap-1"><Icons.Plus className="w-3 h-3"/> Adicionar Produto</button>
                     </div>
                     <div className="space-y-2">
                        {editingLineUpItem.subCargos && editingLineUpItem.subCargos.map((sub, idx) => (
                           <div key={idx} className="flex gap-2 items-center bg-slate-900/50 p-2 rounded border border-slate-800">
                              <div className="flex-1 space-y-1"><span className="text-[9px] text-slate-500 uppercase block">Quantidade</span><input name={`subCargo_${idx}_quantity`} defaultValue={sub.quantity} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none" placeholder="Qtd" type="number" step="0.001" /></div>
                              <div className="flex-[2] space-y-1"><span className="text-[9px] text-slate-500 uppercase block">Carga</span><input name={`subCargo_${idx}_cargo`} defaultValue={sub.cargo} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none" placeholder="Produto" /></div>
                              <div className="flex-[2] space-y-1"><span className="text-[9px] text-slate-500 uppercase block">Cliente</span><input name={`subCargo_${idx}_consignee`} defaultValue={sub.consignee} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none" placeholder="Cliente" /></div>
                              <div className="self-end pb-1"><button type="button" onClick={() => handleRemoveSubCargo(idx)} className="text-red-400 hover:text-red-300 p-1"><Icons.Trash className="w-4 h-4" /></button></div>
                           </div>
                        ))}
                     </div>
                  </div>
                  <div className="flex justify-end gap-3"><button type="submit" className="bg-green-600 hover:bg-green-500 text-white text-sm px-6 py-2.5 rounded font-bold shadow-lg flex items-center gap-2"><Icons.Check className="w-4 h-4" /> Salvar no Banco</button></div>
               </form>
             ) : (
               <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg">
                  <div className="flex justify-between items-center mb-6">
                     <h3 className="text-lg font-bold text-white flex items-center gap-2"><Icons.List className="w-5 h-5 text-blue-500" /> Gerenciar Line Up</h3>
                     <button onClick={() => startEditingLineUp()} className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded font-bold flex items-center gap-2 shadow-md"><Icons.Plus className="w-4 h-4" /> Adicionar Navio</button>
                  </div>
                  <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                        <thead><tr className="text-xs text-slate-500 uppercase border-b border-slate-700 bg-slate-900/50"><th className="p-3">Navio</th><th className="p-3">Berço</th><th className="p-3">ETA</th><th className="p-3 text-right">Qtd Total</th><th className="p-3 text-center">Ações</th></tr></thead>
                        <tbody className="divide-y divide-slate-700">
                           {portData.lineUp.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-700/30 transition-colors group">
                                 <td className="p-3 font-bold text-white">{item.vessel}</td>
                                 <td className="p-3 text-sm text-slate-300">{portData.berths.find(b => b.id === item.berthId)?.name || item.berthId}</td>
                                 <td className="p-3 text-sm text-slate-300 font-mono">{item.eta}</td>
                                 <td className="p-3 text-sm text-white font-bold text-right">{new Intl.NumberFormat('pt-BR').format(item.totalQuantity)}</td>
                                 <td className="p-3 text-center"><button onClick={() => startEditingLineUp(item)} className="p-1.5 bg-blue-600/20 text-blue-400 rounded hover:bg-blue-600 hover:text-white"><Icons.Edit className="w-4 h-4" /></button></td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
             )}
          </div>
        )}

        {subTab === 'ships' && (
          <form onSubmit={handleUpdateBerth} className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg">
             <h3 className="text-lg font-bold text-blue-400 mb-6 flex items-center gap-2 border-b border-slate-700/50 pb-2"><Icons.Ship className="w-5 h-5" />Operação de Navio</h3>
             <div className="flex gap-2 mb-8 bg-slate-900/50 p-1.5 rounded-lg inline-flex overflow-x-auto w-full">
               {portData.berths.map(b => (<button key={b.id} type="button" onClick={() => setSelectedBerthId(b.id)} className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${selectedBerthId === b.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}>{b.name}</button>))}
             </div>
             {(() => {
               const currentBerth = portData.berths.find(b => b.id === selectedBerthId);
               if (!currentBerth) return null;
               const ship = currentBerth.ship;
               return (
                 <div className="space-y-6">
                    <input type="hidden" name="holds_count" value={ship?.holds?.length || 0} />
                    <input type="hidden" name="tonnage_count" value={ship?.tonnageList?.length || 0} />
                    <input type="hidden" name="client_count" value={ship?.clientList?.length || 0} />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Status do Berço</label><select name="status" defaultValue={currentBerth.status} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500"><option value="occupied">Ocupado / Em Operação</option><option value="stopped">Ocupado / Parado</option><option value="empty">Vazio</option></select></div>
                       <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Nome do Navio</label><input name="shipName" defaultValue={ship?.name || ''} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500" placeholder="Nome do Navio" /></div>
                       <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">ETB (Atracação)</label><input name="etb" defaultValue={ship?.etb || ''} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500" /></div>
                       <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">ETS (Saída)</label><input name="ets" defaultValue={ship?.ets || ''} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500" /></div>
                       <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Total Manifestado (Kt)</label><input name="manifest" type="number" step="0.001" defaultValue={ship?.manifest || 0} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500" /></div>
                       <div className="space-y-1.5"><label className="text-xs text-slate-400 font-semibold uppercase">Total Realizado (Kt)</label><input name="accumulated" type="number" step="0.001" defaultValue={ship?.accumulated || 0} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500" /></div>
                    </div>

                    <div className="p-4 bg-slate-900/40 rounded-lg border border-slate-700/50">
                       <h4 className="text-xs font-bold text-red-400 uppercase mb-4 flex items-center gap-2"><Icons.Alert className="w-4 h-4" /> Principais Paradas (Horas)</h4>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[1, 2, 3].map(i => (
                             <div key={i} className="flex gap-2">
                                <input name={`stop${i}_reason`} placeholder={`Motivo ${i}`} defaultValue={ship?.topStoppages?.[i-1]?.reason || ''} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white" />
                                <input name={`stop${i}_duration`} type="number" step="0.1" placeholder="Horas" defaultValue={ship?.topStoppages?.[i-1]?.duration || 0} className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white" />
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div className="flex justify-between items-center"><h4 className="text-sm font-bold text-white uppercase flex items-center gap-2"><Icons.Container className="w-4 h-4 text-blue-400" /> Gestão de Porões</h4><button type="button" onClick={handleAddHold} className="text-[10px] bg-blue-600 text-white px-2 py-1 rounded">Adicionar Porão</button></div>
                       <div className="space-y-3">
                          {ship?.holds?.map((h, i) => (
                             <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-slate-900/30 p-2 rounded border border-slate-800">
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase font-bold">Produto</span><input name={`hold_${h.id}_product`} defaultValue={h.product} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase font-bold">Manifestado</span><input name={`hold_${h.id}_manifest`} type="number" step="0.001" defaultValue={h.manifest} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase font-bold">Realizado</span><input name={`hold_${h.id}_accumulated`} type="number" step="0.001" defaultValue={h.accumulated} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="flex items-end justify-end"><button type="button" onClick={() => handleRemoveHold(i)} className="text-red-500 text-[10px] pb-2">Remover</button></div>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div className="flex justify-between items-center"><h4 className="text-sm font-bold text-white uppercase flex items-center gap-2"><Icons.Activity className="w-4 h-4 text-emerald-400" /> Arqueação por Produto</h4><button type="button" onClick={handleAddTonnage} className="text-[10px] bg-emerald-600 text-white px-2 py-1 rounded">Adicionar Produto</button></div>
                       <div className="space-y-3">
                          {ship?.tonnageList?.map((t, idx) => (
                             <div key={idx} className="bg-slate-900/30 p-3 rounded border border-slate-800 grid grid-cols-2 md:grid-cols-6 gap-3">
                                <div className="col-span-2 space-y-1"><span className="text-[9px] text-slate-500 uppercase">Produto</span><input name={`tonnage_${idx}_name`} defaultValue={t.product} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">07-13h</span><input name={`tonnage_${idx}_0713`} type="number" step="0.001" defaultValue={t.shifts.shift0713} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">13-19h</span><input name={`tonnage_${idx}_1319`} type="number" step="0.001" defaultValue={t.shifts.shift1319} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">19-01h</span><input name={`tonnage_${idx}_1901`} type="number" step="0.001" defaultValue={t.shifts.shift1901} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">01-07h</span><input name={`tonnage_${idx}_0107`} type="number" step="0.001" defaultValue={t.shifts.shift0107} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="col-span-1 space-y-1"><span className="text-[9px] text-slate-500 uppercase">Acum. Navio</span><input name={`tonnage_${idx}_acc_ship`} type="number" step="0.001" defaultValue={t.accumulatedShip} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="flex items-end"><button type="button" onClick={() => handleRemoveTonnage(idx)} className="text-red-500 text-[10px] pb-2">Remover</button></div>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div className="flex justify-between items-center"><h4 className="text-sm font-bold text-white uppercase flex items-center gap-2"><Icons.Users className="w-4 h-4 text-purple-400" /> Clientes & Exportadores</h4><button type="button" onClick={handleAddClient} className="text-[10px] bg-purple-600 text-white px-2 py-1 rounded">Adicionar Cliente</button></div>
                       <div className="space-y-3">
                          {ship?.clientList?.map((c, idx) => (
                             <div key={idx} className="bg-slate-900/30 p-3 rounded border border-slate-800 grid grid-cols-2 md:grid-cols-5 gap-3">
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">Exportador</span><input name={`client_${idx}_exporter`} defaultValue={c.exporter} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">Produto</span><input name={`client_${idx}_product`} defaultValue={c.product} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">Manifestado</span><input name={`client_${idx}_manifested`} type="number" step="0.001" defaultValue={c.manifested} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="space-y-1"><span className="text-[9px] text-slate-500 uppercase">Realizado (Az x Cli)</span><input name={`client_${idx}_accumulated`} type="number" step="0.001" defaultValue={c.accumulated} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs" /></div>
                                <div className="flex items-end"><button type="button" onClick={() => handleRemoveClient(idx)} className="text-red-500 text-[10px] pb-2">Remover</button></div>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-4">
                       <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2"><Icons.Clock className="w-4 h-4 text-amber-400" /> Registro de Logs de Turno</h4>
                       <div className="space-y-1.5"><label className="text-xs text-slate-400">Data do Log</label><input name="log_date" type="text" defaultValue={ship?.shiftLogs?.date || new Date().toLocaleDateString()} className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none" /></div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                             <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-500 uppercase">1º Terno</span><button type="button" onClick={() => handleAddLog('shift1')} className="text-[10px] bg-slate-700 text-white px-2 py-0.5 rounded">Add Log</button></div>
                             {ship?.shiftLogs?.shift1?.map((l, i) => (
                                <div key={i} className="flex gap-2 bg-slate-900/40 p-2 rounded border border-slate-800">
                                   <input name={`log_shift1_${i}_desc`} placeholder="Desc" defaultValue={l.description} className="flex-[3] bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px]" />
                                   <input name={`log_shift1_${i}_start`} placeholder="Ini" defaultValue={l.start} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px]" />
                                   <input name={`log_shift1_${i}_end`} placeholder="Fim" defaultValue={l.end} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px]" />
                                   <button type="button" onClick={() => handleRemoveLog('shift1', i)} className="text-red-400 text-[10px]">×</button>
                                </div>
                             ))}
                          </div>
                          <div className="space-y-3">
                             <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-500 uppercase">2º Terno</span><button type="button" onClick={() => handleAddLog('shift2')} className="text-[10px] bg-slate-700 text-white px-2 py-0.5 rounded">Add Log</button></div>
                             {ship?.shiftLogs?.shift2?.map((l, i) => (
                                <div key={i} className="flex gap-2 bg-slate-900/40 p-2 rounded border border-slate-800">
                                   <input name={`log_shift2_${i}_desc`} placeholder="Desc" defaultValue={l.description} className="flex-[3] bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px]" />
                                   <input name={`log_shift2_${i}_start`} placeholder="Ini" defaultValue={l.start} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px]" />
                                   <input name={`log_shift2_${i}_end`} placeholder="Fim" defaultValue={l.end} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px]" />
                                   <button type="button" onClick={() => handleRemoveLog('shift2', i)} className="text-red-400 text-[10px]">×</button>
                                </div>
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="text-right pt-6"><button type="submit" className="bg-green-600 hover:bg-green-500 text-white text-sm px-10 py-3 rounded font-bold shadow-lg">Salvar Operação no Banco</button></div>
                 </div>
               );
             })()}
          </form>
        )}

        {subTab === 'storage' && (
          <form onSubmit={handleUpdateStorage} className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg">
              <h3 className="text-lg font-bold text-blue-400 mb-6 flex items-center gap-2 border-b border-slate-700/50 pb-2"><Icons.Warehouse className="w-5 h-5" />Atualizar Estoque</h3>
              <div className="space-y-4">
                {portData.storage.map((unit) => (
                  <div key={unit.id} className="bg-slate-900/30 p-4 rounded-lg border border-slate-800">
                     <p className="text-sm font-bold text-white mb-2">{unit.name}</p>
                     {unit.subUnits && unit.subUnits.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {unit.subUnits.map(sub => (
                             <div key={sub.id}>
                               <label className="text-[10px] text-slate-500 uppercase font-bold">{sub.name}</label>
                               <input name={`storage_${unit.id}_${sub.id}`} defaultValue={sub.current} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none" type="number" step="0.1" />
                             </div>
                          ))}
                        </div>
                     ) : (
                        <div>
                           <label className="text-[10px] text-slate-500 uppercase font-bold">Volume Atual (Kt)</label>
                           <input name={`storage_${unit.id}`} defaultValue={unit.current} className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none" type="number" step="0.1" />
                        </div>
                     )}
                  </div>
                ))}
              </div>
              <div className="mt-6 text-right"><button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-6 py-2.5 rounded font-medium">Salvar Estoque</button></div>
          </form>
        )}
      </div>
    );
};

// --- Login Page ---

const LoginPage = ({ onLogin, users }: { onLogin: (u: User) => void, users: User[] }) => {
   const [username, setUsername] = useState('');
   const [password, setPassword] = useState('');
   const [activeTab, setActiveTab] = useState<UserRole>(UserRole.ADMIN);
   const [error, setError] = useState('');
   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const user = users.find(u => u.username === username && u.password === password && u.role === activeTab);
      if (user) onLogin(user);
      else if (username === 'admin' && password === '123' && activeTab === UserRole.ADMIN) onLogin({ id: '1', username: 'admin', password: '123', role: UserRole.ADMIN });
      else setError('Credenciais inválidas.');
   };
   return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
         <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 relative z-10">
             <div className="flex flex-col items-center mb-8"><div className="bg-blue-600 p-4 rounded-2xl mb-6"><Icons.Anchor className="w-10 h-10 text-white" /></div><h1 className="text-3xl font-bold text-white">PortOS</h1></div>
             <div className="flex mb-6 bg-slate-950 p-1 rounded-lg border border-slate-800"><button onClick={() => setActiveTab(UserRole.ADMIN)} className={`flex-1 py-2 text-sm font-bold rounded-md ${activeTab === UserRole.ADMIN ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Admin</button><button onClick={() => setActiveTab(UserRole.CLIENT)} className={`flex-1 py-2 text-sm font-bold rounded-md ${activeTab === UserRole.CLIENT ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Cliente</button></div>
             <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 px-4 text-white" placeholder="Usuário" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 px-4 text-white" placeholder="Senha" />
                {error && <p className="text-red-400 text-xs text-center">{error}</p>}
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-lg font-bold flex items-center justify-center gap-2">Entrar <Icons.ArrowRight className="w-4 h-4" /></button>
             </form>
         </div>
      </div>
   )
}

const ClientShipPage = ({ berth, onLogout, clientName }: { berth: Berth | undefined, onLogout: () => void, clientName?: string }) => {
  if (!berth || !berth.ship) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-center p-8"><div className="space-y-4"><Icons.Anchor className="w-16 h-16 mx-auto opacity-20" /><p className="text-slate-500">Nenhum navio vinculado ao seu acesso no momento.</p><button onClick={onLogout} className="text-blue-500 font-bold underline">Sair</button></div></div>;
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
       <header className="bg-slate-900 border-b border-slate-800 px-8 py-4 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-3"><div className="bg-blue-600 p-2 rounded-lg"><Icons.Anchor className="w-6 h-6 text-white" /></div><h1 className="text-xl font-bold text-white">PortOS Client</h1></div>
          <button onClick={onLogout} className="text-slate-400 flex items-center gap-2 hover:text-white transition-colors"><Icons.Logout className="w-4 h-4" />Sair</button>
       </header>
       <main className="flex-1 p-8 overflow-auto">
          <div className="max-w-[1400px] mx-auto"><OperationsView portData={{ lastUpdated: new Date(), users: [], kpis: { volume: { budgeted: 0, accumulated: 0, trend: 0 }, performance: { realRate: 0, necRate: 0, rhythm: 0 } }, berths: [berth], storage: [], lineUp: [], aiSummary: null, isAiLoading: false }} onGenerateInsight={() => {}} /></div>
       </main>
    </div>
  );
}

// INITIAL MOCK DATA (Only used if DB is empty)
const initialPortData: PortData = {
  lastUpdated: new Date(),
  users: [
    { id: '1', username: 'admin', password: '123', role: UserRole.ADMIN },
  ],
  kpis: {
    volume: { budgeted: 500, accumulated: 0, trend: 0 },
    performance: { realRate: 0, necRate: 0, rhythm: 0 }
  },
  berths: [
    { id: 'tgs-1-sul', name: 'TGS I SUL', status: 'empty', ship: null },
    { id: 'tgs-1-norte', name: 'TGS I NORTE', status: 'empty', ship: null },
    { id: 'tgs-2', name: 'TGS II', status: 'empty', ship: null }
  ],
  storage: [
    { id: 'silo-1', name: 'Silo 01', type: 'silo', current: 0, capacity: 50, percent: 0 },
    { id: 'silo-2', name: 'Silo 02', type: 'silo', current: 0, capacity: 50, percent: 0 },
    { id: 'silo-3', name: 'Silo 03', type: 'silo', current: 0, capacity: 50, percent: 0 },
    { id: 'yard-1', name: 'Pátio A', type: 'yard', current: 0, capacity: 100, percent: 0 },
    { id: 'wh-1', name: 'Armazém 1', type: 'warehouse', current: 0, capacity: 100, percent: 0, subUnits: [{id: 'bay-1', name: 'Baia 01', current: 0, capacity: 25}, {id: 'bay-2', name: 'Baia 02', current: 0, capacity: 25}, {id: 'bay-3', name: 'Baia 03', current: 0, capacity: 25}, {id: 'bay-4', name: 'Baia 04', current: 0, capacity: 25}] },
    { id: 'wh-2', name: 'Armazém 2', type: 'warehouse', current: 0, capacity: 100, percent: 0, subUnits: [{id: 'bay-5', name: 'Baia 05', current: 0, capacity: 25}, {id: 'bay-6', name: 'Baia 06', current: 0, capacity: 25}, {id: 'bay-7', name: 'Baia 07', current: 0, capacity: 25}, {id: 'bay-8', name: 'Baia 08', current: 0, capacity: 25}] },
    { id: 'wh-3', name: 'Armazém 3', type: 'warehouse', current: 0, capacity: 125, percent: 0, subUnits: [{id: 'bay-9', name: 'Baia 09', current: 0, capacity: 25}, {id: 'bay-10', name: 'Baia 10', current: 0, capacity: 25}, {id: 'bay-11', name: 'Baia 11', current: 0, capacity: 25}, {id: 'bay-12', name: 'Baia 12', current: 0, capacity: 25}, {id: 'bay-13', name: 'Baia 13', current: 0, capacity: 25}] }
  ],
  lineUp: [],
  aiSummary: null,
  isAiLoading: false
};

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [portData, setPortData] = useState<PortData>(initialPortData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isInitializing, setIsInitializing] = useState(true);

  // FETCH ALL DATA ON LOAD
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsInitializing(true);
        
        // 1. Fetch Users
        const { data: users } = await supabase.from('app_users').select('*');
        const mappedUsers: User[] = (users || []).map((u: any) => ({
             id: u.id, username: u.username, password: u.password, role: u.role as any, assignedBerthId: u.assigned_berth_id, clientName: u.client_name
        }));

        // 2. Fetch KPIs
        const { data: kpiData } = await supabase.from('kpis').select('*').single();
        const currentKpis: KPI = kpiData ? { volume: kpiData.volume, performance: kpiData.performance } : initialPortData.kpis;

        // 3. Fetch Berths
        const { data: berthsData } = await supabase.from('berths').select('*');
        const currentBerths: Berth[] = berthsData && berthsData.length > 0 
            ? berthsData.map((b: any) => ({ id: b.id, name: b.name, status: b.status, ship: b.ship_data }))
            : initialPortData.berths;

        // 4. Fetch Storage
        const { data: storageData } = await supabase.from('storage').select('*');
        const currentStorage: StorageUnit[] = storageData && storageData.length > 0
            ? storageData.map((s: any) => s.data)
            : initialPortData.storage;

        // 5. Fetch Lineup
        const { data: lineupData } = await supabase.from('lineups').select('*');
        const currentLineup: LineUpItem[] = lineupData && lineupData.length > 0
            ? lineupData.map((l: any) => l.data)
            : [];

        setPortData({
          ...initialPortData,
          users: mappedUsers.length > 0 ? mappedUsers : initialPortData.users,
          kpis: currentKpis,
          berths: currentBerths,
          storage: currentStorage,
          lineUp: currentLineup
        });

      } catch (err) {
        console.error("Erro ao carregar dados do banco:", err);
      } finally {
        setIsInitializing(false);
      }
    };
    fetchData();
  }, []);

  const handleGenerateInsight = async () => {
     setPortData(prev => ({ ...prev, isAiLoading: true }));
     const insight = await generateOperationalInsight(portData);
     setPortData(prev => ({ ...prev, aiSummary: insight, isAiLoading: false }));
  };

  if (isInitializing) {
     return (
       <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-center">
          <Icons.Anchor className="w-16 h-16 text-blue-600 animate-bounce mb-4" />
          <h2 className="text-white text-xl font-bold">Conectando ao Porto...</h2>
          <p className="text-slate-500 mt-2">Sincronizando dados operacionais em tempo real.</p>
       </div>
     );
  }

  if (!user) return <LoginPage onLogin={setUser} users={portData.users} />;
  
  if (user.role === UserRole.CLIENT) {
    const clientBerth = portData.berths.find(b => b.id === user.assignedBerthId);
    return <ClientShipPage berth={clientBerth} onLogout={() => setUser(null)} clientName={user.clientName} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-200 font-sans">
       <aside className="w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col py-6 px-4">
         <div className="flex items-center gap-3 mb-10"><div className="bg-blue-600 p-2 rounded-xl"><Icons.Anchor className="w-6 h-6 text-white" /></div><span className="text-xl font-bold hidden lg:block">PortOS</span></div>
         <nav className="flex-1 space-y-2">
             <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}><Icons.Dashboard className="w-5 h-5" /><span className="hidden lg:block">Operações</span></button>
             <button onClick={() => setActiveTab('lineup')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'lineup' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}><Icons.List className="w-5 h-5" /><span className="hidden lg:block">Line Up</span></button>
             <button onClick={() => setActiveTab('storage')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'storage' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}><Icons.Warehouse className="w-5 h-5" /><span className="hidden lg:block">Estoque</span></button>
             <button onClick={() => setActiveTab('control')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'control' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}><Icons.Settings className="w-5 h-5" /><span className="hidden lg:block">Controle</span></button>
         </nav>
         <button onClick={() => setUser(null)} className="flex items-center gap-3 p-3 text-slate-400 hover:text-red-400 transition-colors mt-auto border-t border-slate-800/50 pt-6"><Icons.Logout className="w-5 h-5" /><span className="hidden lg:block font-medium">Sair</span></button>
       </aside>
       <main className="flex-1 overflow-auto bg-slate-950 p-8">
            <header className="flex justify-between items-center mb-8">
               <div>
                  <h2 className="text-3xl font-black text-white tracking-tight">{activeTab === 'dashboard' ? 'Painel de Operações' : activeTab === 'lineup' ? 'Grade de Atracação (Line Up)' : activeTab === 'storage' ? 'Monitoramento de Estoque' : 'Sala de Controle e Gestão'}</h2>
                  <p className="text-slate-500 text-sm mt-1">Status do Porto em tempo real • Última sincronização: {portData.lastUpdated.toLocaleTimeString()}</p>
               </div>
            </header>
            {activeTab === 'dashboard' && <OperationsView portData={portData} onGenerateInsight={handleGenerateInsight} />}
            {activeTab === 'lineup' && <LineUpView lineUp={portData.lineUp} />}
            {activeTab === 'storage' && <StorageView portData={portData} />}
            {activeTab === 'control' && <ControlRoom portData={portData} setPortData={setPortData} />}
       </main>
    </div>
  );
};

export default App;