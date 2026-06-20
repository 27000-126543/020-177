import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Header from "@/components/Layout/Header";
import TabNav from "@/components/Layout/TabNav";
import StoreProgress from "@/pages/StoreProgress";
import DoctorQuality from "@/pages/DoctorQuality";
import ExceptionList from "@/pages/ExceptionList";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <TabNav />
        <main className="pb-8">
          <Routes>
            <Route path="/" element={<Navigate to="/store-progress" replace />} />
            <Route path="/store-progress" element={<StoreProgress />} />
            <Route path="/doctor-quality" element={<DoctorQuality />} />
            <Route path="/exception-list" element={<ExceptionList />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
