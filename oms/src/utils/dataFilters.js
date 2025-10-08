/**
 * Advanced Data Filtering Utilities for Department Isolation
 * Provides complex filtering, sorting, and aggregation functions
 */

import { filterDataByDepartment, validateDepartmentAccess } from './departmentIsolation';

/**
 * Advanced filtering function with multiple criteria
 * @param {Array} data - Array of data objects to filter
 * @param {Object} filters - Filter criteria object
 * @param {Object} options - Additional options
 * @returns {Array} Filtered data array
 */
export const advancedFilter = (data, filters = {}, options = {}) => {
  if (!Array.isArray(data)) return [];

  let filteredData = [...data];

  // Apply department filtering first
  if (options.enforceDepartmentIsolation !== false) {
    filteredData = filterDataByDepartment(filteredData, options);
  }

  // Apply text search across multiple fields
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filteredData = filteredData.filter(item => {
      const searchFields = options.searchFields || [
        'title', 'name', 'description', 'content', 'notes',
        'firstName', 'lastName', 'email', 'phone'
      ];

      return searchFields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(searchTerm);
      });
    });
  }

  // Apply exact match filters
  Object.entries(filters).forEach(([key, value]) => {
    if (key === 'search' || value === undefined || value === null || value === '') return;

    if (Array.isArray(value)) {
      // Handle array values (IN clause)
      filteredData = filteredData.filter(item => value.includes(item[key]));
    } else if (typeof value === 'object' && value.from !== undefined && value.to !== undefined) {
      // Handle range filters
      const itemValue = item[key];
      if (itemValue !== undefined) {
        const numValue = Number(itemValue);
        if (!isNaN(numValue)) {
          filteredData = filteredData.filter(item =>
            numValue >= value.from && numValue <= value.to
          );
        }
      }
    } else {
      // Handle exact match
      filteredData = filteredData.filter(item => item[key] === value);
    }
  });

  return filteredData;
};

/**
 * Sort data with multiple sort criteria
 * @param {Array} data - Array of data objects to sort
 * @param {Array} sortCriteria - Array of sort criteria objects
 * @returns {Array} Sorted data array
 */
export const multiSort = (data, sortCriteria = []) => {
  if (!Array.isArray(data) || sortCriteria.length === 0) return data;

  return [...data].sort((a, b) => {
    for (const criteria of sortCriteria) {
      const { field, order = 'asc' } = criteria;
      const aValue = a[field];
      const bValue = b[field];

      let comparison = 0;

      // Handle different data types
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue, undefined, { numeric: true, sensitivity: 'base' });
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else {
        // Convert to string for comparison
        comparison = String(aValue).localeCompare(String(bValue));
      }

      if (comparison !== 0) {
        return order === 'desc' ? -comparison : comparison;
      }
    }
    return 0;
  });
};

/**
 * Group data by specified field(s)
 * @param {Array} data - Array of data objects to group
 * @param {string|Array|Function} groupBy - Field name(s) or function to group by
 * @param {Object} options - Grouping options
 * @returns {Object} Grouped data object
 */
