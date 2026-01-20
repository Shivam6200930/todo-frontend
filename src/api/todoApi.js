import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:8080",
});

export const getTodos = () => API.get("/todos");
export const addTodo = (todo) => API.post("/todo", todo);
export const toggleTodo = (id) => API.put(`/todo/${id}`);
export const deleteTodo = (id) => API.delete(`/todo/${id}`);
export const editTodo = (id, todo) =>API.put(`/todo/edit/${id}`, todo);