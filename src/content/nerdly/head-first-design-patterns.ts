import type { NerdlyArticleContent } from '../../data/nerdlyTypes';

const article: NerdlyArticleContent = {
  simulation: {
    kind: 'pipeline',
    title: 'Pattern Families in the Companion Repo',
    modes: [
      {
        id: 'behavioral',
        label: 'Behavioral (5 ch)',
        caption:
          'Patterns for swapping object behavior at runtime, notifying dependents, and handling state transitions without big if/else chains.',
        accent: 'live',
        nodes: [
          { label: 'Strategy', sub: 'Ch 01 · Interchangeable', active: true },
          { label: 'Observer', sub: 'Ch 02 · Pub / Sub', active: true },
          { label: 'Command', sub: 'Ch 06 · Undoable req', active: true },
          { label: 'Template / State', sub: 'Ch 08 & 10', active: true },
        ],
        metrics: [
          { label: 'Core principle', value: 'Encapsulate what varies' },
          { label: 'Coupling style', value: 'Composition + hooks' },
          { label: 'Book examples', value: 'Duck, WeatherData, Gumball' },
        ],
      },
      {
        id: 'structural',
        label: 'Structural (3 ch)',
        caption:
          'Wrappers that add behavior dynamically, convert interfaces, simplify subsystems, or control access to an object.',
        accent: 'blue',
        nodes: [
          { label: 'Decorator', sub: 'Ch 03 · Wrap & extend', active: true },
          { label: 'Adapter', sub: 'Ch 07 · Match interface', active: true },
          { label: 'Facade', sub: 'Ch 07 · Simplify API', active: true },
          { label: 'Proxy', sub: 'Ch 11 · Control access', active: true },
        ],
        metrics: [
          { label: 'Core principle', value: 'Open-Closed & Least Knowledge' },
          { label: 'Coupling style', value: 'Interface wrappers' },
          { label: 'Book examples', value: 'Starbuzz, HomeTheater, Monitor' },
        ],
      },
      {
        id: 'creational',
        label: 'Creational (2 ch)',
        caption:
          'Patterns for hiding object creation details from calling code or keeping a single shared instance.',
        accent: 'live',
        nodes: [
          { label: 'Factory Method', sub: 'Ch 04 · Subclass creates', active: true },
          { label: 'Abstract Factory', sub: 'Ch 04 · Product families', active: true },
          { label: 'Singleton', sub: 'Ch 05 · Single instance', active: true },
        ],
        metrics: [
          { label: 'Core principle', value: 'Dependency Inversion' },
          { label: 'Coupling style', value: 'Creators & factories' },
          { label: 'Book examples', value: 'PizzaStore, ChocolateBoiler' },
        ],
      },
    ],
  },
  sections: [
    {
      heading: 'Why I am keeping a companion Java repo',
      paragraphs: [
        'Design patterns sound straightforward when you read about them, then get blurry when you open a blank Java file and have to pick between Strategy, State, and Decorator. As I read Head First Design Patterns (Eric Freeman & Elisabeth Robson), I am keeping my notes and Java implementations in github.com/subhodynamics/HeadFirstDesignPattern.',
        'Each chapter has its own folder (01-strategy through 11-proxy) with a README.md template (TL;DR, the problem, mental model, design principles, participants, trade-offs, and Java notes) and a src/ directory for runnable Java code.',
      ],
      code: '01-strategy/ ──▶ 11-proxy/\n  ├── README.md   (revision notes & gotchas)\n  └── src/        (javac -d out src/*.java && java -cp out Main)',
    },
    {
      heading: 'Core OO design principles from the book',
      paragraphs: [
        'Before getting into individual patterns, the book lays out nine Object-Oriented design principles. Most of the patterns later on are just concrete ways to apply two or three of these rules together.',
        'The first three set the base: encapsulate what varies, favor composition over inheritance, and program to interfaces. The rest (Open-Closed, Dependency Inversion, Principle of Least Knowledge, Hollywood Principle, and Single Responsibility) help keep classes decoupled as code grows.',
      ],
      code: [
        '1. Encapsulate what varies.',
        '2. Favor composition over inheritance.',
        '3. Program to interfaces, not implementations.',
        '4. Strive for loosely coupled designs between interacting objects.',
        '5. Open-Closed Principle: open for extension, closed for modification.',
        '6. Dependency Inversion: depend upon abstractions, not concrete classes.',
        '7. Principle of Least Knowledge: talk only to your immediate friends.',
        '8. Hollywood Principle: don’t call us, we’ll call you.',
        '9. Single Responsibility: a class should have only one reason to change.',
      ].join('\n'),
    },
    {
      heading: 'Creational & structural cheatsheet',
      paragraphs: [
        'For object creation, Factory Method lets subclasses like NYPizzaStore and ChicagoPizzaStore decide which Pizza to instantiate, while Abstract Factory groups related ingredients behind a PizzaIngredientFactory. Singleton (used in the ChocolateBoiler example) limits a class to one instance, though you still have to be careful with multithreading and testing.',
        'For structural patterns, Decorator wraps a base Beverage like Espresso with condiments (Mocha, Whip) at runtime so you do not end up with dozens of subclasses. Adapter converts one interface into another (a Turkey acting like a Duck), Facade puts a single watchMovie() method in front of a messy home-theater subsystem, and Proxy puts a gatekeeper in front of an object for remote calls, lazy loading, or access checks.',
      ],
    },
    {
      heading: 'Behavioral patterns & chapter roadmap',
      paragraphs: [
        'The behavioral chapters start with Strategy, where Duck delegates to FlyBehavior and QuackBehavior so behavior can change at runtime, and Observer, where WeatherData notifies display boards when readings change. Command wraps actions as execute()/undo() objects for a programmable remote, Template Method fixes an algorithm skeleton in CaffeineBeverage.prepareRecipe(), and State moves GumballMachine conditionals into separate state classes.',
        'Right now the repo has folders set up for ten chapters (01 to 08, 10, and 11) plus CHEATSHEET.md for quick revision while I work through the book and fill in the Java examples.',
      ],
      code: [
        '01-strategy         Welcome to Design Patterns        [Strategy]',
        '02-observer         Keeping your Objects in the Know  [Observer]',
        '03-decorator        Decorating Objects                [Decorator]',
        '04-factory          Baking with OO Goodness           [Factory Method, Abstract Factory]',
        '05-singleton        One-of-a-Kind Objects             [Singleton]',
        '06-command          Encapsulating Invocation          [Command]',
        '07-adapter-facade   Being Adaptive                    [Adapter, Facade]',
        '08-template-method  Encapsulating Algorithms          [Template Method]',
        '10-state            The State of Things               [State]',
        '11-proxy            Controlling Object Access         [Proxy]',
      ].join('\n'),
    },
  ],
};

export default article;
