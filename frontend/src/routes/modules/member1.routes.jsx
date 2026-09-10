import React from 'react';
import BoardPage from '../../pages/BoardPage';
import ListPage from '../../pages/ListPage';

export const member1Routes = [
  {
    path: '/board',
    element: <BoardPage />,
  },
  {
    path: '/issues',
    element: <ListPage />,
  },
];