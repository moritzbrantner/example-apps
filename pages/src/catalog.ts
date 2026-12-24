export type AppCategory = 'everyday' | 'fine-arts';

export interface ExampleApp {
  slug: string;
  name: string;
  description: string;
  category: AppCategory;
}

export const categoryLabels: Record<AppCategory, string> = {
  everyday: 'Everyday',
  'fine-arts': 'Fine arts',
};

export const apps: readonly ExampleApp[] = [
  { slug: 'books', name: 'Books', description: 'Keep a list of the books you have read, with notes and reviews. Scan or type an ISBN to look the book up at Open Library.', category: 'everyday' },
  { slug: 'borrowed', name: 'Borrowed & Lent', description: 'Write down what you lent or borrowed, who has it, and when it is due back.', category: 'everyday' },
  { slug: 'chores', name: 'Shared Chores', description: 'Plan repeating household chores and rotate them between the people you live with.', category: 'everyday' },
  { slug: 'church-documents', name: 'Church Documents', description: 'Search council documents and encyclicals, bookmark them, and mark what you have read.', category: 'everyday' },
  { slug: 'contractions', name: 'Contraction Timer', description: 'Time contractions with one large button and see their average length and interval.', category: 'everyday' },
  { slug: 'converter', name: 'Unit Converter', description: 'Convert length, mass, temperature, volume and speed.', category: 'everyday' },
  { slug: 'documents', name: 'Household Documents', description: 'List receipts, warranties, manuals and contracts so you can find them again.', category: 'everyday' },
  { slug: 'events', name: 'Event Workboard', description: 'Plan an event: who is invited, who brings what, and who sets up and cleans up.', category: 'everyday' },
  { slug: 'gifts', name: 'Gift Tracker', description: 'Remember which gifts you received, gave, and plan to give.', category: 'everyday' },
  { slug: 'habits', name: 'Habits', description: 'Check off habits against a weekly target. It does not count streaks.', category: 'everyday' },
  { slug: 'inventory', name: 'Household Inventory', description: 'Record what you have at home, how much is left, and where it is stored. Items can be added by barcode.', category: 'everyday' },
  { slug: 'maintenance', name: 'Home Maintenance', description: 'Record when things at home were last serviced and see what is due next.', category: 'everyday' },
  { slug: 'meetings', name: 'Meeting Planner', description: 'Try a sample group meeting: vote on dates, see what to bring, and see who drives whom.', category: 'everyday' },
  { slug: 'money', name: 'Money', description: 'Note income and expenses in euros and see your balance for the month.', category: 'everyday' },
  { slug: 'gregorian-chant', name: 'Gregorian Chant', description: 'Read chants with their Latin text and square-note scores.', category: 'fine-arts' },
  { slug: 'music-practice', name: 'Music Practice', description: 'Time your practice, write down what you worked on, and record takes.', category: 'fine-arts' },
  { slug: 'sketchbook', name: 'Sketchbook', description: 'Draw freehand with different colors and brush widths, with undo and redo.', category: 'fine-arts' },
] as const;

/** Every word of the query has to occur somewhere in the name, description or category. */
export function filterApps(query: string, category: string): ExampleApp[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return apps.filter((app) => {
    if (category !== 'all' && app.category !== category) return false;
    const text = [app.name, app.description, categoryLabels[app.category]].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
