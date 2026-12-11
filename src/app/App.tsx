import {useState} from 'react';
import {Provider} from 'react-redux';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router';
import {LoginPage} from '../pages/login/LoginPage';
import {RegisterPage} from '../pages/register/RegisterPage';
import {TodoCreatePage} from '../pages/todo-create/TodoCreatePage';
import {TodoDetailPage} from '../pages/todo-detail/TodoDetailPage';
import {TodoEditPage} from '../pages/todo-edit/TodoEditPage';
import {TodoListPage} from '../pages/todo-list/TodoListPage';
import {GuestOnly, RequireUser} from './guards';
import {createStore} from './store';

export function App() {
  const [store] = useState(createStore);

  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<RequireUser />}>
            <Route path="/" element={<TodoListPage />} />
            <Route path="/todos/new" element={<TodoCreatePage />} />
            <Route path="/todos/:key" element={<TodoDetailPage />} />
            <Route path="/todos/:key/edit" element={<TodoEditPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