export const groupBy = (data, groupBy, options = {}) => {
  if (!Array.isArray(data)) return {};

  const { departmentFilter = true, collectStats = false } = options;

  // Apply department filtering if enabled
  let filteredData = data;
  if (departmentFilter) {
    filteredData = filterDataByDepartment(data, options);
  }

  const groups = {};

  filteredData.forEach(item => {
    let key;

    if (typeof groupBy === 'function') {
      key = groupBy(item);
    } else if (Array.isArray(groupBy)) {
      key = groupBy.map(field => item[field]).join('::');
    } else {
      key = item[groupBy];
    }

    if (key === undefined || key === null) {
      key = 'undefined';
    }

    if (!groups[key]) {
      groups[key] = {
        items: [],
        count: 0,
        key: key
      };
    }

    groups[key].items.push(item);
    groups[key].count++;

    // Collect additional statistics if requested
    if (collectStats) {
      if (!groups[key].stats) {
        groups[key].stats = {};
      }

      // Calculate basic statistics for numeric fields
      Object.keys(item).forEach(field => {
        if (typeof item[field] === 'number') {
          if (!groups[key].stats[field]) {
            groups[key].stats[field] = {
              sum: 0,
              count: 0,
              min: item[field],
              max: item[field]
            };
          }

          groups[key].stats[field].sum += item[field];
          groups[key].stats[field].count++;
          groups[key].stats[field].min = Math.min(groups[key].stats[field].min, item[field]);
          groups[key].stats[field].max = Math.max(groups[key].stats[field].max, item[field]);
          groups[key].stats[field].avg = groups[key].stats[field].sum / groups[key].stats[field].count;
        }
      });
    }
  });

  return groups;
};

/**
 * Paginate data with department isolation
 * @param {Array} data - Array of data objects to paginate
 * @param {Object} pagination - Pagination options
 * @param {Object} options - Additional options
 * @returns {Object} Paginated data with metadata
 */
export const paginateData = (data, pagination = {}, options = {}) => {
  const {
    page = 1,
    limit = 10,
    includeTotal = true,
    includePages = true
  } = pagination;

  if (!Array.isArray(data)) {
    return {
      items: [],
      currentPage: page,
      totalCount: 0,
      totalPages: 0,
      hasMore: false
    };
  }

  // Apply department filtering
  let filteredData = filterDataByDepartment(data, options);

  // Apply additional filters if provided
  if (options.filters) {
    filteredData = advancedFilter(filteredData, options.filters, options);
  }

  // Apply sorting if provided
  if (options.sort) {
    filteredData = multiSort(filteredData, options.sort);
  }

  const totalCount = filteredData.length;
  const totalPages = includePages ? Math.ceil(totalCount / limit) : 0;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const items = filteredData.slice(startIndex, endIndex);
  const hasMore = endIndex < totalCount;

  return {
    items,
    currentPage: page,
    totalCount,
    totalPages,
    hasMore,
    limit,
    startIndex,
    endIndex
  };
};

/**
 * Aggregate data with department isolation
 * @param {Array} data - Array of data objects to aggregate
 * @param {Object} aggregation - Aggregation options
 * @param {Object} options - Additional options
 * @returns {Object} Aggregated results
 */
export const aggregateData = (data, aggregation = {}, options = {}) => {
  if (!Array.isArray(data)) return {};

  // Apply department filtering
  const filteredData = filterDataByDepartment(data, options);

  const { groupBy: groupField, metrics = [] } = aggregation;
  const results = {};

  if (!groupField) {
    // Global aggregation
    const globalResults = {};

    metrics.forEach(metric => {
      const { field, operation = 'count', alias } = metric;
      const key = alias || `${operation}_${field}`;

      switch (operation) {
        case 'count':
          globalResults[key] = filteredData.length;
          break;
        case 'sum':
          globalResults[key] = filteredData.reduce((sum, item) => sum + (Number(item[field]) || 0), 0);
          break;
        case 'avg':
          const values = filteredData.map(item => Number(item[field])).filter(val => !isNaN(val));
          globalResults[key] = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
          break;
        case 'min':
          const minValues = filteredData.map(item => Number(item[field])).filter(val => !isNaN(val));
          globalResults[key] = minValues.length > 0 ? Math.min(...minValues) : null;
          break;
        case 'max':
          const maxValues = filteredData.map(item => Number(item[field])).filter(val => !isNaN(val));
          globalResults[key] = maxValues.length > 0 ? Math.max(...maxValues) : null;
          break;
        default:
          globalResults[key] = null;
      }
    });

    return globalResults;
  }

  // Grouped aggregation
  const groups = groupBy(filteredData, groupField, { collectStats: false });

  Object.entries(groups).forEach(([groupKey, group]) => {
    results[groupKey] = {
      count: group.count,
      items: group.items
    };

    metrics.forEach(metric => {
      const { field, operation = 'count', alias } = metric;
      const key = alias || `${operation}_${field}`;

      switch (operation) {
        case 'count':
          results[groupKey][key] = group.items.length;
          break;
        case 'sum':
          results[groupKey][key] = group.items.reduce((sum, item) => sum + (Number(item[field]) || 0), 0);
          break;
        case 'avg':
          const values = group.items.map(item => Number(item[field])).filter(val => !isNaN(val));
          results[groupKey][key] = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
          break;
        case 'min':
          const minValues = group.items.map(item => Number(item[field])).filter(val => !isNaN(val));
          results[groupKey][key] = minValues.length > 0 ? Math.min(...minValues) : null;
          break;
        case 'max':
          const maxValues = group.items.map(item => Number(item[field])).filter(val => !isNaN(val));
          results[groupKey][key] = maxValues.length > 0 ? Math.max(...maxValues) : null;
          break;
        default:
          results[groupKey][key] = null;
      }
    });
  });

  return results;
};

