'use client';

import * as React from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type {
  ArchitectureGraphData,
  ArchitectureNodeData,
  Locale,
} from '@/types/content';

type CarbonNodeRecord = {
  code: string;
  label: string;
  protocol: string;
  metric: string;
  isSelected: boolean;
  [key: string]: unknown;
};

type CarbonFlowNode = Node<CarbonNodeRecord, 'carbon'>;

function CarbonArchNode({ data }: NodeProps<CarbonFlowNode>) {
  return (
    <div
      className={cn(
        'relative min-w-[168px] rounded-[2px] border px-3.5 py-2.5 text-left transition-colors duration-150',
        data.isSelected
          ? 'border-[#ff4d00] bg-[#181a1f]'
          : 'border-[#f0ede6]/20 bg-[#121316] hover:border-[#f0ede6]/45'
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-0 left-0 w-[3px]',
          data.isSelected ? 'bg-[#ff4d00]' : 'bg-[#f0ede6]/18'
        )}
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!h-1.5 !w-1.5 !rounded-none !border !border-[#f0ede6]/40 !bg-[#0a0b0c]"
      />
      <div className="pl-1">
        <p
          className={cn(
            'font-mono text-[9px] tracking-[0.16em] uppercase',
            data.isSelected ? 'text-[#ff4d00]' : 'text-[#8a8984]'
          )}
        >
          {`${data.code} // ${data.protocol}`}
        </p>
        <p className="mt-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#f0ede6]">
          {data.label}
        </p>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-1.5 !w-1.5 !rounded-none !border !border-[#f0ede6]/40 !bg-[#0a0b0c]"
      />
    </div>
  );
}

const NODE_TYPES = { carbon: CarbonArchNode };

export interface ArchitectureDiagramCanvasProps {
  graph: ArchitectureGraphData;
  locale: Locale;
}

export default function ArchitectureDiagramCanvas({
  graph,
  locale,
}: ArchitectureDiagramCanvasProps) {
  const dict = getDictionary(locale).lab.architecture;
  const [selectedId, setSelectedId] = React.useState<string>(
    graph.nodes[0]?.id ?? ''
  );

  const selectedNode: ArchitectureNodeData | undefined =
    graph.nodes.find((node) => node.id === selectedId) ?? graph.nodes[0];

  const flowNodes = React.useMemo<CarbonFlowNode[]>(
    () =>
      graph.nodes.map((node) => ({
        id: node.id,
        type: 'carbon',
        position: node.position,
        draggable: false,
        data: {
          code: node.code,
          label: node.label,
          protocol: node.protocol,
          metric: node.metric,
          isSelected: node.id === (selectedNode?.id ?? ''),
        },
      })),
    [graph.nodes, selectedNode?.id]
  );

  const flowEdges = React.useMemo<Edge[]>(
    () =>
      graph.edges.map((edge) => {
        const active =
          edge.source === selectedNode?.id || edge.target === selectedNode?.id;
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          animated: Boolean(edge.animated || active),
          style: {
            stroke: active ? '#ff4d00' : 'rgba(240, 237, 230, 0.28)',
            strokeWidth: active ? 1.6 : 1.1,
          },
        };
      }),
    [graph.edges, selectedNode?.id]
  );

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c] [&_.react-flow\_\_attribution]:bg-[#0a0b0c]/85 [&_.react-flow\_\_attribution]:text-[#8a8984] [&_.react-flow\_\_attribution_a]:text-[#8a8984] [&_.react-flow\_\_attribution_a:hover]:text-[#f0ede6] [&_.react-flow\_\_controls]:border [&_.react-flow\_\_controls]:border-[#f0ede6]/16 [&_.react-flow\_\_controls]:bg-[#121316] [&_.react-flow\_\_controls]:shadow-none [&_.react-flow\_\_controls-button]:border-[#f0ede6]/12 [&_.react-flow\_\_controls-button]:bg-[#121316] [&_.react-flow\_\_controls-button]:fill-[#f0ede6] [&_.react-flow\_\_controls-button:hover]:bg-[#181a1f] [&_.react-flow\_\_controls-button:hover]:fill-[#ff4d00]">
        <div className="h-[310px] w-full sm:h-[340px]">
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={NODE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.22 }}
            minZoom={0.55}
            maxZoom={1.35}
            preventScrolling={false}
            nodesConnectable={false}
            nodesDraggable={false}
            onNodeMouseEnter={(_event, node) => setSelectedId(node.id)}
            onNodeClick={(_event, node) => setSelectedId(node.id)}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={24}
              size={1}
              color="rgba(240, 237, 230, 0.1)"
            />
            <Controls showInteractive={false} position="bottom-left" />
          </ReactFlow>
        </div>
      </div>

      {selectedNode ? (
        <HardwareModule tone="chassis" className="grid gap-5 p-5 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              {dict.protocol}
            </p>
            <p className="mt-1 font-mono text-sm font-medium text-[#ff4d00]">
              {selectedNode.protocol}
            </p>
          </div>
          <div className="sm:col-span-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              {`${selectedNode.code} // ${selectedNode.label} — ${dict.role}`}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#f0ede6]/90">
              {locale === 'tr' ? selectedNode.roleTr : selectedNode.roleEn}
            </p>
          </div>
          <div className="sm:col-span-3 sm:text-right">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              {dict.metric}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
              {selectedNode.metric}
            </p>
          </div>
        </HardwareModule>
      ) : null}
    </div>
  );
}
