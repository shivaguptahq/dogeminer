/**
 * Fixed 10-question Cryptocurrency & Blockchain quiz dataset.
 * Covers: Bitcoin, Ethereum, Dogecoin, Blockchain, Wallets, Mining,
 * Transactions, Public/Private Keys, Exchanges, and Security.
 */
export const CRYPTO_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    topic: 'Bitcoin',
    question: 'Who published the original Bitcoin whitepaper in 2008?',
    options: ['Vitalik Buterin', 'Satoshi Nakamoto', 'Billy Markus', 'Charlie Lee'],
    correctIndex: 1,
  },
  {
    id: 'q2',
    topic: 'Ethereum',
    question: 'What primary capability did Ethereum introduce to blockchain networks?',
    options: [
      'Centralized bank settlements',
      'Programmable smart contracts',
      'Unlimited physical coin minting',
      'Offline-only paper ledgers',
    ],
    correctIndex: 1,
  },
  {
    id: 'q3',
    topic: 'Dogecoin',
    question: 'Which Proof-of-Work hashing algorithm does Dogecoin use?',
    options: ['SHA-256', 'Ethash', 'Scrypt', 'Equihash'],
    correctIndex: 2,
  },
  {
    id: 'q4',
    topic: 'Blockchain',
    question: 'How are blocks linked together inside a blockchain?',
    options: [
      'By including the previous block’s cryptographic hash',
      'By storing files inside a single email thread',
      'By manual approval from a bank manager',
      'By alphabetical sorting of usernames',
    ],
    correctIndex: 0,
  },
  {
    id: 'q5',
    topic: 'Crypto Wallets',
    question: 'What does a non-custodial crypto wallet primarily store?',
    options: [
      'Physical metal coins',
      'The cryptographic keys needed to sign transactions',
      'Your internet service provider password',
      'All global exchange order books',
    ],
    correctIndex: 1,
  },
  {
    id: 'q6',
    topic: 'Mining',
    question: 'What is the main role of miners in a Proof-of-Work cryptocurrency network?',
    options: [
      'Printing paper currency',
      'Validating transactions and securing new blocks',
      'Editing past confirmed balances',
      'Setting stock market prices',
    ],
    correctIndex: 1,
  },
  {
    id: 'q7',
    topic: 'Transactions',
    question: 'What happens once a cryptocurrency transaction is confirmed on-chain?',
    options: [
      'It is permanently recorded on the public ledger',
      'It can be undone anytime by customer support',
      'It deletes the sender’s wallet address',
      'It pauses the entire network for 24 hours',
    ],
    correctIndex: 0,
  },
  {
    id: 'q8',
    topic: 'Public & Private Keys',
    question: 'Which piece of information must you NEVER share with anyone?',
    options: [
      'Your public receiving address',
      'A transaction hash (TXID)',
      'Your private key or recovery seed phrase',
      'The current block height',
    ],
    correctIndex: 2,
  },
  {
    id: 'q9',
    topic: 'Exchanges',
    question: 'What is the primary purpose of a cryptocurrency exchange?',
    options: [
      'Mining blocks using smartphone batteries',
      'Matching buyers and sellers to trade digital assets',
      'Generating new blockchain consensus rules',
      'Replacing hardware wallets with social logins',
    ],
    correctIndex: 1,
  },
  {
    id: 'q10',
    topic: 'Security',
    question: 'Which practice best protects your crypto holdings from unauthorized access?',
    options: [
      'Saving your seed phrase in a public screenshot',
      'Reusing the same simple password everywhere',
      'Using hardware/offline backups and two-factor authentication',
      'Clicking unknown airdrop links in direct messages',
    ],
    correctIndex: 2,
  },
]

export const QUIZ_PASS_SCORE = 6
export const QUIZ_REWARD_VC = 1000
