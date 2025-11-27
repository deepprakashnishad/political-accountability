import React from 'react';

const AdminAppWrapper = () => (
  <div className="min-h-screen">
    <iframe 
      src={import.meta.env.PROD ? '/admin-ui/' : 'http://localhost:5002'}
      className="w-full h-screen border-0"
      title="Admin UI"
    />
  </div>
);

export default AdminAppWrapper;