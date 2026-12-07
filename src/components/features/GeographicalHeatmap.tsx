import React, { useEffect, useMemo, useRef } from 'react';
import { MapPin } from 'lucide-react';
import * as d3 from 'd3';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';

interface GeographicalHeatmapProps {
  lang: Language;
}

export const GeographicalHeatmap: React.FC<GeographicalHeatmapProps> = ({ lang }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rtl = isRTL(lang);
  const o = useMemo(() => getBundle3cOps(lang), [lang]);

  const gazaRegions = useMemo(
    () => [
      { id: 'north', name: o.hmNorth, x: 70, y: 30, value: 320 },
      { id: 'gaza', name: o.hmGaza, x: 65, y: 45, value: 580 },
      { id: 'middle', name: o.hmMiddle, x: 60, y: 60, value: 410 },
      { id: 'khan', name: o.hmKhan, x: 50, y: 75, value: 450 },
      { id: 'rafah', name: o.hmRafah, x: 45, y: 90, value: 290 },
    ],
    [o.hmNorth, o.hmGaza, o.hmMiddle, o.hmKhan, o.hmRafah]
  );

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 400;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('width', width).attr('height', height);

    const maxValue = d3.max(gazaRegions, (d) => d.value) || 1000;
    const xScale = d3.scaleLinear().domain([0, 100]).range([0, width]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([0, height]);
    const radiusScale = d3.scaleSqrt().domain([0, maxValue]).range([10, 40]);
    const colorScale = d3.scaleSequential(d3.interpolate('#5eead4', '#0f766e')).domain([0, maxValue]);

    const lineGenerator = d3
      .line<[number, number]>()
      .x((d) => xScale(d[0]))
      .y((d) => yScale(d[1]))
      .curve(d3.curveCatmullRom);

    const coastLine: [number, number][] = [
      [85, 10],
      [80, 25],
      [75, 45],
      [70, 60],
      [60, 80],
      [55, 95],
    ];

    svg
      .append('path')
      .datum(coastLine)
      .attr('d', lineGenerator)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(148, 163, 184, 0.45)')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '5,5');

    const tooltip = d3
      .select(containerRef.current)
      .append('div')
      .attr(
        'class',
        'bg-white/95 dark:bg-slate-900/95 border border-teal-500 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white shadow-lg'
      )
      .style('position', 'absolute')
      .style('visibility', 'hidden')
      .style('pointer-events', 'none')
      .style('z-index', 10);

    const nodes = svg
      .selectAll('g.node')
      .data(gazaRegions)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (d) => `translate(${xScale(d.x)}, ${yScale(d.y)})`)
      .style('cursor', 'pointer')
      .on('mouseover', function (_event, d) {
        d3.select(this)
          .select('circle')
          .transition()
          .duration(200)
          .attr('r', radiusScale(d.value) + 5)
          .attr('stroke', '#14b8a6')
          .attr('stroke-width', 2);

        tooltip
          .html(
            `
          <div style="font-weight: bold; color: #0d9488; margin-bottom: 4px;">${d.name}</div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="color: var(--noor-text); font-weight: 700;">${d.value}</span>
            <span style="color: var(--noor-text-muted); font-size: 10px;">${o.hmCountLabel}</span>
          </div>
        `
          )
          .style('visibility', 'visible');
      })
      .on('mousemove', function (event) {
        const containerRect = containerRef.current!.getBoundingClientRect();
        const mouseX = event.clientX - containerRect.left;
        const mouseY = event.clientY - containerRect.top;

        tooltip.style('top', `${mouseY - 60}px`).style('left', `${mouseX - 50}px`);
      })
      .on('mouseout', function (_event, d) {
        d3.select(this)
          .select('circle')
          .transition()
          .duration(200)
          .attr('r', radiusScale(d.value))
          .attr('stroke', 'none');

        tooltip.style('visibility', 'hidden');
      });

    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    nodes
      .append('circle')
      .attr('r', 0)
      .attr('fill', (d) => colorScale(d.value))
      .style('filter', 'url(#glow)')
      .style('opacity', 0.85)
      .transition()
      .duration(1000)
      .delay((_d, i) => i * 150)
      .attr('r', (d) => radiusScale(d.value));

    nodes
      .append('text')
      .text((d) => d.name)
      .attr('text-anchor', rtl ? 'end' : 'start')
      .attr('x', rtl ? -15 : 15)
      .attr('y', 4)
      .style('fill', 'currentColor')
      .style('font-size', '11px')
      .style('font-weight', '600')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .transition()
      .duration(1000)
      .delay((_d, i) => i * 150 + 500)
      .style('opacity', 1);

    nodes
      .append('circle')
      .attr('r', (d) => radiusScale(d.value))
      .attr('fill', 'none')
      .attr('stroke', (d) => colorScale(d.value))
      .attr('stroke-width', 1)
      .style('opacity', 0.5)
      .transition()
      .duration(2000)
      .delay((_d, i) => i * 200)
      .on('start', function repeat(this: Element) {
        d3.active(this)
          ?.attr('r', (d: unknown) => radiusScale((d as { value: number }).value) + 15)
          .style('opacity', 0)
          .transition()
          .duration(0)
          .attr('r', (d: unknown) => radiusScale((d as { value: number }).value))
          .style('opacity', 0.5)
          .transition()
          .duration(2000)
          .on('start', repeat);
      });

    return () => {
      tooltip.remove();
    };
  }, [lang, rtl, gazaRegions, o.hmCountLabel]);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 shadow-lg shadow-stone-900/5 dark:shadow-xl space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{o.hmTitle}</span>
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/10 px-2 py-1 rounded font-mono border border-teal-200 dark:border-teal-500/20">
            D3.js ENGINE
          </span>
          <HelpTooltip id="cqm-analytics-heatmap-btn" helpKey="analyticsHeatmap" lang={lang} accent="teal" />
        </div>
      </div>

      <div
        ref={containerRef}
        className="w-full relative h-[400px] bg-[#FAF8F4] dark:bg-slate-950/50 rounded-xl border border-stone-200 dark:border-slate-800/80 overflow-hidden"
      >
        <svg ref={svgRef} className="w-full h-full text-slate-800 dark:text-slate-200" />
      </div>
    </div>
  );
};
