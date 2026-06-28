import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Property } from '../types';
import { BarChart3, IndianRupee, Percent, Activity, SlidersHorizontal } from 'lucide-react';

interface ComparativePriceChartProps {
  properties: Property[];
}

interface CityStats {
  city: string;
  avgPrice: number;
  avgCommission: number;
  count: number;
}

export default function ComparativePriceChart({ properties }: ComparativePriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  
  const [metric, setMetric] = useState<'price' | 'commission'>('price');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'commission_desc' | 'alphabetical'>('price_desc');
  const [dimensions, setDimensions] = useState({ width: 600, height: 350 });
  const [hoveredData, setHoveredData] = useState<CityStats | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // 1. Process properties into city stats
  const cityStats: CityStats[] = React.useMemo(() => {
    const groups: { [city: string]: { totalPrice: number; totalComm: number; count: number } } = {};
    
    properties.forEach(p => {
      const city = p.city || 'Other/Unknown';
      if (!groups[city]) {
        groups[city] = { totalPrice: 0, totalComm: 0, count: 0 };
      }
      groups[city].totalPrice += p.price || 0;
      groups[city].totalComm += p.customCommissionPercentage || 0;
      groups[city].count += 1;
    });

    return Object.entries(groups).map(([city, data]) => ({
      city,
      avgPrice: data.totalPrice / data.count,
      avgCommission: data.totalComm / data.count,
      count: data.count
    }));
  }, [properties]);

  // 2. Sort city stats
  const sortedStats = React.useMemo(() => {
    const list = [...cityStats];
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.avgPrice - b.avgPrice);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.avgPrice - a.avgPrice);
    } else if (sortBy === 'commission_desc') {
      list.sort((a, b) => b.avgCommission - a.avgCommission);
    } else {
      list.sort((a, b) => a.city.localeCompare(b.city));
    }
    return list;
  }, [cityStats, sortBy]);

  // 3. Handle Responsive Resizing
  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      // Define appropriate width and high-contrast height scaling
      setDimensions({
        width: Math.max(width, 300),
        height: 350
      });
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // 4. Render D3 Chart inside SVG
  useEffect(() => {
    if (!svgRef.current || sortedStats.length === 0) return;

    // Clear previous drawing contents
    const svgEl = d3.select(svgRef.current);
    svgEl.selectAll('*').remove();

    const { width, height } = dimensions;
    const margin = { top: 30, right: 20, bottom: 65, left: 75 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Append main canvas group
    const g = svgEl
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale (Cities)
    const x = d3.scaleBand()
      .domain(sortedStats.map((d: CityStats) => d.city))
      .range([0, chartWidth])
      .padding(0.3);

    // Y Scale (Values based on selected metric)
    const maxValPrice = d3.max(sortedStats, (d: CityStats) => d.avgPrice) ?? 100000;
    const maxValComm = d3.max(sortedStats, (d: CityStats) => d.avgCommission) ?? 5;
    const yMax = metric === 'price' ? maxValPrice * 1.15 : maxValComm * 1.15;

    const y = d3.scaleLinear()
      .domain([0, yMax])
      .range([chartHeight, 0]);

    // Gridlines for premium aesthetic
    const makeYGridlines = () => d3.axisLeft(y).ticks(5);

    g.append('g')
      .attr('class', 'grid text-slate-100 opacity-60')
      .call(makeYGridlines()
        .tickSize(-chartWidth)
        .tickFormat(() => '')
      );

    // X Axis
    const xAxis = g.append('g')
      .attr('transform', `translate(0,${chartHeight})`)
      .call(d3.axisBottom(x));

    // Rotate names nicely for legibility
    xAxis.selectAll('text')
      .attr('transform', 'translate(-10,12)rotate(-35)')
      .style('text-anchor', 'end')
      .attr('class', 'text-[10px] font-sans font-bold fill-slate-500');

    xAxis.select('.domain').attr('stroke', '#cbd5e1');
    xAxis.selectAll('.tick line').attr('stroke', '#cbd5e1');

    // Y Axis
    const formatYScale = (val: number) => {
      if (metric === 'price') {
        if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
        if (val >= 100000) return `₹${(val / 100000).toFixed(0)} Lac`;
        return `₹${val.toLocaleString('en-IN')}`;
      }
      return `${val.toFixed(1)}%`;
    };

    const yAxis = g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => formatYScale(d as number)));

    yAxis.selectAll('text')
      .attr('class', 'text-[10px] font-mono font-bold fill-slate-500');

    yAxis.select('.domain').attr('stroke', '#cbd5e1');
    yAxis.selectAll('.tick line').attr('stroke', '#cbd5e1');

    // Gradient definitions inside defs
    const defs = svgEl.append('defs');

    const gradPrice = defs.append('linearGradient')
      .attr('id', 'priceGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradPrice.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#6366f1'); // Indigo 500

    gradPrice.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#4f46e5'); // Indigo 600

    const gradComm = defs.append('linearGradient')
      .attr('id', 'commGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradComm.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981'); // Emerald 500

    gradComm.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#059669'); // Emerald 600

    const activeGradient = metric === 'price' ? 'url(#priceGradient)' : 'url(#commGradient)';
    const hoverColor = metric === 'price' ? '#3730a3' : '#065f46'; // Deep Indigo or Deep Emerald

    // Tooltip indicator line or rect (highlighting active slot)
    const hoverBgRect = g.append('rect')
      .attr('fill', 'rgba(79, 70, 229, 0.03)')
      .attr('style', 'display: none;');

    // Data Bars
    g.selectAll<SVGRectElement, CityStats>('.bar')
      .data(sortedStats)
      .enter()
      .append('rect')
      .attr('class', 'bar cursor-pointer transition-all duration-150')
      .attr('x', (d: CityStats) => x(d.city) || 0)
      .attr('y', () => chartHeight) // Animation start
      .attr('width', x.bandwidth())
      .attr('height', 0) // Animation start
      .attr('fill', activeGradient)
      .attr('rx', 4)
      .on('mouseover', function(event, d: CityStats) {
        d3.select(this)
          .transition()
          .duration(100)
          .attr('fill', hoverColor)
          .attr('transform', `scale(1.02)`)
          .style('filter', 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))');
        
        // Highlight background slot
        const barX = x(d.city) || 0;
        hoverBgRect
          .attr('x', barX - (x.step() * x.padding() / 2))
          .attr('y', 0)
          .attr('width', x.step())
          .attr('height', chartHeight)
          .style('display', 'block');

        setHoveredData(d);
      })
      .on('mousemove', function(event) {
        if (!svgRef.current) return;
        const bounds = svgRef.current.getBoundingClientRect();
        // Position tooltip relative to container node bounds
        setTooltipPos({
          x: event.clientX - bounds.left + 15,
          y: event.clientY - bounds.top - 70
        });
      })
      .on('mouseleave', function() {
        d3.select(this)
          .transition()
          .duration(150)
          .attr('fill', activeGradient)
          .attr('transform', `scale(1)`)
          .style('filter', 'none');

        hoverBgRect.style('display', 'none');
        setHoveredData(null);
      })
      .transition()
      .duration(600)
      .delay((_d, i) => i * 40)
      .attr('y', (d: CityStats) => y(metric === 'price' ? d.avgPrice : d.avgCommission))
      .attr('height', (d: CityStats) => chartHeight - y(metric === 'price' ? d.avgPrice : d.avgCommission));

    // Optional Value Labels atop each bar
    g.selectAll('.bar-label')
      .data(sortedStats)
      .enter()
      .append('text')
      .attr('class', 'text-[9px] font-mono font-bold text-center fill-slate-500 select-none pointer-events-none')
      .attr('x', (d: CityStats) => (x(d.city) || 0) + x.bandwidth() / 2)
      .attr('y', (d: CityStats) => y(metric === 'price' ? d.avgPrice : d.avgCommission) - 6)
      .attr('text-anchor', 'middle')
      .style('opacity', 0)
      .text((d: CityStats) => {
        const val = metric === 'price' ? d.avgPrice : d.avgCommission;
        if (metric === 'price') {
          if (val >= 10000000) return `${(val / 10000000).toFixed(1)}Cr`;
          if (val >= 100000) return `${(val / 100000).toFixed(0)}L`;
          return `${Math.round(val / 1000)}k`;
        }
        return `${val.toFixed(1)}%`;
      })
      .transition()
      .duration(700)
      .delay((_d, i) => i * 45)
      .style('opacity', dimensions.width > 500 ? 0.95 : 0);

  }, [sortedStats, metric, dimensions]);

  // Utility Indian Currency formatting for presentation
  const formatPresentationPrice = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Crore`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div id="market-valuation-widget" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-left relative transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100">
        <div className="space-y-0.5">
          <span className="bg-indigo-100 text-indigo-700 text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full font-mono tracking-wider flex items-center gap-1 w-fit">
            <Activity className="w-3 h-3 animate-pulse" /> Advanced Market Analytics
          </span>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2 mt-1">
            <BarChart3 className="w-4.5 h-4.5 text-indigo-600" /> Real-Time City Market Valuation Index
          </h3>
          <p className="text-xs text-slate-500 max-w-xl font-medium">
            Dynamic D3.js analysis mapping average listing volumes directly against commission rates. Perfect for optimizing broker lead-routing efficiency.
          </p>
        </div>

        {/* Dynamic Filters Desk */}
        <div className="flex flex-wrap items-center gap-2 lg:gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200/60 self-start md:self-center">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-extrabold font-sans pr-2 border-r border-slate-205 border-slate-200">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" /> Analytical Views:
          </div>

          {/* Toggle Metric View */}
          <div className="flex gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-xs">
            <button
              onClick={() => setMetric('price')}
              className={`px-3 py-1 text-xs font-black rounded transition-all cursor-pointer flex items-center gap-1 ${
                metric === 'price'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <IndianRupee className="w-3 h-3" /> Average Price
            </button>
            <button
              onClick={() => setMetric('commission')}
              className={`px-3 py-1 text-xs font-black rounded transition-all cursor-pointer flex items-center gap-1 ${
                metric === 'commission'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Percent className="w-3 h-3" /> Commission %
            </button>
          </div>

          {/* Sort selection dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs font-black bg-white select:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="price_desc">Price: Highest First</option>
            <option value="price_asc">Price: Lowest First</option>
            <option value="commission_desc">Commission %: Higher First</option>
            <option value="alphabetical">City (A - Z)</option>
          </select>
        </div>
      </div>

      {sortedStats.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
          <p className="text-xs font-bold font-mono">No city listing aggregates detected</p>
          <p className="text-[10px]">Add and share active assets inside the listings tab to populate indexes</p>
        </div>
      ) : (
        <div ref={containerRef} className="w-full relative bg-slate-50/50 p-2 rounded-xl border border-slate-100/80 overflow-hidden">
          {/* Main D3 Bar Chart Canvas */}
          <svg ref={svgRef} className="w-full h-[350px] mx-auto block" />

          {/* D3 Hover Tooltip */}
          {hoveredData && (
            <div
              className={`absolute pointer-events-none bg-slate-900 text-white p-3.5 rounded-lg shadow-xl border border-slate-800 text-xs text-left max-w-sm space-y-2 animate-fade-in z-20`}
              style={{
                left: `${tooltipPos.x}px`,
                top: `${tooltipPos.y}px`,
              }}
            >
              <div className="border-b border-white/10 pb-1.5 flex items-center justify-between">
                <span className="font-sans font-black uppercase text-[10px] tracking-widest text-indigo-300">
                  📍 {hoveredData.city}
                </span>
                <span className="bg-white/10 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full font-mono">
                  {hoveredData.count} {hoveredData.count === 1 ? 'Listing' : 'Listings'}
                </span>
              </div>
              <div className="space-y-1 text-[11px] font-sans">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400 font-medium">Average Price:</span>
                  <span className="font-extrabold text-white text-right">
                    {formatPresentationPrice(hoveredData.avgPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400 font-medium">Average Commission:</span>
                  <span className="font-bold text-emerald-400 text-right">
                    {hoveredData.avgCommission.toFixed(2)}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-white/5 text-[9px] text-indigo-200">
                  <span className="font-mono">Estimated L1 Payout:</span>
                  <strong className="font-extrabold">
                    {formatPresentationPrice(hoveredData.avgPrice * (hoveredData.avgCommission / 100) * 0.1)}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Helper Legend / Insight Deck */}
      {sortedStats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4 pt-3.5 border-t border-slate-100 text-xs">
          <div className="flex items-start gap-2.5 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/40 text-slate-600">
            <span className="p-1 px-1.5 bg-indigo-150 bg-indigo-100 text-indigo-600 rounded font-black text-[10px] font-mono leading-none">HOT</span>
            <div>
              <p className="font-black text-slate-800 leading-tight">Elite High Value Hub</p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                {(() => {
                  const maxCity = [...cityStats].sort((a, b) => b.avgPrice - a.avgPrice)[0];
                  return `${maxCity.city} leads average prices at ${formatPresentationPrice(maxCity.avgPrice)}. ideal for premium co-broker assignments.`;
                })()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100/40 text-slate-600">
            <span className="p-1 px-1.5 bg-emerald-150 bg-emerald-100 text-emerald-600 rounded font-black text-[10px] font-mono leading-none">ROA</span>
            <div>
              <p className="font-black text-slate-800 leading-tight">Peak Commission Market</p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                {(() => {
                  const maxComm = [...cityStats].sort((a, b) => b.avgCommission - a.avgCommission)[0];
                  return `${maxComm.city} offers maximum average broker payouts at ${maxComm.avgCommission.toFixed(1)}%. Great for high sponsor returns.`;
                })()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-50/80 p-2.5 rounded-lg border border-slate-205 border-slate-205 p-2.5 rounded-lg border border-slate-200/40 text-slate-600">
            <span className="p-1 px-1.5 bg-slate-200 text-slate-600 rounded font-black text-[10px] font-mono leading-none">MTD</span>
            <div>
              <p className="font-black text-slate-800 leading-tight">National Network Aggregates</p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                Total aggregate value of ₹{(properties.reduce((a, b) => a + (b.price || 0), 0) / 10000000).toFixed(2)} Cr spread across {cityStats.length} major Indian cities.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
