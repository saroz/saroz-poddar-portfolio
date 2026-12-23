import { defineTerms } from './define';

const docs = 'https://react.dev/';

export const react = defineTerms('react', [
  // Beginner
  [1, 'Component', 'A function that returns a piece of UI', 'The building block of a React app: a JavaScript function that takes props and returns JSX describing what to show.', `${docs}learn/your-first-component`],
  [1, 'Props', 'The inputs a parent passes to a child', 'Read-only values passed into a component like HTML attributes. A component should never change its own props.', `${docs}learn/passing-props-to-a-component`],
  [1, 'State', 'Data a component remembers between renders', 'Values a component keeps with useState. Setting state schedules a re-render with the new value.', `${docs}learn/state-a-components-memory`],
  [1, 'JSX', 'HTML-like syntax inside JavaScript', 'A syntax extension that compiles to function calls creating React elements. Curly braces embed JavaScript expressions.', `${docs}learn/writing-markup-with-jsx`],
  [1, 'Hook', 'A function starting with “use” that adds React features', 'Functions like useState and useEffect that let components use state and other features. Call them at the top level only.', `${docs}reference/react/hooks`],
  [1, 'Render', 'When React calls your component to work out what to show', 'Rendering calls your component to get JSX. React then compares it with the last result and updates only what changed in the DOM.', `${docs}learn/render-and-commit`],
  [1, 'Fragment', 'A wrapper that groups elements without adding a DOM node', 'Written as <>…</>, it lets a component return several elements side by side without an extra div.', `${docs}reference/react/Fragment`],
  [1, 'Key', 'The attribute that tells React which list item is which', 'A stable, unique key on each item in a list lets React keep the right state with the right item when the list changes.', `${docs}learn/rendering-lists`],
  // Practitioner
  [2, 'useEffect', 'Hook for syncing a component with something outside React', 'Runs code after render to connect to external systems, such as subscriptions or timers, with a cleanup when dependencies change.', `${docs}reference/react/useEffect`],
  [2, 'Context', 'Passing data deep down the tree without threading props', 'createContext and useContext let a provider share a value with any component below it, such as a theme or the current user.', `${docs}learn/passing-data-deeply-with-context`],
  [2, 'Reducer', 'A function that takes state and an action and returns new state', 'With useReducer, all the update logic lives in one pure function, which keeps complex state changes predictable.', `${docs}reference/react/useReducer`],
  [2, 'Memo', 'Skip re-rendering a component when its props haven’t changed', 'memo wraps a component so React reuses the last result if props are equal. useMemo caches a computed value the same way.', `${docs}reference/react/memo`],
  [2, 'Ref', 'A box that holds a value without causing re-renders', 'useRef gives a mutable object that persists across renders. It’s used for DOM nodes, timers and other values the UI doesn’t show.', `${docs}reference/react/useRef`],
  [2, 'Portal', 'Rendering children into a different DOM node', 'createPortal renders into another place in the DOM, such as document.body for modals, while staying in the React tree.', `${docs}reference/react-dom/createPortal`],
  [2, 'Suspense', 'Shows a fallback while part of the UI is loading', 'A boundary that displays fallback content until the components inside it are ready, such as lazy code or data.', `${docs}reference/react/Suspense`],
  [2, 'Hydration', 'Attaching React to HTML that the server already rendered', 'The client renders the same tree over server HTML and attaches event handlers, so the page becomes interactive without re-creating the DOM.', `${docs}reference/react-dom/client/hydrateRoot`],
  // Lead
  [3, 'Fiber', 'The internal unit of work in React’s reconciler', 'React’s internal data structure for one component instance. Work on fibers can be split, paused and prioritised.', 'https://github.com/acdlite/react-fiber-architecture'],
  [3, 'Reconciler', 'The part of React that diffs trees and decides what to update', 'Reconciliation compares the new element tree with the previous one and computes the minimum set of changes to apply.', 'https://legacy.reactjs.org/docs/reconciliation.html'],
  [3, 'Transition', 'Marking an update as non-urgent so input stays responsive', 'startTransition and useTransition mark state updates as interruptible, so urgent updates like typing are handled first.', `${docs}reference/react/useTransition`],
  [3, 'Actions', 'Async functions that handle form submissions and pending state', 'Functions passed to a form’s action or run in a transition. React tracks their pending state, errors and optimistic updates.', `${docs}reference/react-dom/components/form`],
  [3, 'RSC', 'Components that run only on the server and send no JavaScript', 'React Server Components render ahead of time on the server, can read data directly, and add nothing to the client bundle.', `${docs}reference/rsc/server-components`],
  [3, 'Use', 'The API that reads a promise or context during render', 'use(resource) reads the value of a promise or a context. Unlike hooks, it can be called inside conditions and loops.', `${docs}reference/react/use`],
  [3, 'Compiler', 'Build-time tool that adds memoization automatically', 'React Compiler analyses components and inserts memoization for you, so manual useMemo and useCallback are rarely needed.', `${docs}learn/react-compiler`],
  [3, 'Streaming', 'Sending server-rendered HTML in chunks as it becomes ready', 'The server flushes the page shell first and fills in Suspense boundaries as their data resolves, so users see content sooner.', `${docs}reference/react-dom/server/renderToPipeableStream`],
]);
