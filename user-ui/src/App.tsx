import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserLayout } from './layouts/UserLayout';
import { Home } from './pages/Home';
import { Categories } from './pages/Categories';
import { MyAgendas } from './pages/MyAgendas';
import { SubmitAgenda } from './pages/SubmitAgenda';
import { Parties } from './pages/Parties';
import PartyDetail from './pages/PartyDetail';
import { Manifestos } from './pages/Manifestos';
import ManifestoDetail from './pages/ManifestoDetail';
import { CompareNeeds } from './pages/CompareNeeds';
import { Profile } from './pages/Profile';
import { ChildAuthClient, SharedAuthState } from '../../shared/src/utils/authSharing';

const UserApp: React.FC = () => {
  const [authState, setAuthState] = useState<SharedAuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Request initial auth state from parent
    ChildAuthClient.requestAuthState().then((state) => {
      setAuthState(state);
      setLoading(false);
    });

    // Listen for auth state changes from parent
    const unsubscribe = ChildAuthClient.onAuthStateChanged((newState) => {
      setAuthState(newState);
    });

    return unsubscribe;
  }, []);

  // Show loading while fetching initial auth state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Store auth state in sessionStorage for access by child components
  if (authState) {
    sessionStorage.setItem('childAuthState', JSON.stringify(authState));
  }

  return (
    <Router>
      <UserLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/my-agendas" element={<MyAgendas />} />
          <Route path="/submit-agenda" element={<SubmitAgenda />} />
          <Route path="/parties" element={<Parties />} />
          <Route path="/parties/:id" element={<PartyDetail />} />
          <Route path="/manifestos" element={<Manifestos />} />
          <Route path="/manifestos/:id" element={<ManifestoDetail />} />
          <Route path="/compare" element={<CompareNeeds />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </UserLayout>
    </Router>
  );
};

export default UserApp;