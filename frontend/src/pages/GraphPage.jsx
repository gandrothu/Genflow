import React, { useState, useEffect, useRef } from 'react';
import { Box, IconButton, CircularProgress } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ApplicationFlow from '../components/ApplicationFlow';
import RightPanel from '../components/RightPanel';
import { ReactFlowProvider } from '@xyflow/react';
import { getTestCasesWithAutomationByPage } from '../api/flowApi';

export default function GraphPage({ selectedPage, formMode }) {
    const [panelMode, setPanelMode] = useState(null);
    const [selectedNode, setSelectedNode] = useState(null);
    const [selectedEdge, setSelectedEdge] = useState(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [allTestCases, setAllTestCases] = useState([]); // NEW: State for all test cases
    const [loadingTests, setLoadingTests] = useState(false); // NEW: Loading state for test cases
    const appFlowRef = useRef();

    // --- NEW: Load all test cases for the page upon selection ---
    useEffect(() => {
        if (!selectedPage) return;

        setLoadingTests(true);
        getTestCasesWithAutomationByPage(selectedPage)
            .then((res) => {
                setAllTestCases(res.data || []);
                console.log(`Loaded ${res.data.length} test cases for ${selectedPage}`);
            })
            .catch((err) => {
                console.error("Error fetching test cases:", err);
                setAllTestCases([]);
            })
            .finally(() => {
                setLoadingTests(false);
            });
    }, [selectedPage]);

    useEffect(() => {
        if (formMode) {
            setPanelMode(formMode);
            setSelectedNode(null);
            setSelectedEdge(null);
            setIsPanelOpen(true);
        }
    }, [formMode]);

    const handleNodeClick = (node) => {
        // Node IDs in ReactFlow are prefixed: 'node-{uuid}'
        setSelectedNode(node);
        setSelectedEdge(null);
        setPanelMode(null);
        setIsPanelOpen(true);
    };

    const handleEdgeClick = (edge) => {
        // Edge IDs in ReactFlow are prefixed: 'edge-{uuid}'
        setSelectedEdge(edge);
        setSelectedNode(null);
        setPanelMode(null);
        setIsPanelOpen(true);
    };

    const handleSubmit = (formData) => {
        if (panelMode === 'node') {
            appFlowRef.current?.addNodeToFlow(formData);
        } else if (panelMode === 'relation') {
            appFlowRef.current?.addEdgeToFlow(formData);
        }

        setPanelMode(null);
    };

    return (
        <Box sx={{ display: 'flex', height: 'calc(100vh - 70px)' }}>
            {/* Graph */}
            <Box sx={{ flexGrow: 1, width: isPanelOpen ? '75vw' : '100vw' }}>
                <ReactFlowProvider>

                    <ApplicationFlow
                        ref={appFlowRef}
                        selectedPage={selectedPage}
                        onSelectNode={handleNodeClick}
                        onSelectEdge={handleEdgeClick}
                    />
                </ReactFlowProvider>
            </Box>

            {/* Right Panel */}
            {isPanelOpen && (
                <Box
                    sx={{
                        width: '25vw',
                        borderLeft: '1px solid #333',
                        bgcolor: 'background.paper',
                        position: 'relative',
                    }}
                >
                    <IconButton
                        size="small"
                        onClick={() => setIsPanelOpen(false)}
                        sx={{ position: 'absolute', top: 4, right: 4 }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>

                    {loadingTests ? (
                        <Box p={4} display="flex" justifyContent="center">
                            <CircularProgress size={30} />
                        </Box>
                    ) : (
                        <RightPanel
                            selectedNode={selectedNode}
                            selectedEdge={selectedEdge}
                            formMode={panelMode}
                            onSubmit={handleSubmit}
                            selectedPage={selectedPage}
                            allTestCases={allTestCases} // PASS ALL TEST CASES
                        />
                    )}
                </Box>
            )}
        </Box>
    );
}
