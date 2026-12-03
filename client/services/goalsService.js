const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(path, token, options = {}) {
  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'Goal request failed');
  return data;
}

export function getGoals(token) {
  return request('/goals', token);
}

export function createGoal(token, goal) {
  return request('/goals', token, {
    method: 'POST',
    body: JSON.stringify(goal),
  });
}

export function updateGoal(token, id, changes) {
  return request(`/goals/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}

export function removeGoal(token, id) {
  return request(`/goals/${id}`, token, { method: 'DELETE' });
}
