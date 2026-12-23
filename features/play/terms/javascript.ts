import { defineTerms } from './define';

const mdn = 'https://developer.mozilla.org/en-US/docs/';

export const javascript = defineTerms('javascript', [
  // Beginner
  [1, 'Variable', 'A named box that holds a value', 'A name bound to a value. In modern JavaScript you declare one with let, or const when it will not be reassigned.', `${mdn}Learn_web_development/Core/Scripting/Variables`],
  [1, 'Function', 'A reusable block of code you can call with arguments', 'A callable unit of code that takes parameters and can return a value. Functions are values too, so you can pass them around.', `${mdn}Web/JavaScript/Guide/Functions`],
  [1, 'Array', 'An ordered list of values, indexed from zero', 'A list-like object with numeric indexes and methods such as map, filter and reduce for working with its items.', `${mdn}Web/JavaScript/Reference/Global_Objects/Array`],
  [1, 'Object', 'A collection of key and value pairs', 'The basic structure of JavaScript: properties keyed by strings or symbols. Arrays, functions and dates are all objects.', `${mdn}Web/JavaScript/Guide/Working_with_objects`],
  [1, 'Boolean', 'A value that is either true or false', 'The primitive type with two values. Conditions convert other values to it, which is where “truthy” and “falsy” come from.', `${mdn}Glossary/Boolean`],
  [1, 'String', 'A sequence of characters, written in quotes', 'An immutable text value. Template literals with backticks allow ${} interpolation and multiple lines.', `${mdn}Web/JavaScript/Reference/Global_Objects/String`],
  [1, 'DOM', 'The tree of objects the browser builds from your HTML', 'The Document Object Model: the live, scriptable tree of nodes that represents the page. JavaScript reads and changes the page through it.', `${mdn}Web/API/Document_Object_Model`],
  [1, 'Callback', 'A function you pass in, to be run later', 'A function handed to another function, which calls it when something happens, such as an event firing or a timer ending.', `${mdn}Glossary/Callback_function`],
  // Practitioner
  [2, 'Closure', 'A function that remembers the variables around where it was created', 'A function bundled with its surrounding scope. It keeps access to those variables even after the outer function has returned.', `${mdn}Web/JavaScript/Guide/Closures`],
  [2, 'Promise', 'An object for a value that will arrive later', 'Represents the eventual result of an asynchronous operation: pending, then fulfilled or rejected. Chain it with then or await it.', `${mdn}Web/JavaScript/Reference/Global_Objects/Promise`],
  [2, 'Async', 'The keyword that lets you use await inside a function', 'An async function always returns a promise, and can pause at each await until a promise settles, so async code reads top to bottom.', `${mdn}Web/JavaScript/Reference/Statements/async_function`],
  [2, 'Hoisting', 'Why you can call some functions before the line that declares them', 'Declarations are processed before code runs. Function declarations are fully available; let and const exist but can’t be used before their line.', `${mdn}Glossary/Hoisting`],
  [2, 'Event loop', 'The mechanism that runs queued work when the call stack is empty', 'JavaScript runs one task at a time. The event loop picks the next task, then runs all pending microtasks, then lets the browser render.', `${mdn}Web/JavaScript/Reference/Execution_model`],
  [2, 'Prototype', 'The object another object inherits properties from', 'Every object links to a prototype. Property lookups walk this chain, which is how methods are shared and how class works under the hood.', `${mdn}Web/JavaScript/Inheritance_and_the_prototype_chain`],
  [2, 'Module', 'A file with its own scope that uses import and export', 'ES modules give each file its own scope and explicit imports and exports, which lets bundlers drop unused code.', `${mdn}Web/JavaScript/Guide/Modules`],
  [2, 'Debounce', 'Wait until events stop before running a handler', 'A technique that delays a function until no new calls arrive for a set time, e.g. searching only after the user stops typing.', `${mdn}Glossary/Debounce`],
  // Lead
  [3, 'Microtask', 'Queue that promise callbacks run in, before the next task', 'Promise reactions and queueMicrotask callbacks run after the current task and before rendering or the next task, all in one go.', `${mdn}Web/API/HTML_DOM_API/Microtask_guide`],
  [3, 'Generator', 'A function that can pause with yield and resume later', 'A function* returns an iterator. Each next() call runs it to the next yield, which makes lazy sequences easy.', `${mdn}Web/JavaScript/Reference/Global_Objects/Generator`],
  [3, 'Proxy', 'An object that intercepts operations on another object', 'A Proxy wraps a target with traps for get, set and more. Reactive state libraries use it to track reads and writes.', `${mdn}Web/JavaScript/Reference/Global_Objects/Proxy`],
  [3, 'WeakMap', 'A map whose object keys don’t prevent garbage collection', 'Keys must be objects and are held weakly, so entries disappear when the key is no longer used. Good for caches and private data.', `${mdn}Web/JavaScript/Reference/Global_Objects/WeakMap`],
  [3, 'Temporal', 'The modern date and time API designed to replace Date', 'A built-in namespace with immutable types like PlainDate, ZonedDateTime and Duration, and real time zone and calendar support.', `${mdn}Web/JavaScript/Reference/Global_Objects/Temporal`],
  [3, 'Iterator', 'The protocol behind for...of and spread', 'An object with a next() method returning { value, done }. Iterator helpers add map, filter and take that work lazily.', `${mdn}Web/JavaScript/Reference/Iteration_protocols`],
  [3, 'Memoize', 'Cache a function’s result for the same inputs', 'Storing results keyed by arguments so repeated calls skip the work. It only suits pure functions.', `${mdn}Glossary/Memoization`],
  [3, 'Symbol', 'A unique primitive often used as a hidden property key', 'Every Symbol() is unique. Well-known symbols such as Symbol.iterator let objects plug into built-in language behaviour.', `${mdn}Web/JavaScript/Reference/Global_Objects/Symbol`],
]);
