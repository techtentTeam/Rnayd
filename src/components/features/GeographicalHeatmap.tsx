import React, { useEffect, useMemo, useRef } from 'react';
import { MapPin } from 'lucide-react';
import * as d3 from 'd3';
import { Language, Publisher } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { buildHeatmapNodes } from '../../lib/analyticsMetrics';
import { HelpTooltip } from '../common/HelpTooltip';

interface GeographicalHeatmapProps {
  lang: Language;
  publishers?: Publisher[];
}

export const GeographicalHeatmap: React.FC<GeographicalHeatmapProps> = ({
  lang,
  publishers = [],
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rtl = isRTL(lang);
  const o = useMemo(() => getBundle3cOps(lang), [lang]);

  const heatmapNodes = useMemo(
    () =>
      buildHeatmapNodes(publishers, {
        hmNorth: o.hmNorth,
        hmGaza: o.hmGaza,
        hmMiddle: o.hmMiddle,
        hmKhan: o.hmKhan,
        hmRafah: o.hmRafah,
      }),
    [publishers, o.hmNorth, o.hmGaza, o.hmMiddle, o.hmKhan, o.hmRafah]
  );

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    if (heatmapNodes.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = 400;
    svg.attr('width', width).attr('height', height);

    const maxValue = d3.max(heatmapNodes, (d) => d.value) || 1;
    const xScale = d3.scaleLinear().domain([0, 100]).range([0, width]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([0, height]);
    const radiusScale = d3.scaleSqrt().domain([0, maxValue]).range([12, 38]);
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
      .data(heatmapNodes)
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

        tooltip.selectAll('*').remove();
        tooltip
          .append('div')
          .style('font-weight', 'bold')
          .style('color', '#0d9488')
          .style('margin-bottom', '4px')
          .text(d.name);
        const row = tooltip
          .append('div')
          .style('display', 'flex')
          .style('align-items', 'center')
          .style('gap', '6px');
        row.append('span').style('font-weight', '700').text(String(d.value));
        row.append('span').style('font-size', '10px').text(o.hmCountLabel);
        tooltip.style('visibility', 'visible');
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

    return () => {
      tooltip.remove();
    };
  }, [lang, rtl, heatmapNodes, o.hmCountLabel]);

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
        {heatmapNodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {o.hmEmptyNotice}
          </div>
        )}
      </div>
    </div>
  );
};
