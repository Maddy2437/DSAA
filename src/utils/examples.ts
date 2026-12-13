export const examples = [
  {
    name: 'Two Sum',
    problem:
      'Given an array of integers nums and an integer target, return the indices of two distinct numbers that add up to target. Exactly one solution exists. Return the indices in any order.\n\nInput: nums = [2, 7, 11, 15], target = 9\nOutput: [0, 1]\nConstraints: 2 ≤ nums.length ≤ 10⁴, |nums[i]|, |target| ≤ 10⁹.',
  },
  {
    name: 'Maximum Subarray',
    problem:
      'Given a nonempty integer array nums, find the largest sum of a contiguous, nonempty subarray.\n\nInput: [-2, 1, -3, 4, -1, 2, 1, -5, 4]\nOutput: 6\nConstraints: 1 ≤ nums.length ≤ 10⁵, |nums[i]| ≤ 10⁴.',
  },
  {
    name: 'Binary Search',
    problem:
      'Given an ascending array nums of distinct integers and a target, return the zero-based index of the target, or -1 if it is absent. Aim for O(log n) time.\n\nInput: nums = [-1, 0, 3, 5, 9, 12], target = 9\nOutput: 4\nConstraints: 0 ≤ nums.length ≤ 10⁵.',
  },
  {
    name: 'Reverse Linked List',
    problem:
      'Given the head of a singly linked list with 0 to 5,000 nodes, reverse its links and return the new head.\n\nInput: 1 → 2 → 3 → 4 → null\nOutput: 4 → 3 → 2 → 1 → null',
  },
  {
    name: 'Tree Depth',
    problem:
      'Given the root of a binary tree with up to 10⁴ nodes, return the maximum number of nodes on any root-to-leaf path. The empty tree has depth zero.\n\nInput (level order): [3, 9, 20, null, null, 15, 7]\nOutput: 3',
  },
  {
    name: 'Shortest Path',
    problem:
      'Given an undirected, unweighted graph with n vertices numbered 0 to n-1 and m edges, find the fewest edges from vertex 0 to n-1, returning -1 if unreachable.\n\nInput: n = 5, edges = [[0,1],[1,2],[0,3],[3,4],[2,4]]\nOutput: 2\nConstraints: 1 ≤ n ≤ 10⁵, 0 ≤ m ≤ 2 × 10⁵.',
  },
  {
    name: 'Coin Change',
    problem:
      'Given positive integer coin denominations and a nonnegative amount, find the minimum number of coins needed to form that amount exactly. Each denomination can be reused. Return -1 if impossible.\n\nInput: coins = [1, 3, 4], amount = 6\nOutput: 2\nConstraints: up to 12 denominations, amount ≤ 10⁴.',
  },
]
