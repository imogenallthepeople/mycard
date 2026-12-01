import receipt from './receipt/receipt.js';
import library from './library-card/library-card.js';
import terminal from './terminal/terminal.js';
import ticket from './ticket/ticket.js';
import mixtape from './mixtape/mixtape.js';

// Order here is the order in the template picker.
export const TEMPLATES = { receipt, library, terminal, ticket, mixtape };
export const getTemplate = (id) => TEMPLATES[id] || receipt;
