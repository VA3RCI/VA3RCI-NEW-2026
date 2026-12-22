export interface QslEntry {
  id: string;
  callSign: string;
  name?: string;
  location?: string;
  rst?: string;
  date: string;
  comment: string;
}

/**
 * Approved QSL Wall entries displayed publicly to all visitors on VA3RCI.org.
 * Submissions emailed to va3rci@rogers.com are reviewed before being added here
 * so no spam or unwanted comments ever appear automatically on the site.
 *
 * Example entry:
 * {
 *   id: '2026-12-22-va3xyz',
 *   callSign: 'VA3XYZ',
 *   name: 'Alex',
 *   location: 'Toronto, ON · FN03',
 *   rst: '59',
 *   date: 'Dec 22, 2026',
 *   comment: 'Great audio on the 444.800 repeater! 73s.',
 * }
 */
export const APPROVED_QSL_ENTRIES: QslEntry[] = [];
