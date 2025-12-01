import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Box, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { ReactFlow, Controls, Background, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { getLayoutedElements } from '../utils/layout';
import { extractNodesAndEdges } from '../utils/domParser';
import { getCapturedDomById } from '../api/capturedDomApi';
import CustomNode from '../components/CustomNode';
import CustomEdge from '../components/CustomEdge';
import RightPanel from '../components/RightPanel';

const CapturedFlow = forwardRef(({ id }, ref) => {
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [selectedNode, setSelectedNode] = useState(null);
    const [selectedEdge, setSelectedEdge] = useState(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);

    // Fetch DOM once
    useEffect(() => {
        async function loadDom() {
            try {
                const res = await getCapturedDomById(id);
                const domData = res.data.dom_json;
                const pageName = res.data.page_name || res.data.url || "CapturedPage";

                const { nodes: rawNodes, edges: rawEdges } = extractNodesAndEdges(domData, pageName);

                const rfNodes = rawNodes.map(n => ({
                    id: `node-${n.id}`,
                    type: 'customNode',
                    data: { label: n.name, original: n },
                    position: { x: 0, y: 0 },
                    sourcePosition: 'left',
                    targetPosition: 'right'
                }));

                const rfEdges = rawEdges.map(e => ({
                    id: `edge-${e.id}`,
                    source: `node-${e.from_node}`,
                    target: `node-${e.to_node}`,
                    type: 'custom',
                    data: e
                }));

                const layouted = getLayoutedElements(rfNodes, rfEdges, 'LR');
                setNodes(layouted.nodes);
                setEdges(layouted.edges);
            } catch (err) {
                console.error("Failed to load captured DOM:", err);
            }
        }
        loadDom();
    }, [id]);

    // Node / edge interaction
    const handleNodeClick = (node) => {
        setSelectedNode(node);
        setSelectedEdge(null);
        setIsPanelOpen(true);
    };
    const handleEdgeClick = (edge) => {
        setSelectedEdge(edge);
        setSelectedNode(null);
        setIsPanelOpen(true);
    };

    // React Flow change handlers
    const onNodesChange = useCallback((changes) => setNodes(nds => applyNodeChanges(changes, nds)), []);
    const onEdgesChange = useCallback((changes) => setEdges(eds => applyEdgeChanges(changes, eds)), []);

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
        addNodeToFlow(nodeData) {
            const newNode = {
                id: `node-${nodeData.id}`,
                type: 'customNode',
                data: { label: nodeData.name, original: nodeData },
                position: { x: 50, y: 50 },
                sourcePosition: 'left',
                targetPosition: 'right'
            };
            setNodes(prev => [...prev, newNode]);
        },
        addEdgeToFlow(edgeData) {
            const newEdge = {
                id: `edge-${edgeData.id}`,
                source: `node-${edgeData.from_node}`,
                target: `node-${edgeData.to_node}`,
                type: 'custom',
                data: edgeData
            };
            setEdges(prev => [...prev, newEdge]);
        }
    }));

    return (
        <Box sx={{ display: 'flex', height: 'calc(100vh - 70px)' }}>
            {/* Graph */}
            <Box sx={{ flexGrow: 1, width: isPanelOpen ? '75vw' : '100vw' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onNodeClick={(e, node) => handleNodeClick(node)}
                    onEdgeClick={(e, edge) => handleEdgeClick(edge)}
                    nodeTypes={{ customNode: CustomNode }}
                    edgeTypes={{ custom: CustomEdge }}
                    fitView
                >
                    <Controls showInteractive={false} />
                    <Background variant="lines" gap={16} size={1} color="#222" />
                </ReactFlow>
            </Box>

            {/* Right Panel */}
            {isPanelOpen && (
                <Box
                    sx={{
                        width: '25vw',
                        borderLeft: '1px solid #333',
                        bgcolor: 'background.paper',
                        position: 'relative'
                    }}
                >
                    <IconButton
                        size="small"
                        onClick={() => setIsPanelOpen(false)}
                        sx={{ position: 'absolute', top: 4, right: 4 }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>
                    <RightPanel
                        selectedNode={selectedNode}
                        selectedEdge={selectedEdge}
                        onSubmit={() => { }}
                        selectedPage={null}
                    />
                </Box>
            )}
        </Box>
    );
});

export default function CapturedDOMPage() {
    const { id } = useParams();
    const flowRef = useRef();

    return <CapturedFlow id={id} ref={flowRef} />;
}
