import React, { useEffect, useState, useMemo } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    MenuItem,
    Autocomplete,
    Divider,
    Paper,
    Tabs,
    Tab,
} from '@mui/material';
import {
    createNode,
    updateNode,
    createEdge,
    updateEdge,
    getAllPageNames,
    getAllNodes,
    getNodeById,
} from '../api/flowApi';
import hackerTheme from '../utils/theme';

// Utility function to safely extract the UUID from a ReactFlow ID
const extractUuid = (reactFlowId) => reactFlowId ? reactFlowId.substring(5) : null;

// NEW: Component to display attributes clearly
const AttributeList = ({ attributes, cyanColor }) => {
    if (!attributes || Object.keys(attributes).length === 0) {
        return <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>No attributes found.</Typography>;
    }

    // Filter out common, excessively long utility class strings for better readability
    const relevantAttributes = Object.keys(attributes).filter(key =>
        key !== 'style' // Filter out style attributes as they are usually inline JSON
    );

    // Prioritize rendering standard, useful attributes first
    const priorityKeys = ['id', 'name', 'type', 'value', 'aria-label', 'role', 'placeholder', 'class'];

    const renderAttribute = (key, value) => (
        <Typography key={key} variant="body2" sx={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            <span style={{ color: cyanColor, fontWeight: 'bold' }}>{key}:</span> {value || "—"}
        </Typography>
    );

    const rendered = [];
    const usedKeys = new Set();

    // 1. Render Priority Keys
    priorityKeys.forEach(key => {
        // Only render if the attribute exists AND we haven't rendered it yet
        if (attributes[key] && !usedKeys.has(key)) {
            rendered.push(renderAttribute(key, attributes[key]));
            usedKeys.add(key);
        }
    });

    // 2. Render remaining keys (excluding those already used)
    Object.keys(attributes).sort().forEach(key => {
        if (!usedKeys.has(key) && attributes[key]) {
            rendered.push(renderAttribute(key, attributes[key]));
            usedKeys.add(key);
        }
    });

    return <Box sx={{ mt: 1, p: 1, border: '1px dashed #333', borderRadius: 1, bgcolor: 'rgba(0,0,0,0.1)' }}>{rendered}</Box>;
};

export default function RightPanel({
    selectedNode,
    selectedEdge,
    formMode,
    selectedPage,
    onSubmit,
    allTestCases = [], // NEW PROP: All test cases for the current page
}) {
    const [nodeForm, setNodeForm] = useState({
        name: '',
        page_name: '',
        type: '',
        description: ''
    });
    const [edgeForm, setEdgeForm] = useState({
        from_node: '',
        to_node: '',
        action: '',
        hypothesis: ''
    });
    const [allPages, setAllPages] = useState([]);
    const [allNodes, setAllNodes] = useState([]);
    const [fromNode, setFromNode] = useState(null);
    const [toNode, setToNode] = useState(null);
    const [selectedTestCase, setSelectedTestCase] = useState(null);
    const [codeTab, setCodeTab] = useState(0); // 0 = POM, 1 = Spec

    // Load all page names
    useEffect(() => {
        getAllPageNames()
            .then((res) => setAllPages(res.data || []))
            .catch(console.error);
    }, []);

    // Load all nodes when editing relation
    useEffect(() => {
        if (formMode === 'relation') {
            getAllNodes()
                .then((res) => setAllNodes(res.data || []))
                .catch(console.error);
        }
    }, [formMode]);

    // Load from/to node when edge is selected
    useEffect(() => {
        if (selectedEdge) {
            const fromId = extractUuid(selectedEdge.source);
            const toId = extractUuid(selectedEdge.target);
            Promise.all([getNodeById(fromId), getNodeById(toId)])
                .then(([fromRes, toRes]) => {
                    setFromNode(fromRes.data);
                    setToNode(toRes.data);
                })
                .catch(console.error);
        } else {
            setFromNode(null);
            setToNode(null);
        }
    }, [selectedEdge]);

    // Reset forms when form mode changes
    useEffect(() => {
        if (formMode === 'node') {
            setNodeForm({ name: '', page_name: selectedPage || '', type: '', description: '' });
        } else if (formMode === 'relation') {
            setEdgeForm({ from_node: '', to_node: '', action: '', hypothesis: '' });
        }
    }, [formMode, selectedPage]);

    // Pre-fill node form on selection
    useEffect(() => {
        if (selectedNode) {
            setNodeForm({
                name: selectedNode.data.label,
                page_name: selectedNode.data.page_name || selectedPage || '',
                type: selectedNode.data.type || '',
                description: selectedNode.data.description || ''
            });
            setSelectedTestCase(null); // Clear selected test case on new selection
        }
    }, [selectedNode, selectedPage]);

    // Pre-fill edge form
    useEffect(() => {
        if (selectedEdge) {
            setEdgeForm({
                from_node: extractUuid(selectedEdge.source),
                to_node: extractUuid(selectedEdge.target),
                action: selectedEdge.data?.action || '',
                hypothesis: selectedEdge.data?.hypothesis || ''
            });
            setSelectedTestCase(null); // Clear selected test case on new selection
        }
    }, [selectedEdge]);

    // --- NEW: Client-Side Test Case Filtering ---
    const filteredTestCases = useMemo(() => {
        if (!allTestCases || formMode || (!selectedNode && !selectedEdge)) {
            return [];
        }

        return allTestCases.filter((tc) => {
            // path_nodes is a comma-separated string of Node UUIDs
            const pathNodeIds = tc.path_nodes.split(',');

            if (selectedNode) {
                const selectedNodeId = extractUuid(selectedNode.id);
                // Check if the selected node's UUID is in the test case path
                return pathNodeIds.includes(selectedNodeId);
            }

            if (selectedEdge) {
                const fromId = extractUuid(selectedEdge.source);
                const toId = extractUuid(selectedEdge.target);

                // Check if BOTH the source and target node UUIDs are in the test case path
                // This targets scenarios that involve transitioning between these nodes.
                return pathNodeIds.includes(fromId) && pathNodeIds.includes(toId);
            }
            return false;
        });
    }, [allTestCases, selectedNode, selectedEdge, formMode]);


    const handleSubmit = async () => {
        try {
            if (formMode === 'node') {
                selectedNode
                    ? await updateNode(extractUuid(selectedNode.id), nodeForm)
                    : await createNode(nodeForm);
            } else if (formMode === 'relation') {
                selectedEdge
                    ? await updateEdge(selectedEdge.id, edgeForm)
                    : await createEdge(edgeForm);
            }
            onSubmit(formMode === 'node' ? nodeForm : edgeForm);
        } catch (err) {
            console.error('Error submitting:', err);
        }
    };

    const formatNodeOption = (node) => ({
        label: `${node.page_name}.${node.name}`,
        value: node.id
    });

    const fromNodeOptions = allNodes.map(formatNodeOption);
    const toNodeOptions = allNodes
        .filter((n) => n.id !== edgeForm.from_node)
        .map(formatNodeOption);

    const handleTestCaseClick = (tc) => {
        setSelectedTestCase(prevTc => (prevTc && prevTc.id === tc.id ? null : tc));
    };

    // Determine which code to display based on the selected tab
    const automationResult = selectedTestCase?.automation_results?.[0];
    console.log(automationResult);
    const codeToDisplay = codeTab === 0
        ? (automationResult?.page_object_code || '// Page Object Code not yet generated.')
        : (automationResult?.test_spec_code || '// Test Spec Code not yet generated.');


    return (
        <Box
            sx={{
                maxHeight: 'calc(100vh - 70px)',
                overflowY: 'auto',
                p: 2,
                fontFamily: 'Fira Code, monospace',
            }}
        >
            {/* --- Node/Edge Forms --- */}
            {(formMode === 'node' || formMode === 'relation') && (
                <>
                    <Typography variant="h6">{formMode === 'node' ? 'Add / Edit Node' : 'Add / Edit Relation'}</Typography>
                    <Divider sx={{ my: 2 }} />
                    {/* (Form fields omitted for brevity, logic remains the same) */}
                    {/* Node Form Fields */}
                    {formMode === 'node' && (
                        <>
                            <TextField
                                label="Name"
                                value={nodeForm.name}
                                onChange={(e) => setNodeForm({ ...nodeForm, name: e.target.value })}
                                fullWidth sx={{ mt: 2 }}
                            />
                            <Autocomplete
                                freeSolo
                                options={allPages}
                                value={nodeForm.page_name}
                                onInputChange={(_, val) => setNodeForm({ ...nodeForm, page_name: val })}
                                renderInput={(params) => (
                                    <TextField {...params} label="Page" fullWidth sx={{ mt: 2 }} />
                                )}
                            />
                            <TextField
                                label="Type"
                                select
                                value={nodeForm.type}
                                onChange={(e) => setNodeForm({ ...nodeForm, type: e.target.value })}
                                fullWidth sx={{ mt: 2 }}
                            >
                                <MenuItem value="button">Button</MenuItem>
                                <MenuItem value="dropdown">Dropdown</MenuItem>
                                <MenuItem value="modal">Modal</MenuItem>
                            </TextField>
                            <TextField
                                label="Description"
                                multiline
                                rows={3}
                                value={nodeForm.description}
                                onChange={(e) => setNodeForm({ ...nodeForm, description: e.target.value })}
                                fullWidth sx={{ mt: 2 }}
                            />
                        </>
                    )}
                    {/* Edge Form Fields */}
                    {formMode === 'relation' && (
                        <>
                            <Autocomplete
                                options={fromNodeOptions}
                                value={fromNodeOptions.find((opt) => opt.value === edgeForm.from_node) || null}
                                onChange={(_, val) => setEdgeForm({ ...edgeForm, from_node: val?.value || '' })}
                                renderInput={(params) => (
                                    <TextField {...params} label="From Node" fullWidth sx={{ mt: 2 }} />
                                )}
                            />
                            <Autocomplete
                                options={toNodeOptions}
                                value={toNodeOptions.find((opt) => opt.value === edgeForm.to_node) || null}
                                onChange={(_, val) => setEdgeForm({ ...edgeForm, to_node: val?.value || '' })}
                                renderInput={(params) => (
                                    <TextField {...params} label="To Node" fullWidth sx={{ mt: 2 }} />
                                )}
                            />
                            <TextField
                                label="Action"
                                value={edgeForm.action}
                                onChange={(e) => setEdgeForm({ ...edgeForm, action: e.target.value })}
                                fullWidth sx={{ mt: 2 }}
                            />
                            <TextField
                                label="Hypothesis"
                                multiline
                                rows={3}
                                value={edgeForm.hypothesis}
                                onChange={(e) => setEdgeForm({ ...edgeForm, hypothesis: e.target.value })}
                                fullWidth sx={{ mt: 2 }}
                            />
                        </>
                    )}
                    <Button variant="contained" onClick={handleSubmit} sx={{ mt: 3 }}>
                        Submit {formMode === 'node' ? 'Node' : 'Relation'}
                    </Button>
                </>
            )}

            {/* --- Node/Edge Details + Test Cases (Default View) --- */}
            {(!formMode && (selectedNode || selectedEdge)) && (
                <>
                    {/* Node/Edge Header */}
                    <Typography variant="h6">{selectedNode ? 'Node Details' : 'Edge Details'}</Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography><span style={{ color: hackerTheme.palette.cyber.cyan }}>Label:</span> {selectedNode?.data.label || `${fromNode?.name} -> ${toNode?.name}`}</Typography>
                    {selectedEdge && <Typography><span style={{ color: hackerTheme.palette.cyber.cyan }}>Action:</span> {selectedEdge.data?.action || '—'}</Typography>}
                    <Divider sx={{ my: 2 }} />

                    {/* --- Node Attributes/Text --- */}
                    {selectedNode && (
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle1" sx={{ color: hackerTheme.palette.cyber.cyan }}>Element Attributes & Text</Typography>
                            {selectedNode.data.original?.text_content && (
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    <span style={{ color: hackerTheme.palette.cyber.cyan, fontWeight: 'bold' }}>Text Content:</span> {selectedNode.data.original.text_content}
                                </Typography>
                            )}

                            {/* Renders the formatted attribute list */}
                            <AttributeList
                                attributes={selectedNode.data.original?.attributes}
                                cyanColor={hackerTheme.palette.cyber.cyan}
                            />
                        </Box>
                    )}

                    {/* Test Case List */}
                    <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, color: hackerTheme.palette.cyber.green }}>
                        Generated Test Case(s) ({filteredTestCases.length})
                    </Typography>

                    {filteredTestCases.length > 0 ? (
                        filteredTestCases.map((tc) => (
                            <Paper
                                key={tc.id}
                                sx={{
                                    mt: 1.5, p: 1.5,
                                    cursor: 'pointer',
                                    backgroundColor: selectedTestCase?.id === tc.id ? 'rgba(0, 255, 0, 0.2)' : 'background.default',
                                    border: selectedTestCase?.id === tc.id ? '1px solid #00ff00' : '1px solid #333'
                                }}
                                onClick={() => handleTestCaseClick(tc)}
                            >
                                <Typography sx={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                                    {tc.scenario}
                                </Typography>
                                <Typography sx={{ fontSize: '0.7rem', color: hackerTheme.palette.cyber.cyan }}>
                                    Path: {tc.path}
                                </Typography>
                            </Paper>
                        ))
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            No automated test cases found for this element/path.
                        </Typography>
                    )}

                    {/* --- Test Case Details and Code Panel --- */}
                    {selectedTestCase && (
                        <Box sx={{ mt: 4 }}>
                            <Typography variant="h6" sx={{ color: hackerTheme.palette.cyber.green }}>
                                Test Details: {selectedTestCase.scenario}
                            </Typography>
                            <Divider sx={{ my: 1 }} />

                            <Box sx={{ bgcolor: 'background.default', p: 1, borderRadius: 1, border: '1px solid #00ff00' }}>
                                <Typography variant="subtitle2" sx={{ color: hackerTheme.palette.cyber.cyan }}>Gherkin Steps:</Typography>
                                <Typography component="pre" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', mt: 1 }}>{selectedTestCase.steps}</Typography>
                                <Typography variant="subtitle2" sx={{ color: hackerTheme.palette.cyber.cyan, mt: 2 }}>Validations:</Typography>
                                <Typography component="pre" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', mt: 1 }}>{selectedTestCase.validations || 'N/A'}</Typography>
                            </Box>

                            {/* Code Tabs */}
                            <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 3 }}>
                                <Tabs value={codeTab} onChange={(_, newValue) => setCodeTab(newValue)} aria-label="automation code tabs">
                                    <Tab label="Page Object Model (POM)" sx={{ fontSize: '0.75rem', minWidth: 100 }} />
                                    <Tab label="Test Spec (.spec.ts)" sx={{ fontSize: '0.75rem', minWidth: 100 }} />
                                </Tabs>
                            </Box>

                            <Paper sx={{ mt: 1, p: 1, bgcolor: '#111', overflowX: 'auto' }}>
                                <Typography component="pre" sx={{ fontSize: '0.75rem', color: '#fff' }}>
                                    {codeToDisplay}
                                </Typography>
                            </Paper>
                        </Box>
                    )}
                </>
            )}

            {/* --- Default View --- */}
            {!formMode && !selectedNode && !selectedEdge && (
                <Typography variant="body2" color="textSecondary">
                    Select a page, node, or edge to view/edit details or test cases.
                </Typography>
            )}
        </Box>
    );
}
