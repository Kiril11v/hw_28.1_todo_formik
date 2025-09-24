import { useState, useEffect, useRef } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const STORAGE_KEY = "todoListKey";

export default function TodoPage() {
  const { theme } = useTheme();

  const [todos, setTodos] = useState(() => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  });

  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [modalText, setModalText] = useState("");

  useEffect(() => {
    if (modalRef.current && window.bootstrap) {
      const modal = new window.bootstrap.Modal(modalRef.current, { backdrop: "static" });
      setModalInstance(modal);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text) => {
    setTodos([...todos, { text: text.trim(), completed: false }]);
  };

  const toggleTodo = (index) => {
    const updated = [...todos];
    updated[index].completed = !updated[index].completed;
    setTodos(updated);
  };

  const deleteTodo = (index) => {
    const updated = [...todos];
    updated.splice(index, 1);
    setTodos(updated);
  };

  const openModal = (text) => {
    setModalText(text);
    modalInstance?.show();
  };

  const inputClass =
    theme === "light"
      ? "form-control me-2"
      : "form-control bg-secondary text-light border-0 me-2";

  const btnThemeClass = theme === "light"
    ? "btn-dark text-white"
    : "btn-light text-dark";

  // Валидация через Yup
  const validationSchema = Yup.object({
    task: Yup.string()
      .trim()
      .min(5, "Мінімум 5 символів")
      .required("Обов’язкове поле"),
  });

  return (
    <div className="py-5 w-100">
      {/* Форма через Formik */}
      <Formik
        initialValues={{ task: "" }}
        validationSchema={validationSchema}
        onSubmit={(values, { resetForm }) => {
          addTodo(values.task);
          resetForm();
        }}
      >
        {({ isSubmitting }) => (
        <Form className="mb-3 w-100">
          <div className="d-flex">
            <Field
              type="text"
              name="task"
              className={`${inputClass} flex-grow-1`}
              placeholder="New task ..."
            />
            <button
              type="submit"
              className={`btn ms-2 ${btnThemeClass}`}
              disabled={isSubmitting}
            >
              Додати
            </button>
          </div>
          <ErrorMessage
            name="task"
            component="div"
            className="text-danger mt-1"
          />
        </Form>
        )}
      </Formik>

      {/* Список задач */}
      <ul className="list-group w-100">
        {todos.map((todo, index) => (
          <li
            key={index}
            className={`list-group-item d-flex justify-content-between align-items-center w-100
              ${todo.completed ? "list-group-item-success" : ""}
              ${theme === "dark" && !todo.completed ? "bg-secondary text-light" : ""}`}
          >
            <div className="form-check flex-grow-1 d-flex align-items-center">
              <input
                className="form-check-input me-2"
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(index)}
                id={`todo-${index}`}
              />
              <span
                className={`flex-grow-1 ${todo.completed ? "text-decoration-line-through" : ""}`}
                onClick={() => openModal(todo.text)}
                style={{ cursor: "pointer" }}
              >
                {todo.text}
              </span>
            </div>
            <button
              className={`btn btn-sm ms-2 ${btnThemeClass}`}
              onClick={() => deleteTodo(index)}
            >
              Видалити
            </button>
          </li>
        ))}
      </ul>

      {/* Модальное окно */}
      <div className="modal fade" tabIndex="-1" ref={modalRef}>
        <div className="modal-dialog">
          <div className={`modal-content ${theme === "dark" ? "bg-dark text-light" : ""}`}>
            <div className="modal-header">
              <h5 className="modal-title">Ваше завдання</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              <p>{modalText}</p>
            </div>
            <div className="modal-footer">
              <button type="button" className={`btn ${btnThemeClass}`} data-bs-dismiss="modal">
                Закрити
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
