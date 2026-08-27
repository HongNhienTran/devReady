import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AdminRoutes } from './routes/AdminRoutes';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AdminRoutes />
    </BrowserRouter>
  );
};
