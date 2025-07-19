import type { Call, BlockedNumber } from './types';

export const callHistory: Call[] = [
  {
    id: '1',
    caller: 'Marketing Solutions',
    number: '(415) 555-0101',
    time: '2m ago',
    type: 'Incoming',
    status: 'Spam',
    avatar: 'https://placehold.co/40x40.png',
  },
  {
    id: '2',
    caller: 'Acme Corp',
    number: '(415) 555-0102',
    time: '1h ago',
    type: 'Incoming',
    status: 'Identified',
    avatar: 'https://placehold.co/40x40.png',
  },
  {
    id: '3',
    caller: 'Unknown',
    number: '(415) 555-0103',
    time: '3h ago',
    type: 'Missed',
    status: 'Unknown',
    avatar: 'https://placehold.co/40x40.png',
  },
  {
    id: '4',
    caller: 'Jane Doe',
    number: '(415) 555-0104',
    time: 'Yesterday',
    type: 'Outgoing',
    status: 'Identified',
    avatar: 'https://placehold.co/40x40.png',
  },
    {
    id: '5',
    caller: 'Blocked Number',
    number: '(415) 555-0105',
    time: 'Yesterday',
    type: 'Incoming',
    status: 'Blocked',
    avatar: 'https://placehold.co/40x40.png',
  },
  {
    id: '6',
    caller: 'Possible Scam',
    number: '(415) 555-0106',
    time: '2 days ago',
    type: 'Incoming',
    status: 'Spam',
    avatar: 'https://placehold.co/40x40.png',
  },
];

export const blockList: BlockedNumber[] = [
    {
        id: '1',
        number: '(415) 555-0199',
        name: 'Telemarketer',
        dateAdded: '2024-05-20',
    },
    {
        id: '2',
        number: '(415) 555-0198',
        name: 'Robocaller',
        dateAdded: '2024-05-18',
    },
    {
        id: '3',
        number: '(415) 555-0197',
        dateAdded: '2024-05-15',
    }
];
