"use client";

import React, { useState, useEffect } from 'react';

type Category = "仕事" | "プライベート" | "買い物" | "その他";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  deadline: string;
  category: Category; // カテゴリーを追加
}

const categoryColors: Record<Category, string> = {
  仕事: "bg-blue-100 text-blue-700 border-blue-200",
  プライベート: "bg-green-100 text-green-700 border-green-200",
  買い物: "bg-yellow-100 text-yellow-700 border-yellow-200",
  その他: "bg-gray-100 text-gray-700 border-gray-200",
};

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [category, setCategory] = useState<Category>("その他");
  const [filter, setFilter] = useState<string>("すべて");

  const now = new Date();
  const todayString = now.toISOString().split('T')[0];

  useEffect(() => {
    const savedTodos = localStorage.getItem("my-todos");
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
    setIsLoaded(true); // 読み込みが終わったことを記録
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("my-todos", JSON.stringify(todos));
    }
  }, [todos, isLoaded]);

  const addTodo = () => {
    if (input.trim() === "" || deadline === "") return;
    const newTodo: Todo = {
    id: Date.now(),
    text: input,
    completed: false,
    deadline: deadline,
    category: category, // 選択されたカテゴリーを保存
  };
    setTodos([...todos, newTodo]);
    setInput("");
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const sortedTodos = [...todos].sort((a, b) => {
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  // 表示するリストをフィルタリングする
  const filteredTodos = sortedTodos.filter(todo => {
    if (filter === "すべて") return true;
    return todo.category === filter;
  });

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">My ToDo List</h1>

        {/* カテゴリー切り替えタブ */}
        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          {["すべて", "仕事", "プライベート", "買い物", "その他"].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                filter === cat 
                  ? "bg-blue-500 text-white border-blue-500" 
                  : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        {/* 入力エリアの拡張 */}
        <div className="flex flex-col gap-2 mb-6">
          <input 
            type="text"
            className="border p-2 rounded text-black"
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="タスクを入力..." 
          />
          <div className="flex gap-2">
            <input 
              type="date" 
              className="flex-1 border p-2 rounded text-black"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="border p-2 rounded text-black bg-white"
            >
              <option value="仕事">仕事</option>
              <option value="プライベート">プライベート</option>
              <option value="買い物">買い物</option>
              <option value="その他">その他</option>
            </select>
            <button onClick={addTodo} className="bg-blue-500 text-white px-4 py-2 rounded">追加</button>
          </div>
        </div>

        {/* リスト表示（バッジを追加） */}
        <ul className="space-y-3">
          {filteredTodos.map(todo => {
            const isOverdue = todo.deadline < new Date().toISOString().split('T')[0] && !todo.completed;

            return (
              <li key={todo.id} className={`p-3 rounded-lg border flex justify-between items-center ${isOverdue ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white'}`}>
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} />
                  <div>
                    <div className="flex items-center gap-2">
                      {/* カテゴリーバッジ */}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${categoryColors[todo.category]}`}>
                        {todo.category}
                      </span>
                      <span className={`${todo.completed ? 'line-through text-gray-400' : 'text-black'}`}>
                        {todo.text}
                      </span>
                    </div>
                    <div className={`text-xs ${isOverdue ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                      期限: {todo.deadline}
                    </div>
                  </div>
                </div>
                <button onClick={() => deleteTodo(todo.id)} className="text-red-500 text-sm">削除</button>
              </li>
            );
          })}
        </ul>

        {filteredTodos.length === 0 && (
          <p className="text-center text-gray-400 mt-10">タスクがありません</p>
        )}
        
        {/* 残りタスクのカウント */}
        <p className="mt-6 text-sm text-gray-500 text-center">
          残りタスク: {todos.filter(t => !t.completed).length} 件
        </p>
      </div>
    </div>
  );
}