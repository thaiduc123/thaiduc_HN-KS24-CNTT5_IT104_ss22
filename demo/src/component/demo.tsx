import React, { useReducer, useState, useRef, useEffect } from "react";

// Types
type Todo = { id: string; text: string; completed: boolean };

type Action =
  | { type: "ADD"; payload: Todo }
  | { type: "TOGGLE"; payload: string }
  | { type: "REMOVE"; payload: string }
  | { type: "UPDATE"; payload: { id: string; text: string } }
  | { type: "INIT"; payload: Todo[] };

// Reducer
function todoReducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "INIT":
      return action.payload;
    case "ADD":
      return [...state, action.payload];
    case "TOGGLE":
      return state.map((t) =>
        t.id === action.payload ? { ...t, completed: !t.completed } : t
      );
    case "REMOVE":
      return state.filter((t) => t.id !== action.payload);
    case "UPDATE":
      return state.map((t) =>
        t.id === action.payload.id ? { ...t, text: action.payload.text } : t
      );
    default:
      return state;
  }
}

const STORAGE_KEY = "my_todos";

const TodoApp: React.FC = () => {
  const [todos, dispatch] = useReducer(todoReducer, []);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Load dữ liệu khi mở app
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        dispatch({ type: "INIT", payload: JSON.parse(saved) });
      } catch {
        console.error("Dữ liệu localStorage bị lỗi");
      }
    }
  }, []);

  // Lưu dữ liệu mỗi khi todos thay đổi
  useEffect(() => {
    if (todos.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } else {
      localStorage.removeItem(STORAGE_KEY); // nếu rỗng thì xóa
    }
  }, [todos]);

  const handleAdd = () => {
    if (!text.trim()) return;
    const newTodo: Todo = { id: Date.now().toString(), text, completed: false };
    dispatch({ type: "ADD", payload: newTodo });
    setText("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <h1>Danh sách công việc</h1>
      <div>
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Nhập công việc..."
        />
        <button onClick={handleAdd}>Thêm</button>
      </div>

      <ul>
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} dispatch={dispatch} />
        ))}
      </ul>
    </div>
  );
};

type TodoItemProps = { todo: Todo; dispatch: React.Dispatch<Action> };

const TodoItem: React.FC<TodoItemProps> = ({ todo, dispatch }) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(todo.text);
  const editRef = useRef<HTMLInputElement | null>(null);

  const handleUpdate = () => {
    if (!value.trim()) return;
    dispatch({ type: "UPDATE", payload: { id: todo.id, text: value.trim() } });
    setEditing(false);
  };

  return (
    <li>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => dispatch({ type: "TOGGLE", payload: todo.id })}
      />

      {editing ? (
        <>
          <input
            ref={editRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleUpdate()}
          />
          <button onClick={handleUpdate}>Lưu</button>
          <button onClick={() => setEditing(false)}>Hủy</button>
        </>
      ) : (
        <>
          <span>{todo.completed ? <s>{todo.text}</s> : todo.text}</span>
          <button onClick={() => setEditing(true)}>Sửa</button>
          <button
            onClick={() => dispatch({ type: "REMOVE", payload: todo.id })}
          >
            Xóa
          </button>
        </>
      )}
    </li>
  );
};

export default TodoApp;
