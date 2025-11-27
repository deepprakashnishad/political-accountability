import React from 'react';

const UserAppWrapper = () => (
  <div className="min-h-screen">
    <iframe 
      src={import.meta.env.PROD ? '/user-ui/' : 'http://localhost:5001'}
      className="w-full h-screen border-0"
      title="User UI"
    />
  </div>
);

export default UserAppWrapper;