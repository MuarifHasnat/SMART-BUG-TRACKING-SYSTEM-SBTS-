import React from 'react';
import LandingPage from '../../pages/LandingPage';
import DashboardPage from '../../pages/DashboardPage';
import AnalyticsPage from '../../pages/AnalyticsPage';
import TeamPage from '../../pages/TeamPage';
import SprintPlanningPage from '../../pages/SprintPlanningPage';
import ProfilePage from '../../pages/ProfilePage';

export const member3Routes = [
  {
    path: '/landing',
    element: <LandingPage />,
  },
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
  {
    path: '/analytics',
    element: <AnalyticsPage />,
  },
  {
    path: '/team',
    element: <TeamPage />,
  },
  {
    path: '/sprint',
    element: <SprintPlanningPage />,
  },
  {
    path: '/sprint-planning',
    element: <SprintPlanningPage />,
  },
  {
    path: '/profile',
    element: <ProfilePage />,
  },
];
