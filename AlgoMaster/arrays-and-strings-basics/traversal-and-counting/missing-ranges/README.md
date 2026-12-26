<div align="center">

# Missing Ranges

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/missing-ranges) [![LeetCode](https://img.shields.io/badge/LeetCode-Original%20problem-111827?style=for-the-badge&logo=leetcode&logoColor=white)](https://leetcode.com/problems/missing-ranges/description/)

</div>

## 📝 Problem statement

The empty-array case falls out of the same rule without special handling. When `nums` is empty, the loop runs once with `prev = lower - 1` and `curr = upper + 1`. The check `curr - prev > 1` becomes `(upper + 1) - (lower - 1) > 1`, which simplifies to `upper >= lower`. That always holds given the constraints, so the single range `[lower, upper]` is added, exactly the expected output for an empty array.

## 💻 Accepted solution

**python**

```python
class Solution:
    def findMissingRanges(self, nums: List[int], lower: int, upper: int) -> List[List[int]]:
        def ran(a,b):
            return [a+1,b-1]
        res = [] # Result array

        if nums == []: # Empty array check 
            res.append([lower,upper])
            return res

        if lower < nums[0]: # Lower boundary check
            res.append([lower,nums[0]-1])
        
        for i in range(len(nums)-1): # In between gaps
            if not nums[i+1]-nums[i] == 1:
                res.append(ran(nums[i],nums[i+1]))

        if nums[-1] < upper: # Upper boundary check
            res.append([nums[-1]+1,upper])
        
        return res
```

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
- [`solution_1.py`](./solution_1.py)
- [`solution.py`](./solution.py)
<!-- SOLUTION-FILES:END -->

<details>
<summary>📋 Problem and submission metadata</summary>

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Platform problem ID** | missing-ranges |
| **Canonical problem ID** | missing-ranges |
| **Difficulty** | Easy |
| **Main topic** | Arrays and Strings Basics |
| **Subtopic** | Traversal and Counting |
| **Phase** | Phase 1: Array and String Patterns |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Frequency** | 3 |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/missing-ranges |
| **Original problem** | https://leetcode.com/problems/missing-ranges/description/ |
| **Language** | python |
| **Approach** | improved code quality |
| **Verdict** | Accepted |
| **Tests passed** | 100/100 |
| **Failed tests** | 0 |
| **Runtime** | 67.95 ms |
| **Memory** | 15.57 MB |
| **Last synced** | 2026-12-26 |

</details>

---
*Automatically synced by Code-push.*
