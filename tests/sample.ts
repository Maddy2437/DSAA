// An isolated rendering/validation fixture, never imported by the app.
import type { Analysis, Approach, Generation, Solution } from '../shared/contracts'

export const analysis: Analysis = {
  isProblem: true,
  clarification: '',
  title: 'Binary Search',
  requirements: 'Locate the target in a sorted array.',
  inputs: 'Sorted array and target',
  outputs: 'Index or -1',
  constraints: 'Distinct entries',
  observations: ['Discard the half on the wrong side of the midpoint.'],
  expectedComplexity: '$O(\\log n)$',
  edgeCases: ['Empty input'],
  searchQuery: null,
}
export const approach: Approach = {
  name: 'Halve the search interval',
  tier: 'Optimal Approach',
  intuition: 'In `[1, 4, 7]`, the midpoint is 4. If we want 7, all smaller entries can be skipped.',
  reasoning: 'The target, if present, stays within the remaining interval.',
  steps: [
    'Start with the entire array.',
    'Compare the midpoint and discard a half until found or empty.',
  ],
  lines: [
    { code: '#include <vector>', explanation: 'Include the vector container.' },
    {
      code: 'int find(const std::vector<int>& a, int x) {',
      explanation: 'Read the array without copying it.',
    },
    { code: '    int l = 0, r = int(a.size()) - 1;', explanation: 'Set both inclusive bounds.' },
    { code: '    while (l <= r) {', explanation: 'Continue while a candidate remains.' },
    {
      code: '        int m = l + (r - l) / 2;',
      explanation: 'Compute the midpoint without adding the endpoints.',
    },
    { code: '        if (a[m] == x) return m;', explanation: 'Return the index of the match.' },
    { code: '        if (a[m] < x) l = m + 1;', explanation: 'Discard the left half.' },
    { code: '        else r = m - 1;', explanation: 'Otherwise discard the right half.' },
    { code: '    }', explanation: 'Repeat for the smaller interval.' },
    { code: '    return -1;', explanation: 'Signal that no candidate remains.' },
    { code: '}', explanation: 'End the function.' },
  ],
  dryRun: {
    input: '[1, 4, 7], x = 7',
    steps: ['m = 1, so l becomes 2.', 'm = 2 is a match.'],
    output: '2',
  },
  time: 'O(\\log n)',
  space: 'O(1)',
  timeReason: 'Each step halves the remaining n elements.',
  spaceReason: 'Only indices are stored.',
  edgeCases: ['An empty array starts with r = -1 and returns -1.'],
  tradeoff: 'Requires sorted input.',
}
export const generation: Generation = {
  approaches: [approach],
  comparison: 'Linear scanning also works on unsorted input.',
  constraintNotes: 'Assume random access.',
}
export const solution: Solution = {
  analysis,
  language: 'C++',
  ...generation,
  sources: [],
  research: 'skipped',
  verification: 'unverified',
}
