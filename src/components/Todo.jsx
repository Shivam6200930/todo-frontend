import { useEffect, useState } from "react";
import {
    getTodos,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo
} from "../api/todoApi";

export default function Todo() {
    const [todos, setTodos] = useState([]);
    const [task, setTask] = useState("");

    // Edit state
    const [editId, setEditId] = useState(null);
    const [editTask, setEditTask] = useState("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const todosPerPage = 3;

    useEffect(() => {
        loadTodos();
    }, []);

    const loadTodos = async () => {
        try {
            const res = await getTodos();
            setTodos(res.data);
            if (res.data.length <= todosPerPage) setCurrentPage(1);
        } catch (error) {
            console.error("Load todos error:", error);
        }
    };

    const handleAdd = async () => {
        if (!task.trim()) return alert("Enter a task");
        try {
            await addTodo({ task, completed: false });
            setTask("");
            loadTodos();
        } catch (error) {
            console.error("Add todo error:", error);
        }
    };

    // ✅ FIXED EDIT FUNCTION
    const handleEditSave = async (id) => {
        if (!editTask.trim()) return alert("Task cannot be empty");

        try {
            await editTodo(id, { task: editTask });
            setEditId(null);
            setEditTask("");
            loadTodos(); // refresh state
        } catch (error) {
            console.error("Edit todo error:", error.response || error);
        }
    };

    // Pagination logic
    const indexOfLastTodo = currentPage * todosPerPage;
    const indexOfFirstTodo = indexOfLastTodo - todosPerPage;
    const currentTodos = todos.slice(indexOfFirstTodo, indexOfLastTodo);
    const totalPages = Math.ceil(todos.length / todosPerPage);

    return (
        <div className="container">
            <h2>To-Do List</h2>

            <div className="input-box">
                <input
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    placeholder="Enter task"
                />
                <button onClick={handleAdd}>Add</button>
            </div>

            <ul>
                {currentTodos.map((todo) => (
                    <li key={todo.id}>
                        {editId === todo.id ? (
                            <input
                                value={editTask}
                                onChange={(e) => setEditTask(e.target.value)}
                            />
                        ) : (
                            <span
                                style={{
                                    textDecoration: todo.completed
                                        ? "line-through"
                                        : "none",
                                }}
                            >
                                {todo.task}
                            </span>
                        )}

                        <div>
                            {editId === todo.id ? (
                                <>
                                    <button
                                        className="done"
                                        onClick={() => handleEditSave(todo.id)}
                                    >
                                        💾
                                    </button>
                                    <button
                                        className="delete"
                                        onClick={() => {
                                            setEditId(null);
                                            setEditTask("");
                                        }}
                                    >
                                        ❌
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        className="edit"
                                        onClick={() => {
                                            setEditId(todo.id);
                                            setEditTask(todo.task);
                                        }}
                                    >
                                        ✏
                                    </button>

                                    <button
                                        className="done"
                                        onClick={async () => {
                                            try {
                                                await toggleTodo(todo.id);
                                                loadTodos();
                                            } catch (error) {
                                                console.error("Toggle error:", error);
                                            }
                                        }}
                                    >
                                        ✔
                                    </button>

                                    <button
                                        className="delete"
                                        onClick={async () => {
                                            try {
                                                await deleteTodo(todo.id);
                                                if (
                                                    currentTodos.length === 1 &&
                                                    currentPage > 1
                                                ) {
                                                    setCurrentPage(currentPage - 1);
                                                }
                                                loadTodos();
                                            } catch (error) {
                                                console.error("Delete error:", error);
                                            }
                                        }}
                                    >
                                        ❌
                                    </button>
                                </>
                            )}
                        </div>
                    </li>
                ))}
            </ul>

            {todos.length > todosPerPage && (
                <div className="pagination">
                    <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (num) => (
                            <button
                                key={num}
                                className={num === currentPage ? "active" : ""}
                                onClick={() => setCurrentPage(num)}
                            >
                                {num}
                            </button>
                        )
                    )}

                    <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
