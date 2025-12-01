import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/HomePage';
import Trackers from '../pages/Trackers';
import TrackerDetail from '../pages/TrackerDetail';
import GraphPage from '../pages/GraphPage';
import CapturedDOMList from "../pages/CapturedDOMList";
import CapturedDOMFlow from "../pages/CapturedDOMFlow";

const AppRoutes = ({ selectedPage, formMode }) => (
    <Routes>
        <Route path="/" element={<Home />} />
        <Route
            path="/flow"
            element={
                <GraphPage
                    selectedPage={selectedPage}
                    formMode={formMode}
                />
            }
        />
        <Route path="/trackers" element={<Trackers />} />
        <Route path="/trackers/:id" element={<TrackerDetail />} />
        <Route path="/captured_dom" element={<CapturedDOMList />} />
        <Route path="/flows/:id" element={<CapturedDOMFlow />} />
    </Routes>
);

export default AppRoutes;
