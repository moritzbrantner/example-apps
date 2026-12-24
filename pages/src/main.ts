import { apps, categoryLabels, filterApps, type ExampleApp } from './catalog';

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error('Missing required element: ' + selector);
  return element;
}

const appList = requiredElement<HTMLDivElement>('#app-list');
const filters = requiredElement<HTMLFormElement>('#filters');
const searchInput = requiredElement<HTMLInputElement>('#search');
const categorySelect = requiredElement<HTMLSelectElement>('#category');
const resultStatus = requiredElement<HTMLParagraphElement>('#result-status');

const initialParams = new URLSearchParams(window.location.search);
searchInput.value = initialParams.get('q') ?? '';
const requestedCategory = initialParams.get('category');
if (requestedCategory === 'everyday' || requestedCategory === 'fine-arts') {
  categorySelect.value = requestedCategory;
}

function createLink(label: string, href: string, accessibleName: string, className: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = href;
  link.className = className;
  link.setAttribute('aria-label', accessibleName);
  return link;
}

function createCard(app: ExampleApp): HTMLElement {
  const article = document.createElement('article');
  article.className = 'app-card';

  const preview = document.createElement('img');
  preview.className = 'app-preview';
  preview.src = './previews/' + app.slug + '.jpg';
  preview.alt = '';
  preview.width = 780;
  preview.height = 488;
  preview.loading = 'lazy';

  const body = document.createElement('div');
  body.className = 'app-body';

  const category = document.createElement('span');
  category.className = 'app-category';
  category.textContent = categoryLabels[app.category];

  const heading = document.createElement('h3');
  heading.textContent = app.name;

  const description = document.createElement('p');
  description.textContent = app.description;

  const actions = document.createElement('div');
  actions.className = 'app-actions';
  actions.append(
    createLink('Open app', './apps/' + app.slug + '/', 'Open ' + app.name, 'open-link'),
    createLink(
      'Source',
      'https://github.com/moritzbrantner/example-apps/tree/main/expo/' + app.slug,
      'Source code of ' + app.name,
      'source-link',
    ),
  );

  body.append(category, heading, description, actions);
  article.append(preview, body);
  return article;
}

function createEmptyState(): HTMLElement {
  const empty = document.createElement('div');
  empty.className = 'empty';

  const text = document.createElement('p');
  const query = searchInput.value.trim();
  const scope = categorySelect.value === 'all' ? '' : ' in ' + categorySelect.selectedOptions[0]?.textContent;
  text.textContent = query ? 'No app matches “' + query + '”' + scope + '.' : 'No apps' + scope + '.';

  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = 'Show all ' + apps.length + ' apps';
  reset.addEventListener('click', () => {
    searchInput.value = '';
    categorySelect.value = 'all';
    render();
    searchInput.focus();
  });

  empty.append(text, reset);
  return empty;
}

function syncUrl(query: string, category: string): void {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (category !== 'all') params.set('category', category);
  const suffix = params.size > 0 ? '?' + params.toString() : window.location.pathname;
  window.history.replaceState(null, '', suffix);
}

function render(): void {
  const query = searchInput.value.trim();
  const category = categorySelect.value;
  const visibleApps = filterApps(query, category);

  appList.replaceChildren(...(visibleApps.length > 0 ? visibleApps.map(createCard) : [createEmptyState()]));
  resultStatus.textContent =
    visibleApps.length === apps.length ? apps.length + ' apps' : visibleApps.length + ' of ' + apps.length + ' apps';
  syncUrl(query, category);
}

searchInput.addEventListener('input', render);
categorySelect.addEventListener('change', render);
filters.addEventListener('submit', (event) => event.preventDefault());
render();
