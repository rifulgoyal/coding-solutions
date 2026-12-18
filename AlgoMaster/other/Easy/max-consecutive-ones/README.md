# Max Consecutive Ones

> Automatically synced from AlgoMaster after an accepted submission.

## Problem metadata

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Problem ID** | `max-consecutive-ones` |
| **Difficulty** | Easy |
| **Main topic** | Other |
| **Phase** | PHASE 0: START HERE |
| **Category** | Not available |
| **Topics** | Not provided |
| **Company tags** | Not provided |
| **Frequency** | 4 |
| **Video explanation** | Available on AlgoMaster |
| **Original problem** | [Open original problem](https://leetcode.com/problems/max-consecutive-ones/description/) |
| **AlgoMaster page** | [Open problem](https://algomaster.io/learn/dsa/max-consecutive-ones) |

## Problem description

Max Consecutive Ones
Solved
easy
Topics
Companies

Given a binary array nums, return the maximum number of consecutive 1's in the array.

Example 1:
Input
nums
=
[1,1,0,1,1,1]
1
0
1
1
0
2
1
3
1
4
1
5
Output
3
3
Example 2:
Input
nums
=
[1,0,1,1,0,1]
1
0
0
1
1
2
1
3
0
4
1
5
Output
2
2
Constraints:
1 <= nums.length <= 105
nums[i] is either 0 or 1.
Try it Yourself
Python
00:00
Solution 1
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
class Solution:
    def findMaxConsecutiveOnes(self, nums: List[int]) -> int:
        
        longest = 0
        curr_stk = 0
        for i in nums:
            if i == 1:
                curr_stk += 1
            else:
                if curr_stk > longest:
                    longest = curr_stk
                curr_stk = 0
        if curr_stk > longest:
            longest = curr_stk
        return longest
Test Cases
Output
Accepted
Feedback
Submissions
Evaluate
Run
Submit
Accepted
100/100 passed
17.34ms
13.1 MB
Hints
1
Hint 1
2
Hint 2
3
Hint 3
0:00 / 5:43
1.00x
Auto
Max Consecutive Ones
Understanding the Problem

We have an array that only contains 0's and 1's, and we need to find the longest run of consecutive 1's. It is like counting the longest winning streak in a series of games where 1 means a win and 0 means a loss.

As we scan through the array, we maintain a running count of consecutive 1's. Every time we reach a 0, the streak breaks and the count resets. At each step, we record the largest count seen so far. The difficulty here is not the algorithm but implementing the scan without off-by-one errors.

Key Constraints:
1 <= nums.length <= 10^5 → With n up to 100,000, we need O(n) or O(n log n). An O(n^2) approach (checking every subarray) would be 10 billion operations, which is too slow.
nums[i] is either 0 or 1 → This is a binary array. We don't need to worry about negative numbers, large values, or any other edge cases related to element values. The only two states are "part of a streak" or "streak breaker."
Approach 1: Brute Force (Check All Subarrays)
Intuition

For every position in the array, count how long the run of consecutive 1's starting at that position is. The answer is the maximum of those counts across all starting positions. Pick a starting index, count how many 1's follow in a row, record that length, move to the next starting index, and repeat.

Algorithm
Initialize maxCount = 0 to track the best streak found.
For each index i from 0 to n - 1:
If nums[i] is 1, start counting consecutive 1's from index i.
Use an inner loop starting at i, incrementing a counter while elements are 1.
Update maxCount with the streak length if it's larger.
Return maxCount.
Visualization and Code
Brute Force
Single Pass
Input
0
1
2
3
4
5
1
1
0
1
1
1
COUNT
0
MAX
0
READS
0
try every index as the start
of a run of ones
algomaster.io
Step:Start: try every index as the start of a run of ones
0 / 38
1x
Python
1
2
3
4
5
6
7
8
9
10
11
12
13
14
def findMaxConsecutiveOnes(nums: List[int]) -> int:
    max_count = 0
    for i in range(len(nums)):
        count = 0
        # Count consecutive 1's starting at i
        for j in range(i, len(nums)):
            if nums[j] == 1:
                count += 1
            else:
                break
        max_count = max(max_count, count)
    return max_count
COMPLEXITY ANALYSIS
Time Complexity: O(n^2). For each starting index, we potentially scan the rest of the array. In the worst case (all 1's), the inner loop runs n, n-1, n-2, ... times, which sums to O(n^2).
Space Complexity: O(1). Only a few integer variables are used. No extra data structures.

The brute force recounts the same 1's from every starting position inside a run. A single pass that keeps a running count, growing it on each 1 and resetting it on each 0, avoids that repeated work.

Approach 2: Single Pass (Running Counter)
Intuition

There is no need to restart counting from each position. Walk through the array once, keeping a running counter. On a 1, increment the counter. On a 0, the streak is broken, so reset the counter to 0. After each element, compare the current streak against the longest seen so far.

Correctness

The counter maintains an invariant: count always holds the length of the run of 1's ending at the current position. On a 1 the run extends by one; on a 0 no run ends here, so the count drops to 0. Every maximal run of 1's ends at some index, and at that index count equals the full run length. Updating maxCount after every element therefore compares against each run's true length, including a run in the middle of the array that a later 0 breaks.

This is a simplified Kadane's algorithm. Kadane's tracks the best subarray sum ending at each position; here we track the longest run of 1's ending at each position. Both maintain a local running value, reset it at the right moment, and keep the global best.

Algorithm
Initialize maxCount = 0 and count = 0.
Iterate through each element in nums.
If the element is 1, increment count.
If the element is 0, reset count to 0.
After each element, update maxCount = max(maxCount, count).
Return maxCount.
Visualization and Code
Loading animation...
Java
public int findMaxConsecutiveOnes(int[] nums) {
    int maxCount = 0;
    int count = 0;

    for (int num : nums) {
        if (num == 1) {
            count++;
        } else {
            count = 0;
        }
        maxCount = Math.max(maxCount, count);
    }

    return maxCount;
}
COMPLEXITY ANALYSIS
Time Complexity: O(n). We visit each element exactly once. The work per element is O(1): one comparison, one increment or reset, and one max update.
Space Complexity: O(1). Only two integer variables (count and maxCount). No extra data structures regardless of input size.

## Examples and Constraints

Example 1:
Input
nums
=
[1,1,0,1,1,1]
1
0
1
1
0
2
1
3
1
4
1
5
Output
3
3
Example 2:
Input
nums
=
[1,0,1,1,0,1]
1
0
0
1
1
2
1
3
0
4
1
5
Output
2
2
Constraints:
1 <= nums.length <= 105
nums[i] is either 0 or 1.
Try it Yourself
Python
00:00
Solution 1
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
class Solution:
    def findMaxConsecutiveOnes(self, nums: List[int]) -> int:
        
        longest = 0
        curr_stk = 0
        for i in nums:
            if i == 1:
                curr_stk += 1
            else:
                if curr_stk > longest:
                    longest = curr_stk
                curr_stk = 0
        if curr_stk > longest:
            longest = curr_stk
        return longest
Test Cases
Output
Accepted
Feedback
Submissions
Evaluate
Run
Submit
Accepted
100/100 passed
17.34ms
13.1 MB
Hints
1
Hint 1
2
Hint 2
3
Hint 3
0:00 / 5:43
1.00x
Auto
Max Consecutive Ones
Understanding the Problem

We have an array that only contains 0's and 1's, and we need to find the longest run of consecutive 1's. It is like counting the longest winning streak in a series of games where 1 means a win and 0 means a loss.

As we scan through the array, we maintain a running count of consecutive 1's. Every time we reach a 0, the streak breaks and the count resets. At each step, we record the largest count seen so far. The difficulty here is not the algorithm but implementing the scan without off-by-one errors.

Key Constraints:
1 <= nums.length <= 10^5 → With n up to 100,000, we need O(n) or O(n log n). An O(n^2) approach (checking every subarray) would be 10 billion operations, which is too slow.
nums[i] is either 0 or 1 → This is a binary array. We don't need to worry about negative numbers, large values, or any other edge cases related to element values. The only two states are "part of a streak" or "streak breaker."
Approach 1: Brute Force (Check All Subarrays)
Intuition

For every position in the array, count how long the run of consecutive 1's starting at that position is. The answer is the maximum of those counts across all starting positions. Pick a starting index, count how many 1's follow in a row, record that length, move to the next starting index, and repeat.

Algorithm
Initialize maxCount = 0 to track the best streak found.
For each index i from 0 to n - 1:
If nums[i] is 1, start counting consecutive 1's from index i.
Use an inner loop starting at i, incrementing a counter while elements are 1.
Update maxCount with the streak length if it's larger.
Return maxCount.
Visualization and Code
Brute Force
Single Pass
Input
0
1
2
3
4
5
1
1
0
1
1
1
COUNT
0
MAX
0
READS
0
try every index as the start
of a run of ones
algomaster.io
Step:Start: try every index as the start of a run of ones
0 / 38
1x
Python
1
2
3
4
5
6
7
8
9
10
11
12
13
14
def findMaxConsecutiveOnes(nums: List[int]) -> int:
    max_count = 0
    for i in range(len(nums)):
        count = 0
        # Count consecutive 1's starting at i
        for j in range(i, len(nums)):
            if nums[j] == 1:
                count += 1
            else:
                break
        max_count = max(max_count, count)
    return max_count
COMPLEXITY ANALYSIS
Time Complexity: O(n^2). For each starting index, we potentially scan the rest of the array. In the worst case (all 1's), the inner loop runs n, n-1, n-2, ... times, which sums to O(n^2).
Space Complexity: O(1). Only a few integer variables are used. No extra data structures.

The brute force recounts the same 1's from every starting position inside a run. A single pass that keeps a running count, growing it on each 1 and resetting it on each 0, avoids that repeated work.

Approach 2: Single Pass (Running Counter)
Intuition

There is no need to restart counting from each position. Walk through the array once, keeping a running counter. On a 1, increment the counter. On a 0, the streak is broken, so reset the counter to 0. After each element, compare the current streak against the longest seen so far.

Correctness

The counter maintains an invariant: count always holds the length of the run of 1's ending at the current position. On a 1 the run extends by one; on a 0 no run ends here, so the count drops to 0. Every maximal run of 1's ends at some index, and at that index count equals the full run length. Updating maxCount after every element therefore compares against each run's true length, including a run in the middle of the array that a later 0 breaks.

This is a simplified Kadane's algorithm. Kadane's tracks the best subarray sum ending at each position; here we track the longest run of 1's ending at each position. Both maintain a local running value, reset it at the right moment, and keep the global best.

Algorithm
Initialize maxCount = 0 and count = 0.
Iterate through each element in nums.
If the element is 1, increment count.
If the element is 0, reset count to 0.
After each element, update maxCount = max(maxCount, count).
Return maxCount.
Visualization and Code
Loading animation...
Java
public int findMaxConsecutiveOnes(int[] nums) {
    int maxCount = 0;
    int count = 0;

    for (int num : nums) {
        if (num == 1) {
            count++;
        } else {
            count = 0;
        }
        maxCount = Math.max(maxCount, count);
    }

    return maxCount;
}
COMPLEXITY ANALYSIS
Time Complexity: O(n). We visit each element exactly once. The work per element is O(1): one comparison, one increment or reset, and one max update.
Space Complexity: O(1). Only two integer variables (count and maxCount). No extra data structures regardless of input size.

## Latest accepted submission

| Metric | Value |
|---|---|
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 100/100 |
| **Failed tests** | 0 |
| **Runtime** | 17.34 ms |
| **Memory** | 13.09 MB |
| **Last synced** | 2026-12-18 |

Solution file: [`solution.py`](./solution.py)

---

*Synced by Push-code-Solutions.*
