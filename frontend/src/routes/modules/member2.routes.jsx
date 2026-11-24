import React from 'react';
import LoginPage from '../../pages/LoginPage';
import RegisterPage from '../../pages/RegisterPage';
import CreateProjectPage from '../../pages/CreateProjectPage';
import AssignTeamPage from '../../pages/AssignTeamPage';

export const member2Routes = [
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/onboarding/project',
    element: <CreateProjectPage />,
  },
  {
    path: '/create-project',
    element: <CreateProjectPage />,
  },
  {
    path: '/projects/new',
    element: <CreateProjectPage />,
  },
  {
    path: '/onboarding/team',
    element: <AssignTeamPage />,
  },
];