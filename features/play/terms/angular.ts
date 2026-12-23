import { defineTerms } from './define';

const docs = 'https://angular.dev/';

export const angular = defineTerms('angular', [
  // Beginner
  [1, 'Directive', 'A class that adds behaviour to an element in a template', 'Directives change how elements look or behave. Components are directives with a template; attribute directives like ngClass modify existing ones.', `${docs}guide/directives`],
  [1, 'Service', 'A class for logic and data shared across components', 'An injectable class, usually provided in root, that holds shared logic such as API calls, so components stay focused on the view.', `${docs}guide/di/creating-injectable-service`],
  [1, 'Pipe', 'Transforms a value for display right in the template', 'Used with the | character, e.g. {{ price | currency }}. Pure pipes only re-run when their input changes.', `${docs}guide/templates/pipes`],
  [1, 'Template', 'The HTML that defines what a component shows', 'Angular’s HTML with bindings, control flow and event listeners. The compiler turns it into efficient DOM instructions.', `${docs}guide/templates`],
  [1, 'Binding', 'Connecting a component’s data to the view', 'Interpolation {{ }}, property binding [prop], event binding (event) and two-way binding [(ngModel)] link class and template.', `${docs}guide/templates/binding`],
  [1, 'Router', 'Maps URLs to components', 'The Angular Router matches the browser URL to route definitions and renders the component in a router-outlet.', `${docs}guide/routing`],
  [1, 'Decorator', 'The @ syntax that adds metadata, like @Component', 'Functions such as @Component, @Injectable and @Input that tell Angular how to treat a class or property.', `${docs}guide/components`],
  [1, 'CLI', 'The ng command that generates, serves and builds apps', 'Angular’s command-line tool: ng new, ng generate, ng serve and ng build, with schematics behind the scenes.', `${docs}tools/cli`],
  // Practitioner
  [2, 'Signal', 'A reactive value that tells Angular exactly what changed', 'A wrapper around a value that notifies consumers when it changes, so Angular can update only the views that read it.', `${docs}guide/signals`],
  [2, 'Observable', 'A stream of values over time, from RxJS', 'A lazy push-based stream you subscribe to. HttpClient and many Angular APIs return observables.', 'https://rxjs.dev/guide/observable'],
  [2, 'RxJS', 'The reactive library Angular uses for streams', 'Reactive Extensions for JavaScript: observables plus operators like map, switchMap and debounceTime to compose async events.', 'https://rxjs.dev/'],
  [2, 'Injector', 'The object that creates and hands out dependencies', 'Dependency injection resolves a token to an instance through a hierarchy of injectors, from the root down to components.', `${docs}guide/di`],
  [2, 'Standalone', 'Components that work without an NgModule', 'Standalone components, directives and pipes declare their own imports, removing the need for NgModules in most apps.', `${docs}guide/components/importing`],
  [2, 'Guard', 'A function that decides whether a route can be opened', 'Route guards such as canActivate run before navigation and return true, false or a redirect, e.g. for authentication.', `${docs}guide/routing/route-guards`],
  [2, 'Resolver', 'Loads data before a route is shown', 'A function that fetches the data a route needs before navigation finishes, so the component starts with it.', `${docs}guide/routing/data-resolvers`],
  [2, 'Lifecycle', 'Hooks like ngOnInit that run at set moments', 'Methods Angular calls as a component is created, checked and destroyed, such as ngOnInit, ngOnChanges and ngOnDestroy.', `${docs}guide/components/lifecycle`],
  // Lead
  [3, 'Zone.js', 'Library that patches async APIs to trigger change detection', 'It wraps timers, events and promises so Angular knows when async work finishes and can check the view.', 'https://github.com/angular/angular/tree/main/packages/zone.js'],
  [3, 'Zoneless', 'Running Angular without Zone.js', 'Change detection is triggered by signals and explicit notifications instead of patched browser APIs, for smaller bundles and fewer checks.', `${docs}guide/zoneless`],
  [3, 'Defer', 'Template block that lazy-loads part of a view', '@defer splits its content into a separate chunk and loads it on a trigger, such as viewport, idle or interaction.', `${docs}guide/templates/defer`],
  [3, 'Computed', 'A signal derived from other signals', 'computed() returns a read-only signal that recalculates lazily and caches its value until a dependency changes.', `${docs}guide/signals#computed-signals`],
  [3, 'Effect', 'Runs extra work, like logging or syncing, when the signals it reads change', 'effect() runs a function whenever signals it reads change. It suits syncing with things outside Angular, not deriving state.', `${docs}guide/signals#effects`],
  [3, 'OnPush', 'Change detection strategy that checks a component less often', 'An OnPush component is checked only when its inputs change, an event fires inside it, or a signal it reads updates.', `${docs}best-practices/skipping-subtrees`],
  [3, 'Schematic', 'A code generator used by ng generate and ng update', 'Schematics are templates and transforms that create or migrate code, which is how ng update can rewrite your app automatically.', `${docs}tools/cli/schematics`],
  [3, 'Hydration', 'Reusing server-rendered HTML instead of re-creating it', 'With SSR, Angular hydration reuses the DOM the server sent and attaches listeners, avoiding a flicker and a full re-render on load.', `${docs}guide/hydration`],
]);
