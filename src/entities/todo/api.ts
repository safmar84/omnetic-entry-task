import {baseApi} from '../../shared/api/baseApi';

export type Todo = {
  key: string;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TodoInput = {
  title: string;
  description: string;
};

export type TodoChanges = Partial<TodoInput> & {completed?: boolean};

export const todoApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    todos: build.query<Todo[], void>({
      query: () => 'todos',
      providesTags: (todos = []) => [
        {type: 'Todo', id: 'LIST'},
        ...todos.map(({key}) => ({type: 'Todo' as const, id: key})),
      ],
    }),
    todo: build.query<Todo, string>({
      query: (key) => `todos/${encodeURIComponent(key)}`,
      providesTags: (_todo, _error, key) => [{type: 'Todo', id: key}],
    }),
    createTodo: build.mutation<Todo, TodoInput>({
      query: (body) => ({url: 'todos', method: 'POST', body}),
      invalidatesTags: [{type: 'Todo', id: 'LIST'}],
    }),
    updateTodo: build.mutation<Todo, {key: string; changes: TodoChanges}>({
      query: ({key, changes}) => ({
        url: `todos/${encodeURIComponent(key)}`,
        method: 'PATCH',
        body: changes,
      }),
      invalidatesTags: (_todo, _error, {key}) => [
        {type: 'Todo', id: key},
        {type: 'Todo', id: 'LIST'},
      ],
    }),
    deleteTodo: build.mutation<void, string>({
      query: (key) => ({url: `todos/${encodeURIComponent(key)}`, method: 'DELETE'}),
      invalidatesTags: [{type: 'Todo', id: 'LIST'}],
    }),
  }),
});

export const {
  useTodosQuery,
  useTodoQuery,
  useCreateTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
} = todoApi;
