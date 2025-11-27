import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserLayout } from './layouts/UserLayout';
import { Home } from './pages/Home';
import { Categories } from './pages/Categories';
import { MyAgendas } from './pages/MyAgendas';
import { SubmitAgenda } from './pages/SubmitAgenda';
import { Parties } from './pages/Parties';
import { Manifestos } from './pages/Manifestos';
import { CompareNeeds } from './pages/CompareNeeds';
import { Profile } from './pages/Profile';

const UserApp: React.FC = () => {
  return (
    <Router>
      <UserLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/my-agendas" element={<MyAgendas />} />
          <Route path="/submit-agenda" element={<SubmitAgenda />} />
          <Route path="/parties" element={<Parties />} />
          <Route path="/manifestos" element={<Manifestos />} />
          <Route path="/compare" element={<CompareNeeds />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </UserLayout>
    </Router>
  );
};

export default UserApp;