import receipt from './receipt/receipt.js';
import library from './library-card/library-card.js';
import terminal from './terminal/terminal.js';
import ticket from './ticket/ticket.js';

// Order here is the order in the template picker.
export const TEMPLATES = { receipt, library, terminal, ticket };
export const getTemplate = (id) => TEMPLATES[id] || receipt;
