const API_URL = import.meta.env.VITE_API_URL || '/api/expenses';

export const fetchExpenses = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Failed to fetch expenses');
  const data = await response.json();
  return data.data;
};

export const addExpenseApi = async (expenseData) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(expenseData),
  });
  if (!response.ok) throw new Error('Failed to add expense');
  const data = await response.json();
  return data.data;
};

export const deleteExpenseApi = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete expense');
  return true;
};

export const fetchSummary = async () => {
  const response = await fetch(`${API_URL}/summary`);
  if (!response.ok) throw new Error('Failed to fetch summary');
  const data = await response.json();
  return data.data;
};