/**
 * Search data with fuzzy matching and department isolation
 * @param {Array} data - Array of data objects to search
 * @param {string} query - Search query
 * @param {Object} options - Search options
 * @returns {Array} Search results with relevance scores
 */
export const fuzzySearch = (data, query, options = {}) => {
  if (!query || !Array.isArray(data)) return [];

  const {
    searchFields = ['title', 'name', 'description', 'content'],
    threshold = 0.3,
    limit = 50,
    departmentFilter = true
  } = options;

  // Apply department filtering
  let filteredData = data;
  if (departmentFilter) {
    filteredData = filterDataByDepartment(data, options);
  }

  const queryLower = query.toLowerCase();
  const results = [];

  filteredData.forEach(item => {
    let bestScore = 0;
    let bestMatch = '';

    searchFields.forEach(field => {
      const value = item[field];
      if (!value) return;

      const valueLower = value.toString().toLowerCase();

      // Exact match gets highest score
      if (valueLower === queryLower) {
        bestScore = 1.0;
        bestMatch = value;
      }
      // Starts with query
      else if (valueLower.startsWith(queryLower)) {
        bestScore = Math.max(bestScore, 0.9);
        bestMatch = value;
      }
      // Contains query
      else if (valueLower.includes(queryLower)) {
        const score = queryLower.length / valueLower.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = value;
        }
      }
      // Fuzzy matching using Levenshtein distance approximation
      else {
        const fuzzyScore = calculateFuzzyScore(queryLower, valueLower);
        if (fuzzyScore > bestScore && fuzzyScore >= threshold) {
          bestScore = fuzzyScore;
          bestMatch = value;
        }
      }
    });

    if (bestScore >= threshold) {
      results.push({
        item,
        score: bestScore,
        matchedField: bestMatch
      });
    }
  });

  // Sort by relevance score and limit results
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(result => result.item);
};

/**
 * Calculate fuzzy match score using simple algorithm
 * @param {string} query - Search query
 * @param {string} target - Target string to match against
 * @returns {number} Match score between 0 and 1
 */
const calculateFuzzyScore = (query, target) => {
  if (query.length === 0) return 0;
  if (target.length === 0) return 0;

  const queryChars = query.split('');
  const targetChars = target.split('');

  let matches = 0;
  let queryIndex = 0;

  // Simple character-by-character matching
  for (let i = 0; i < targetChars.length && queryIndex < queryChars.length; i++) {
    if (targetChars[i] === queryChars[queryIndex]) {
      matches++;
      queryIndex++;
    }
  }

  return matches / query.length;
};

export default {
  advancedFilter,
  multiSort,
  groupBy,
  paginateData,
  aggregateData,
  fuzzySearch
};