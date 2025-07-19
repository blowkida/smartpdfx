export type Call = {
  id: string;
  caller: string;
  number: string;
  time: string;
  type: 'Incoming' | 'Outgoing' | 'Missed';
  status: 'Identified' | 'Spam' | 'Blocked' | 'Unknown';
  avatar: string;
};

export type BlockedNumber = {
    id: string;
    number: string;
    name?: string;
    dateAdded: string;
}
