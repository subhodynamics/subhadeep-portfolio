import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  simulation: {
    kind: 'pipeline',
    title: 'Fiber hook cursor: Broken early return vs. fixed top-level order',
    modes: [
      {
        id: 'broken',
        label: 'Early return before hooks',
        caption:
          'Index render runs 5 hooks; detail render returns early after hook #3, breaking React Fiber call-index alignment.',
        accent: 'blue',
        nodes: [
          { label: 'Hooks #0-#2', sub: 'useState + activeItem', active: true },
          { label: 'if (activeItem)', sub: 'Early return!', active: true },
          { label: 'Hooks #3-#4', sub: 'Skipped on detail', active: false },
          { label: 'Render Crash', sub: 'Dev error / #300', active: true },
        ],
        metrics: [
          { label: 'Index hook count', value: '5 hooks' },
          { label: 'Detail hook count', value: '3 hooks' },
          { label: 'tsc / Vite build', value: 'Passes (blind)' },
        ],
      },
      {
        id: 'fixed',
        label: 'Hooks above early return',
        caption:
          'Every hook runs unconditionally at the top of the component, so every route branch advances the Fiber cursor identically.',
        accent: 'live',
        nodes: [
          { label: 'Hooks #0-#4', sub: 'All unconditional', active: true },
          { label: 'Fiber List', sub: '5 cells aligned', active: true },
          { label: 'Route Guard', sub: 'Safe early return', active: true },
          { label: 'View Render', sub: 'Index or Reader', active: true },
        ],
        metrics: [
          { label: 'Index hook count', value: '5 hooks' },
          { label: 'Detail hook count', value: '5 hooks' },
          { label: 'Transition state', value: 'Stable' },
        ],
      },
    ],
  },
  sections: [
    {
      heading: 'How React tracks hook calls',
      paragraphs: [
        'A React function component runs top to bottom on every render. Calls like useState or useMemo take no field name, key, or variable identifier because JavaScript gives React no way to inspect the variable name on the left side of an assignment.',
        'React tracks hooks strictly by call index. For each mounted component instance, React stores a singly linked list of hook cells (memoizedState) on its internal Fiber node and advances a cursor one node per hook call.',
        'When every render walks the exact same sequence of hook calls (0, 1, 2, 3, 4), the cursor lands on the right cell every time. Placing an early return in the middle of those calls changes the list length between renders, so React detects the mismatch and aborts the render rather than reading the wrong state cell.',
      ],
      code: [
        'Index render (activeItem is undefined):',
        '  #0 useState(query) -> #1 useState(domain) -> #2 useMemo(activeItem) -> #3 useMemo(notes) -> #4 useMemo(books)',
        '',
        'Detail render (activeItem is truthy, returns early before #3):',
        '  #0 useState(query) -> #1 useState(domain) -> #2 useMemo(activeItem) -> [CRASH: expected 5 hooks, got 3]',
      ].join('\n'),
    },
    {
      heading: 'TypeScript and Vite check syntax, not Fiber order',
      paragraphs: [
        'Running tsc and a production Vite bundle gives no warning before this crash ships. TypeScript checks types and control-flow narrowing, and returning early before a const declaration is valid TypeScript.',
        'Bundlers such as Vite and Rollup verify syntax and module graphs, not React Fiber invariants. A green build proves types and imports are valid; hook-order bugs live at the React runtime and linter layer.',
      ],
    },
    {
      heading: 'Spotting conditional returns before hooks',
      paragraphs: [
        'When a view renders on one route and crashes when switching to a sibling route rendered by the same parent component, inspect the component that stays mounted across the transition from top to bottom.',
        'Check every hook call (useState, useEffect, useMemo, useCallback, useRef, or custom use* hooks) against every branching statement (if (...) return, ternaries, loops) to see whether any return can execute before the last hook call.',
      ],
      code: [
        '// Broken: hooks after an early return',
        'if (activeItem) return <ArticleReader meta={activeItem} />;',
        'const noteItems = useMemo(() => filterNotes(query, domain), [query, domain]);',
      ].join('\n'),
    },
    {
      heading: 'Verifying a hook-order mismatch',
      paragraphs: [
        'Two direct checks confirm a hook-order crash without guessing at data loaders or router state.',
        'First, reproduce the transition in development mode (npm run dev) with Browser DevTools open. React logs the exact message in the console: "Rendered fewer hooks than expected. This may be caused by an accidental early return statement" when moving from index to detail, or "Rendered more hooks than during the previous render" in reverse. Production builds strip the message text to minified error codes #300 and #310.',
        'Second, run ESLint with eslint-plugin-react-hooks (rules-of-hooks). It builds a control-flow graph for each component and flags any hook reachable after a conditional return before the code runs in a browser.',
      ],
    },
    {
      heading: 'Keeping hook order invariant across renders',
      paragraphs: [
        'Move every hook call above the first return statement so every execution path walks the same hook count in the same order.',
        'When one branch does not need the other branch’s state, split the parent into a thin router shell that delegates to separate child components (NotesIndex and ArticleReader). Each child owns its own hooks and unmounts on route switches, making early returns in the parent harmless.',
      ],
      code: [
        '// Fixed: all hooks run unconditionally before any return',
        'const noteItems = useMemo(() => filterNotes(query, domain), [query, domain]);',
        'const bookItems = useMemo(() => filterBooks(query, domain), [query, domain]);',
        '',
        'if (slug && !activeItem) return <NotFound slug={slug} />;',
        'if (activeItem) return <ArticleReader meta={activeItem} />;',
        'return <NotesIndex notes={noteItems} books={bookItems} />;',
      ].join('\n'),
    },
  ],
};

export default article;
