import { measurementId } from './analytics-config.js';
import { initializeAnalytics } from './analytics.js';

initializeAnalytics({ measurementId, window, document });
