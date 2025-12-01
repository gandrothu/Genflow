import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Tooltip,
    TextField,
    Button,
    Modal,
    Box as MuiBox,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
} from "@mui/material";
import { Delete, Edit, ArrowForwardIos } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getAllCapturedDoms, deleteCapturedDom, updatePageName, getCapturedDOMPageNames } from "../api/capturedDomApi";

const CapturedDOMList = () => {
    const [captures, setCaptures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingCaptureId, setEditingCaptureId] = useState(null);
    const [pageName, setPageName] = useState(""); // State for the page name input field
    const [openModal, setOpenModal] = useState(false); // State to control modal open/close
    const [pageNames, setPageNames] = useState([]); // List of existing page names
    const [errorMessage, setErrorMessage] = useState(""); // Error message for validation
    const navigate = useNavigate();

    const loadCaptures = async () => {
        setLoading(true);
        try {
            const res = await getAllCapturedDoms();
            setCaptures(res.data);
        } catch (err) {
            console.error("Error fetching captures:", err);
        }
        setLoading(false);
    };

    const loadPageNames = async () => {
        try {
            const res = await getCapturedDOMPageNames();
            setPageNames(res.data);
        } catch (err) {
            console.error("Error fetching page names:", err);
        }
    };

    useEffect(() => {
        loadCaptures();
        loadPageNames();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this capture?")) return;
        try {
            await deleteCapturedDom(id);
            setCaptures((prev) => prev.filter((c) => c.id !== id));
        } catch (err) {
            console.error("Error deleting capture:", err);
        }
    };

    const handleContinue = (id) => {
        localStorage.setItem('selectedPage', pageName);
        navigate(`/flow`);
    };

    const handleEditPageName = (capture) => {
        setEditingCaptureId(capture.id);
        setPageName(capture.page_name || ""); // Pre-populate with existing page name
        setErrorMessage(""); // Clear any existing error message
        setOpenModal(true); // Open the modal
    };

    const handleUpdatePageName = async () => {
        // Validate if the page name is unique
        if (pageNames.includes(pageName)) {
            setErrorMessage("Page name must be unique!");
            return;
        }

        // If not editing, return undefined which will be treated as null in backend
        const newPageName = pageName || undefined;

        try {
            await updatePageName(editingCaptureId, newPageName);
            // Update the page name locally
            setCaptures((prevCaptures) =>
                prevCaptures.map((capture) =>
                    capture.id === editingCaptureId ? { ...capture, page_name: newPageName } : capture
                )
            );
            setOpenModal(false); // Close the modal
            setPageName(""); // Reset input field
            setEditingCaptureId(null); // Clear the editing ID
        } catch (err) {
            console.error("Error updating page name:", err);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" mt={10}>
                <CircularProgress color="primary" />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                bgcolor: 'background.default',
                color: 'text.primary',
                p: 2,
                height: 'calc(100vh - 70px)',
                fontFamily: 'Fira Code',
            }}
        >
            <Typography
                variant="h5"
                align="center"
                gutterBottom
                sx={{
                    mb: 3,
                    color: 'text.primary',
                    fontWeight: 'bold',
                }}
            >
                Captured DOMs
            </Typography>

            {captures.length === 0 ? (
                <Typography align="center" color="text.secondary">
                    No captures found.
                </Typography>
            ) : (
                <TableContainer
                    component={Paper}
                    sx={{
                        backgroundColor: 'background.paper',
                    }}
                >
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                {["ID", "URL", "Page", "Created", "Actions"].map((header) => (
                                    <TableCell
                                        key={header}
                                        sx={{
                                            color: 'text.primary',
                                            fontWeight: 'bold',
                                            borderBottom: '1px solid #00ff00',
                                            py: 1,
                                            fontSize: '0.85rem',
                                        }}
                                    >
                                        {header}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {captures.map((c) => (
                                <TableRow
                                    key={c.id}
                                    hover
                                    sx={{
                                        '&:hover': {
                                            backgroundColor: 'rgba(0, 255, 0, 0.1)',
                                        },
                                    }}
                                >
                                    <TableCell sx={{ color: 'text.primary', py: 0.5 }}>{c.id}</TableCell>
                                    <TableCell sx={{ color: 'text.primary', wordBreak: 'break-word', py: 0.5 }}>
                                        {c.url}
                                    </TableCell>
                                    <TableCell sx={{ color: 'text.primary', py: 0.5 }}>
                                        {c.page_name || "-"}
                                    </TableCell>
                                    <TableCell sx={{ color: 'text.primary', py: 0.5 }}>
                                        {new Date(c.created_at).toLocaleString()}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        <Tooltip title="Delete this capture">
                                            <IconButton
                                                onClick={() => handleDelete(c.id)}
                                                size="small"
                                                sx={{
                                                    color: '#ff1744',
                                                    '&:hover': { color: '#ff4569' },
                                                }}
                                            >
                                                <Delete fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Continue to this capture">
                                            <IconButton
                                                onClick={() => handleContinue(c.id)}
                                                size="small"
                                                sx={{
                                                    color: '#00e5ff',
                                                    '&:hover': { color: '#66f2ff' },
                                                }}
                                            >
                                                <ArrowForwardIos fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Edit page name">
                                            <IconButton
                                                onClick={() => handleEditPageName(c)}
                                                size="small"
                                                sx={{
                                                    color: '#ffea00',
                                                    '&:hover': { color: '#ffee40' },
                                                }}
                                            >
                                                <Edit fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Modal for editing page name */}
            <Modal open={openModal} onClose={() => setOpenModal(false)}>
                <MuiBox
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 24,
                        p: 3,
                        width: 300,
                    }}
                >
                    <Typography variant="h6" gutterBottom>Edit Page Name</Typography>
                    <TextField
                        value={pageName}
                        onChange={(e) => setPageName(e.target.value)}
                        label="Page Name"
                        variant="outlined"
                        fullWidth
                        size="small"
                        error={!!errorMessage}
                        helperText={errorMessage}
                    />
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleUpdatePageName}
                            size="small"
                        >
                            Update
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => setOpenModal(false)}
                            size="small"
                        >
                            Cancel
                        </Button>
                    </Box>
                </MuiBox>
            </Modal>
        </Box>
    );
};

export default CapturedDOMList;
