import React from "react";
import { Routes, Route } from "react-router-dom";

export const RootRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<div>Political Accountability Platform - Shell</div>} />
    </Routes>
  );
};
