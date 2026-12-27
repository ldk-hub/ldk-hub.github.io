import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/prose.css';
import '../styles/portfolio.css';

import { initTheme } from './theme.js';
import { initMobileNav } from './nav.js';
import { initCmdk } from './cmdk.js';
import { initHomeFilters } from './home.js';
import { initPostFeatures } from './post.js';
import { initPortfolio } from './portfolio.js';

initTheme();
initMobileNav();
initCmdk();
initHomeFilters();
initPostFeatures();
initPortfolio();
