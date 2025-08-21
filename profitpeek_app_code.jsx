// Full ProfitPeek MVP with backend API endpoints & env setup
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const [income, setIncome] = useState(12000);
  const [expenses, setExpenses] = useState(8500);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [user, setUser] = useState(null);
  const [plaidLinkToken, setPlaidLinkToken] = useState(null);

  const handleSend = async () => {
    const userMsg = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    try {
      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input, userId: user?.id || 'demo' })
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', text: data.response || 'No response received.' }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Error contacting AI service.' }]);
    }
  };

  const linkPlaid = async () => {
    try {
      const res = await fetch('/api/create-link-token');
      const data = await res.json();
      setPlaidLinkToken(data.link_token);
      alert('Plaid link token created. Integrate Plaid Link next.');
    } catch (err) {
      alert('Error initializing Plaid');
    }
  };

  const handleLogin = async () => {
    // Mock login for now
    setUser({ id: 'user_001', name: 'Demo User' });
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="w-64 bg-blue-900 text-white p-4">
        <h1 className="text-xl font-bold mb-6">ProfitPeek</h1>
        <nav className="space-y-4">
          <a href="#" className="block text-white font-semibold">Dashboard</a>
          <a href="#" className="block text-white">Transactions</a>
          <a href="#" className="block text-white">Settings</a>
        </nav>
        {!user ? (
          <Button onClick={handleLogin} className="mt-6 bg-white text-blue-900">Login</Button>
        ) : (
          <Button onClick={linkPlaid} className="mt-6 bg-white text-blue-900">Link Bank (Plaid)</Button>
        )}
      </aside>
      <main className="flex-1 p-6">
        <h2 className="text-2xl font-semibold mb-4">Am I Making Money?</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent>
              <h3 className="text-lg font-medium">Income</h3>
              <p className="text-2xl text-green-600">${income.toLocaleString()}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h3 className="text-lg font-medium">Expenses</h3>
              <p className="text-2xl text-red-500">${expenses.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent>
              <h3 className="text-lg font-medium mb-2">Record Income</h3>
              <Button className="bg-green-600" onClick={() => setIncome(income + 500)}>+ Income</Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h3 className="text-lg font-medium mb-2">Record Expense</h3>
              <Button className="bg-red-500" onClick={() => setExpenses(expenses + 300)}>+ Expense</Button>
            </CardContent>
          </Card>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-2">Talk to My Books</h3>
          <div className="h-40 overflow-y-auto bg-gray-50 p-2 mb-2">
            {messages.map((msg, index) => (
              <div key={index} className={`mb-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                <span className={`inline-block px-3 py-1 rounded ${msg.role === 'user' ? 'bg-blue-200' : 'bg-gray-300'}`}>{msg.text}</span>
              </div>
            ))}
          </div>
          <div className="flex">
            <input
              className="flex-1 border border-gray-300 rounded-l px-3 py-2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something about your business..."
            />
            <Button onClick={handleSend} className="rounded-r">Send</Button>
          </div>
        </div>
      </main>
    </div>
  );
}

/* 
.env setup:
OPENAI_API_KEY=your_openai_key
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_sandbox_secret
*/

/*
API Endpoints (Node.js/Express or Next.js API routes):

// /api/ask-ai.js
export default async function handler(req, res) {
  const { prompt, userId } = req.body;
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await response.json();
  res.status(200).json({ response: data.choices[0]?.message?.content });
}

// /api/create-link-token.js
import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';
const config = new Configuration({
  basePath: PlaidEnvironments.sandbox,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});
const plaidClient = new PlaidApi(config);

export default async function handler(req, res) {
  const response = await plaidClient.linkTokenCreate({
    user: { client_user_id: 'user_001' },
    client_name: 'ProfitPeek',
    products: ['auth', 'transactions'],
    country_codes: ['US'],
    language: 'en',
  });
  res.status(200).json({ link_token: response.data.link_token });
}
*/
