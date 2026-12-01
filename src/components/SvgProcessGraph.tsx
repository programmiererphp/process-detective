/**
 * Process Detective - Interactive Deterministic SVG Process Graph (DFG)
 * High clarity, zero heavy external graph dependencies.
 * Includes: Layered topological positioning, Bezier curves, bottleneck highlighting,
 * edge metric toggle, variant filtering, zoom/pan controls, and explicit elapsed interval disclaimer.
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React, { useMemo, useState } from 'react';
import { DfgEdge, DfgNode, DirectlyFollowsGraph, ProcessVariant, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  AlertCircle,
  Clock,
  Filter,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { formatDurationHours } from '../engine/processMining';

interface SvgProcessGraphProps {
  dfg: DirectlyFollowsGraph;
  variants: ProcessVariant[];
  currentLang: SupportedLanguage;
  selectedVariantKey?: string;
  onSelectVariant?: (variantKey: string | undefined) => void;
}

export type EdgeMetricMode = 'frequency' | 'median' | 'mean';

interface NodeLayout {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rank: number;
  frequency: number;
  isStart: boolean;
  isEnd: boolean;
}

export const SvgProcessGraph: React.FC<SvgProcessGraphProps> = ({
  dfg,
  variants,
  currentLang,
  selectedVariantKey,
  onSelectVariant,
}) => {
  const t = getTranslation(currentLang);

  const [metricMode, setMetricMode] = useState<EdgeMetricMode>('median');
  const [minEdgeThreshold, setMinEdgeThreshold] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedEdge, setSelectedEdge] = useState<DfgEdge | null>(null);
  const [selectedNode, setSelectedNode] = useState<DfgNode | null>(null);

  // 1. Determine topological ranks for nodes
  const layout = useMemo(() => {
    if (!dfg.nodes || dfg.nodes.length === 0) {
      return { nodes: [], edges: [], width: 800, height: 400 };
    }

    // Determine average position of each activity across all variants
    const activityPosSum = new Map<string, { sum: number; count: number }>();
    for (const v of variants) {
      v.sequence.forEach((act, idx) => {
        const cur = activityPosSum.get(act) || { sum: 0, count: 0 };
        cur.sum += idx;
        cur.count += 1;
        activityPosSum.set(act, cur);
      });
    }

    // Rank nodes based on their average position
    const nodeRanks = new Map<string, number>();
    for (const node of dfg.nodes) {
      const pos = activityPosSum.get(node.id);
      const avgPos = pos && pos.count > 0 ? pos.sum / pos.count : 0;
      nodeRanks.set(node.id, avgPos);
    }

    // Group nodes into discrete rank columns
    const sortedNodes = [...dfg.nodes].sort((a, b) => {
      const rankA = nodeRanks.get(a.id) ?? 0;
      const rankB = nodeRanks.get(b.id) ?? 0;
      return rankA - rankB;
    });

    // Bucket nodes into levels
    const rankColumns: DfgNode[][] = [];
    let currentColumn: DfgNode[] = [];
    let prevRank = -1;

    for (const n of sortedNodes) {
      const r = Math.round((nodeRanks.get(n.id) ?? 0) * 1.5);
      if (prevRank === -1 || r === prevRank) {
        currentColumn.push(n);
        prevRank = r;
      } else {
        if (currentColumn.length >= 3 || r > prevRank) {
          rankColumns.push(currentColumn);
          currentColumn = [n];
          prevRank = r;
        } else {
          currentColumn.push(n);
        }
      }
    }
    if (currentColumn.length > 0) {
      rankColumns.push(currentColumn);
    }

    // Position coordinates
    const NODE_WIDTH = 150;
    const NODE_HEIGHT = 58;
    const HORIZONTAL_GAP = 90;
    const VERTICAL_GAP = 40;
    const PADDING_X = 60;
    const PADDING_Y = 50;

    let maxColumnNodes = 1;
    rankColumns.forEach((col) => {
      if (col.length > maxColumnNodes) maxColumnNodes = col.length;
    });

    const totalWidth = PADDING_X * 2 + rankColumns.length * (NODE_WIDTH + HORIZONTAL_GAP);
    const totalHeight = Math.max(380, PADDING_Y * 2 + maxColumnNodes * (NODE_HEIGHT + VERTICAL_GAP));

    const positionedNodes: NodeLayout[] = [];

    rankColumns.forEach((col, colIdx) => {
      const colX = PADDING_X + colIdx * (NODE_WIDTH + HORIZONTAL_GAP);
      const colHeight = col.length * NODE_HEIGHT + (col.length - 1) * VERTICAL_GAP;
      const startY = (totalHeight - colHeight) / 2;

      col.forEach((node, rowIdx) => {
        const nodeY = startY + rowIdx * (NODE_HEIGHT + VERTICAL_GAP);
        positionedNodes.push({
          id: node.id,
          label: node.label,
          x: colX,
          y: nodeY,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
          rank: colIdx,
          frequency: node.frequency,
          isStart: node.isStart,
          isEnd: node.isEnd,
        });
      });
    });

    return {
      nodes: positionedNodes,
      width: Math.max(850, totalWidth),
      height: totalHeight,
    };
  }, [dfg.nodes, variants]);

  // Node position map for quick lookup
  const nodeMap = useMemo(() => {
    const map = new Map<string, NodeLayout>();
    layout.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [layout.nodes]);

  // Selected variant edge sequence filter
  const activeVariantTransitions = useMemo(() => {
    if (!selectedVariantKey) return null;
    const variant = variants.find((v) => v.variantKey === selectedVariantKey);
    if (!variant) return null;
    const set = new Set<string>();
    for (let i = 0; i < variant.sequence.length - 1; i++) {
      set.add(`${variant.sequence[i]}:::${variant.sequence[i + 1]}`);
    }
    return set;
  }, [selectedVariantKey, variants]);

  // Filter edges based on threshold and active variant
  const visibleEdges = useMemo(() => {
    return dfg.edges.filter((e) => {
      if (e.transitionCount < minEdgeThreshold) return false;
      return true;
    });
  }, [dfg.edges, minEdgeThreshold]);

  // Helper to compute path for an edge
  const getEdgePath = (edge: DfgEdge) => {
    const src = nodeMap.get(edge.source);
    const tgt = nodeMap.get(edge.target);
    if (!src || !tgt) return null;

    // Self loop
    if (edge.source === edge.target) {
      const x = src.x + src.width / 2;
      const y = src.y;
      return {
        path: `M ${x - 20} ${y} C ${x - 30} ${y - 45}, ${x + 30} ${y - 45}, ${x + 20} ${y}`,
        midX: x,
        midY: y - 48,
        isLoop: true,
      };
    }

    // Normal forward or backward edge
    const isForward = tgt.x >= src.x + src.width;
    const startX = isForward ? src.x + src.width : src.x;
    const startY = src.y + src.height / 2;

    const endX = isForward ? tgt.x : tgt.x + tgt.width;
    const endY = tgt.y + tgt.height / 2;

    const dx = endX - startX;
    const dy = endY - startY;

    if (isForward) {
      const cx1 = startX + Math.abs(dx) * 0.45;
      const cy1 = startY;
      const cx2 = endX - Math.abs(dx) * 0.45;
      const cy2 = endY;
      return {
        path: `M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`,
        midX: (startX + endX) / 2,
        midY: (startY + endY) / 2 + (dy === 0 ? -12 : 0),
        isLoop: false,
      };
    } else {
      // Backward edge: loop underneath or over
      const arcOffset = 60 + Math.abs(src.rank - tgt.rank) * 15;
      const midY = Math.max(src.y + src.height, tgt.y + tgt.height) + arcOffset;
      const midX = (startX + endX) / 2;
      return {
        path: `M ${src.x + src.width / 2} ${src.y + src.height} Q ${midX} ${midY}, ${tgt.x + tgt.width / 2} ${tgt.y + tgt.height}`,
        midX,
        midY: midY - 14,
        isLoop: false,
      };
    }
  };

  // Zoom handlers
  const handleZoomIn = () => setZoomLevel((z) => Math.min(2.5, z + 0.15));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.4, z - 0.15));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* Disclaimer Banner: Explicitly mandated */}
      <div className="bg-amber-50/90 border-b border-amber-200/80 px-4 py-2.5 text-xs text-amber-900 flex items-start space-x-2">
        <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold">{t.elapsedIntervalDisclaimerTitle}</strong>{' '}
          <span className="text-amber-800">{t.elapsedIntervalDisclaimer}</span>
        </div>
      </div>

      {/* Graph Toolbar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Metric Mode Switcher */}
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-700">{t.graphMetricLabel}</span>
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-xs">
            <button
              onClick={() => setMetricMode('frequency')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                metricMode === 'frequency'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.metricFrequency}
            </button>
            <button
              onClick={() => setMetricMode('median')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                metricMode === 'median'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.metricMedianInterval}
            </button>
            <button
              onClick={() => setMetricMode('mean')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                metricMode === 'mean'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.metricMeanInterval}
            </button>
          </div>
        </div>

        {/* Variant Filter Dropdown */}
        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-700">{t.filterVariantLabel}</span>
          <select
            value={selectedVariantKey || ''}
            onChange={(e) => onSelectVariant?.(e.target.value || undefined)}
            className="rounded-lg border-slate-300 text-xs bg-white py-1 px-2.5 shadow-xs focus:ring-teal-500 focus:border-teal-500 max-w-[220px] truncate"
          >
            <option value="">{t.allVariants}</option>
            {variants.map((v, i) => (
              <option key={v.variantKey} value={v.variantKey}>
                #{i + 1} ({v.caseCount} Fälle / {v.casePercentage.toFixed(0)}%)
              </option>
            ))}
          </select>
        </div>

        {/* Edge Threshold Slider */}
        {dfg.maxEdgeCount > 1 && (
          <div className="flex items-center space-x-2">
            <span className="text-slate-600">{t.edgeThresholdLabel}</span>
            <input
              type="range"
              min="1"
              max={Math.max(2, dfg.maxEdgeCount)}
              value={minEdgeThreshold}
              onChange={(e) => setMinEdgeThreshold(Number(e.target.value))}
              className="w-20 accent-teal-600 cursor-pointer"
            />
            <span className="font-mono font-semibold text-slate-800 w-4">{minEdgeThreshold}</span>
          </div>
        )}

        {/* Zoom Controls */}
        <div className="flex items-center space-x-1 border-l border-slate-300 pl-3">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 shadow-xs"
            title={t.zoomIn}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 shadow-xs"
            title={t.zoomOut}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 shadow-xs"
            title={t.zoomReset}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="font-mono text-[11px] text-slate-500 pl-1">
            {Math.round(zoomLevel * 100)}%
          </span>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="relative bg-[#fcfdfd] overflow-hidden min-h-[420px] select-none flex items-center justify-center p-4">
        <svg
          id="process-graph-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="w-full h-auto transition-transform duration-100 ease-out"
          style={{
            transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
            transformOrigin: 'center center',
            maxHeight: '620px',
          }}
        >
          <defs>
            {/* Arrowhead marker - Default Navy */}
            <marker
              id="arrow-default"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#475569" />
            </marker>

            {/* Arrowhead marker - Bottleneck Coral */}
            <marker
              id="arrow-bottleneck"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#dc2626" />
            </marker>

            {/* Arrowhead marker - Active Highlight */}
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>

            {/* Subtle dropshadow filter for nodes */}
            <filter id="node-shadow" x="-5%" y="-5%" width="110%" height="115%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* Render DFG Edges */}
          <g className="edges-layer">
            {visibleEdges.map((edge) => {
              const edgeGeo = getEdgePath(edge);
              if (!edgeGeo) return null;

              const edgeKey = `${edge.source}:::${edge.target}`;
              const isBottleneck =
                dfg.maxMedianIntervalHours > 0 &&
                edge.medianIntervalHours >= dfg.maxMedianIntervalHours * 0.65;

              const isHighlighted = activeVariantTransitions
                ? activeVariantTransitions.has(edgeKey)
                : selectedEdge === edge;

              // Stroke width calculation
              const strokeWidth = Math.max(
                1.5,
                Math.min(6, (edge.transitionCount / (dfg.maxEdgeCount || 1)) * 5.5 + 1)
              );

              // Color calculation
              let strokeColor = '#64748b';
              let markerId = 'arrow-default';

              if (isHighlighted) {
                strokeColor = '#0d9488';
                markerId = 'arrow-active';
              } else if (isBottleneck) {
                strokeColor = '#dc2626';
                markerId = 'arrow-bottleneck';
              }

              // Label content
              let labelText = `${edge.transitionCount}x`;
              if (metricMode === 'median') {
                labelText = formatDurationHours(edge.medianIntervalHours);
              } else if (metricMode === 'mean') {
                labelText = `⌀ ${formatDurationHours(edge.meanIntervalHours)}`;
              }

              return (
                <g
                  key={edgeKey}
                  className="edge-group cursor-pointer group"
                  onClick={() => setSelectedEdge(selectedEdge === edge ? null : edge)}
                >
                  {/* Thick invisible path for easy hover/clicking */}
                  <path
                    d={edgeGeo.path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={16}
                    className="cursor-pointer"
                  />

                  {/* Visible edge line */}
                  <path
                    d={edgeGeo.path}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isHighlighted ? strokeWidth + 1.5 : strokeWidth}
                    strokeDasharray={isHighlighted ? 'none' : isBottleneck ? '4 2' : 'none'}
                    markerEnd={`url(#${markerId})`}
                    className="transition-all duration-150"
                  />

                  {/* Edge label pill at midpoint */}
                  <g transform={`translate(${edgeGeo.midX}, ${edgeGeo.midY})`}>
                    <rect
                      x={-28}
                      y={-10}
                      width={56}
                      height={20}
                      rx={10}
                      fill={isBottleneck ? '#fef2f2' : isHighlighted ? '#f0fdfa' : '#ffffff'}
                      stroke={isBottleneck ? '#fca5a5' : isHighlighted ? '#5eead4' : '#cbd5e1'}
                      strokeWidth={1}
                      filter="url(#node-shadow)"
                    />
                    <text
                      x={0}
                      y={3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="ui-monospace, monospace"
                      fontWeight="700"
                      fill={isBottleneck ? '#991b1b' : isHighlighted ? '#0f766e' : '#334155'}
                    >
                      {labelText}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>

          {/* Render DFG Nodes */}
          <g className="nodes-layer">
            {layout.nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              const originalNode = dfg.nodes.find((n) => n.id === node.id);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() =>
                    setSelectedNode(isSelected ? null : originalNode || null)
                  }
                  className="cursor-pointer group"
                >
                  {/* Node container card */}
                  <rect
                    width={node.width}
                    height={node.height}
                    rx={8}
                    fill={isSelected ? '#f0fdfa' : '#ffffff'}
                    stroke={
                      isSelected
                        ? '#0d9488'
                        : node.isStart
                        ? '#16a34a'
                        : node.isEnd
                        ? '#6366f1'
                        : '#cbd5e1'
                    }
                    strokeWidth={isSelected ? 2.5 : node.isStart || node.isEnd ? 2 : 1}
                    filter="url(#node-shadow)"
                    className="transition-all group-hover:stroke-teal-500"
                  />

                  {/* Start / End indicator badge top right */}
                  {node.isStart && (
                    <g transform={`translate(${node.width - 34}, 6)`}>
                      <rect width={28} height={13} rx={4} fill="#dcfce7" />
                      <text x={14} y={9.5} textAnchor="middle" fontSize="8" fontWeight="700" fill="#15803d">
                        {t.startNodeBadge}
                      </text>
                    </g>
                  )}
                  {node.isEnd && (
                    <g transform={`translate(${node.width - 34}, ${node.isStart ? 22 : 6})`}>
                      <rect width={28} height={13} rx={4} fill="#ede9fe" />
                      <text x={14} y={9.5} textAnchor="middle" fontSize="8" fontWeight="700" fill="#4338ca">
                        {t.endNodeBadge}
                      </text>
                    </g>
                  )}

                  {/* Activity Label */}
                  <text
                    x={12}
                    y={24}
                    fontSize="11.5"
                    fontWeight="700"
                    fill="#0f172a"
                    className="select-none"
                  >
                    {node.label.length > 17 ? `${node.label.slice(0, 15)}...` : node.label}
                  </text>

                  {/* Node subtext (Event volume) */}
                  <text
                    x={12}
                    y={43}
                    fontSize="10"
                    fontWeight="500"
                    fill="#64748b"
                    className="select-none"
                  >
                    {node.frequency} {t.eventsCount}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Selected Edge or Node Detail Floating Card */}
        {(selectedEdge || selectedNode) && (
          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-xl p-3 shadow-lg max-w-xs text-xs z-20 animate-fade-in">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 mb-2">
              <span className="font-bold text-slate-800">
                {selectedEdge ? 'Übergangs-Details' : 'Aktivitäts-Details'}
              </span>
              <button
                onClick={() => {
                  setSelectedEdge(null);
                  setSelectedNode(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                &times;
              </button>
            </div>

            {selectedEdge && (
              <div className="space-y-1 text-slate-700">
                <div className="font-semibold text-teal-800">
                  {selectedEdge.source} &rarr; {selectedEdge.target}
                </div>
                <div>Häufigkeit: <strong>{selectedEdge.transitionCount}x</strong> in {selectedEdge.caseCount} Fällen</div>
                <div>Median Intervall: <strong>{formatDurationHours(selectedEdge.medianIntervalHours)}</strong></div>
                <div>⌀ Intervall (Mean): <strong>{formatDurationHours(selectedEdge.meanIntervalHours)}</strong></div>
                <div className="text-[10px] text-slate-400 pt-1">
                  Verstrichene Zeit zwischen den zwei Ereignissen.
                </div>
              </div>
            )}

            {selectedNode && (
              <div className="space-y-1 text-slate-700">
                <div className="font-semibold text-slate-900">{selectedNode.label}</div>
                <div>Ereignisse gesamt: <strong>{selectedNode.frequency}</strong></div>
                <div>Fälle: <strong>{selectedNode.caseCount}</strong></div>
                {selectedNode.departments.length > 0 && (
                  <div>Abteilungen: <strong>{selectedNode.departments.join(', ')}</strong></div>
                )}
                {selectedNode.isStart && <div className="text-emerald-700 font-medium">&bull; Start-Aktivität ({selectedNode.startCount} Fälle)</div>}
                {selectedNode.isEnd && <div className="text-indigo-700 font-medium">&bull; End-Aktivität ({selectedNode.endCount} Fälle)</div>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
