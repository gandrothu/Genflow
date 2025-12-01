import React, {
  useState,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef
} from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Panel,
  useReactFlow
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Box, TextField, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { getLayoutedElements } from '../utils/layout';
import { getNodesByPage, getEdgesByPage } from '../api/flowApi';
import CustomNode from './CustomNode';
import CustomEdge from './CustomEdge';

const ApplicationFlow = forwardRef(({ selectedPage, onSelectNode, onSelectEdge }, ref) => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const { setCenter } = useReactFlow();

  useEffect(() => {
    if (!selectedPage) return;

    Promise.all([
      getNodesByPage(selectedPage),
      getEdgesByPage(selectedPage)
    ])
      .then(([nodeRes, edgeRes]) => {
        const rawNodes = nodeRes.data || [];
        const rawEdges = edgeRes.data || [];

        const currentPageNodeIds = new Set(rawNodes.map(n => n.id));
        const externalNodeMap = new Map();

        const internalNodes = rawNodes.map((curr) => ({
          id: `node-${curr.id}`,
          type: 'customNode',
          data: {
            label: curr.name,
            original: curr
          },
          position: { x: 0, y: 0 },
          sourcePosition: 'left',
          targetPosition: 'right'
        }));

        const edgeElements = rawEdges.map((rel) => {
          const isExternal = !currentPageNodeIds.has(rel.to_node);

          // If edge target is external, generate external node (but keep correct ID!)
          if (isExternal) {
            const externalId = `node-${rel.to_node}`; // ✅ Use consistent node ID
            if (!externalNodeMap.has(externalId)) {
              externalNodeMap.set(externalId, {
                id: externalId,
                type: 'customNode',
                data: {
                  label: `Page: ${rel.to_page}`,
                  original: null,
                  type: 'external' // ✅ Tag as external
                },
                position: { x: 0, y: 0 },
                sourcePosition: 'left',
                targetPosition: 'right'
              });
            }
          }

          return {
            id: `edge-${rel.id}`,
            source: `node-${rel.from_node}`,
            target: `node-${rel.to_node}`, // ✅ Always use node-{id}
            type: 'custom',
            label: `${rel.action || ''}${rel.hypothesis ? ' — ' + rel.hypothesis : ''}`,
            data: {
              ...rel,
              type: isExternal ? 'external' : 'internal'
            }
          };
        });

        const allNodes = [...internalNodes, ...externalNodeMap.values()];
        const layouted = getLayoutedElements(allNodes, edgeElements, 'LR');

        setNodes(layouted.nodes);
        setEdges(layouted.edges);
      })
      .catch(console.error);
  }, [selectedPage]);

  const onNodesChange = useCallback((changes) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, []);

  const onEdgesChange = useCallback((changes) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  const onConnect = useCallback((connection) => {
    setEdges((eds) => addEdge(connection, eds));
  }, []);

  const handleEdgeUpdate = useCallback((oldEdge, newConnection) => {
    setEdges((eds) =>
      eds.map((e) =>
        e.id === oldEdge.id ? { ...e, ...newConnection } : e
      )
    );
  }, []);

  useImperativeHandle(ref, () => ({
    searchNodeMatches(term) {
      const lower = term.toLowerCase();
      return nodes.filter((n) => n.data.label.toLowerCase().includes(lower));
    },
    centerAndHighlightNode(nodeId) {
      const node = nodes.find((n) => n.id === nodeId);
      if (node) {
        const { position } = node;
        setCenter(position.x, position.y, { zoom: 1.5, duration: 800 });

        setNodes((nds) =>
          nds.map((n) => ({
            ...n,
            data: { ...n.data, highlighted: n.id === nodeId }
          }))
        );
        setTimeout(() => {
          setNodes((nds) =>
            nds.map((n) => ({
              ...n,
              data: { ...n.data, highlighted: false }
            }))
          );
        }, 3000);
      }
    },
    addNodeToFlow(nodeData) {
      const newNode = {
        id: `node-${nodeData.id}`,
        type: 'customNode',
        data: {
          label: nodeData.name,
          original: nodeData
        },
        position: { x: 50, y: 50 },
        sourcePosition: 'left',
        targetPosition: 'right'
      };

      setNodes((prev) => [...prev, newNode]);
    },
    addEdgeToFlow(edgeData) {
      const newEdge = {
        id: `edge-${edgeData.id}`,
        source: `node-${edgeData.from_node}`,
        target: `node-${edgeData.to_node}`,
        type: 'custom',
        label: `${edgeData.action || ''}${edgeData.hypothesis ? ' — ' + edgeData.hypothesis : ''}`,
        data: edgeData
      };

      setEdges((prev) => [...prev, newEdge]);
    }
  }));

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim()) {
      const matches = nodes.filter((n) =>
        n.data.label.toLowerCase().includes(val.toLowerCase())
      );
      setSearchResults(matches);
    } else {
      setSearchResults([]);
    }
  };

  const handleResultClick = (node) => {
    ref.current.centerAndHighlightNode(node.id);
    setSearchResults([]);
    setSearchTerm('');
  };

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onEdgeUpdate={handleEdgeUpdate}
        onNodeClick={(e, node) => onSelectNode(node)}
        onEdgeClick={(e, edge) => onSelectEdge(edge)}
        nodeTypes={{ customNode: CustomNode }}
        edgeTypes={{ custom: CustomEdge }}
        fitView
      >
        <Controls showInteractive={false} />
        <Background variant="lines" gap={16} size={1} color="#222" />

        <Panel
          position="top-left"
          style={{ padding: 12, borderRadius: 8 }}
          sx={{
            bgcolor: 'background.paper',
            boxShadow: '0 0 10px #00ff00cc',
            minWidth: 280
          }}
        >
          <TextField
            label="Search Node"
            variant="filled"
            size="small"
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{
              input: { color: 'primary.main', fontWeight: 'bold' },
              label: { color: 'primary.main' },
              '& .MuiFilledInput-root': {
                backgroundColor: 'rgba(0,0,0,0.75)', borderRadius: 1
              },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' },
              width: '100%', mb: 1
            }}
          />
          {searchResults.length > 0 && (
            <List sx={{
              maxHeight: 220,
              overflowY: 'auto',
              bgcolor: 'background.default',
              borderRadius: 1,
              boxShadow: '0 0 8px #00ff00aa'
            }}>
              {searchResults.map((node) => (
                <ListItem key={node.id} disablePadding
                  sx={{ '&:hover': { bgcolor: 'primary.main', color: 'background.default' } }}>
                  <ListItemButton onClick={() => handleResultClick(node)} sx={{ px: 2 }}>
                    <ListItemText primary={node.data.label}
                      primaryTypographyProps={{ fontFamily: 'Fira Code, monospace' }} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          )}
        </Panel>
      </ReactFlow>
    </Box>
  );
});

export default ApplicationFlow;
