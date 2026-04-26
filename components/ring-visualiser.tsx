/* eslint-disable @typescript-eslint/no-explicit-any */
// components/RingVisualizer.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useRingStore } from '@/store/use-ring-store';
import * as d3 from 'd3';

export default function RingVisualizer() {
  const svgRef = useRef<SVGSVGElement>(null);
  const { 
    physicalNodes, 
    virtualNodes, 
    keys, 
    lastDataMovedPercent 
  } = useRingStore();

  const width = 720;
  const height = 720;
  const radius = 290;
  const centerX = width / 2;
  const centerY = height / 2;

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Main outer ring
    svg.append('circle')
      .attr('cx', centerX)
      .attr('cy', centerY)
      .attr('r', radius)
      .attr('fill', 'none')
      .attr('stroke', '#374151')
      .attr('stroke-width', 48);

    // Inner ring
    svg.append('circle')
      .attr('cx', centerX)
      .attr('cy', centerY)
      .attr('r', radius - 22)
      .attr('fill', 'none')
      .attr('stroke', '#111827')
      .attr('stroke-width', 12);

    // Ownership arcs for each physical node
    if (physicalNodes.length > 0) {
      const nodeColors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

      physicalNodes.forEach((node, index) => {
        const nodeVirtuals = virtualNodes.filter(v => v.physicalId === node.id);
        if (nodeVirtuals.length === 0) return;

        const angles = nodeVirtuals.map(v => v.normalized * 360);
        let startAngle = Math.min(...angles);
        let endAngle = Math.max(...angles);

        // Handle wrap-around
        if (endAngle - startAngle > 180) {
          startAngle = Math.max(...angles);
          endAngle = Math.min(...angles) + 360;
        }

        const arcGenerator = d3.arc()
          .innerRadius(radius - 38)
          .outerRadius(radius + 8)
          .startAngle((startAngle * Math.PI) / 180)
          .endAngle((endAngle * Math.PI) / 180);

        svg.append('path')
          .attr('d', arcGenerator as any)
          .attr('fill', nodeColors[index % nodeColors.length])
          .attr('opacity', 0.65)
          .attr('transform', `translate(${centerX}, ${centerY})`);
      });
    }

    // Virtual nodes (tiny gray dots)
    virtualNodes.forEach((vnode) => {
      const angleRad = vnode.normalized * 2 * Math.PI;
      const x = centerX + radius * Math.cos(angleRad);
      const y = centerY + radius * Math.sin(angleRad);

      svg.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 2.5)
        .attr('fill', '#6b7280');
    });

    // Physical nodes (big colored dots + labels)
    physicalNodes.forEach((node, i) => {
      const angleRad = (node.hash / 4294967296) * 2 * Math.PI;
      const x = centerX + (radius + 65) * Math.cos(angleRad);
      const y = centerY + (radius + 65) * Math.sin(angleRad);

      const color = `hsl(${(i * 85) % 360}, 85%, 62%)`;

      svg.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 22)
        .attr('fill', color)
        .attr('stroke', '#111827')
        .attr('stroke-width', 4);

      svg.append('text')
        .attr('x', x)
        .attr('y', y + 6)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-size', '11px')
        .attr('font-weight', '700')
        .text(node.name.length > 9 ? node.name.slice(0, 8) + '..' : node.name);
    });

    // Keys (bright yellow dots)
    keys.forEach((key) => {
      const angleRad = key.normalized * 2 * Math.PI;
      const x = centerX + (radius - 48) * Math.cos(angleRad);
      const y = centerY + (radius - 48) * Math.sin(angleRad);

      svg.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 4.5)
        .attr('fill', '#fde047')
        .attr('opacity', 0.95);
    });

    // Center label
    svg.append('text')
      .attr('x', centerX)
      .attr('y', centerY + 8)
      .attr('text-anchor', 'middle')
      .attr('fill', '#9ca3af')
      .attr('font-size', '13px')
      .text('HASH RING');

  }, [physicalNodes, virtualNodes, keys, lastDataMovedPercent]);

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="drop-shadow-2xl"
      />
    </div>
  );
}