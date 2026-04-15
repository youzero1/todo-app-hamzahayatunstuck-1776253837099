'use client';

import { useState } from 'react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

type FilterType = 'all' | 'active' | 'completed';

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>('');

  function addTodo(): void {
    const trimmed = inputValue.trim();
    if (trimmed === '') return;
    const newTodo: Todo = {
      id: Date.now(),
      text: trimmed,
      completed: false,
    };
    setTodos((prev) => [newTodo, ...prev]);
    setInputValue('');
  }

  function toggleTodo(id: number): void {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  function deleteTodo(id: number): void {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function startEditing(todo: Todo): void {
    setEditingId(todo.id);
    setEditText(todo.text);
  }

  function saveEdit(id: number): void {
    const trimmed = editText.trim();
    if (trimmed === '') {
      deleteTodo(id);
    } else {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, text: trimmed } : todo
        )
      );
    }
    setEditingId(null);
    setEditText('');
  }

  function cancelEdit(): void {
    setEditingId(null);
    setEditText('');
  }

  function clearCompleted(): void {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.filter((todo) => todo.completed).length;

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      {/* Input Section */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setInputValue(e.target.value)
            }
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter') addTodo();
            }}
            placeholder="What needs to be done?"
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
          />
          <button
            onClick={addTodo}
            className="px-6 py-3 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 active:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
          >
            Add
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between px-6 py-3 bg-gray-50 border-b border-gray-100">
        <div className="flex gap-1">
          {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                filter === f
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <span className="text-sm text-gray-400">
          {activeCount} item{activeCount !== 1 ? 's' : ''} left
        </span>
      </div>

      {/* Todo List */}
      <div className="divide-y divide-gray-50">
        {filteredTodos.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-5xl mb-4">
              {filter === 'completed' ? '🎉' : '📝'}
            </div>
            <p className="text-gray-400">
              {filter === 'completed'
                ? 'No completed tasks yet'
                : filter === 'active'
                ? 'All tasks are done!'
                : 'No tasks yet. Add one above!'}
            </p>
          </div>
        ) : (
          filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className="group flex items-center gap-3 px-6 py-4 hover:bg-gray-50 transition-colors"
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  todo.completed
                    ? 'bg-green-500 border-green-500'
                    : 'border-gray-300 hover:border-indigo-400'
                }`}
              >
                {todo.completed && (
                  <svg
                    className="w-3.5 h-3.5 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              {/* Text or Edit Input */}
              {editingId === todo.id ? (
                <input
                  type="text"
                  value={editText}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEditText(e.target.value)
                  }
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === 'Enter') saveEdit(todo.id);
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  onBlur={() => saveEdit(todo.id)}
                  autoFocus
                  className="flex-1 px-3 py-1.5 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-700"
                />
              ) : (
                <span
                  onDoubleClick={() => startEditing(todo)}
                  className={`flex-1 text-gray-700 cursor-pointer transition-all ${
                    todo.completed
                      ? 'line-through text-gray-400'
                      : ''
                  }`}
                >
                  {todo.text}
                </span>
              )}

              {/* Action Buttons */}
              {editingId !== todo.id && (
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => startEditing(todo)}
                    className="p-1.5 text-gray-400 hover:text-indigo-500 rounded-lg hover:bg-indigo-50 transition-colors"
                    title="Edit"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {todos.length > 0 && (
        <div className="flex items-center justify-between px-6 py-3 bg-gray-50 border-t border-gray-100">
          <span className="text-sm text-gray-400">
            {todos.length} total · {completedCount} completed
          </span>
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              className="text-sm text-red-400 hover:text-red-600 font-medium transition-colors"
            >
              Clear completed
            </button>
          )}
        </div>
      )}
    </div>
  );
}
