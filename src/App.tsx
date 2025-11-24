import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Auth from "./components/Auth.tsx";
import PartnerProfile from "./components/PartnerProfile.tsx";
import ListingForm from "./components/ListingFormNew.tsx";
import Dashboard from "./components/Dashboard.tsx";
import "./App.css";

const App: React.FC = () => {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Auth />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/partners/auth/success" element={<Auth />} />
          <Route path="/profile" element={<Auth />} />
          <Route path="/listing" element={<ListingForm />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
