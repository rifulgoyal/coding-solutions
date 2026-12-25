<div align="center">

# Third Maximum Number

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/third-maximum-number) [![LeetCode](https://img.shields.io/badge/LeetCode-Original%20problem-111827?style=for-the-badge&logo=leetcode&logoColor=white)](https://leetcode.com/problems/third-maximum-number/description/)

</div>

## 📝 Problem statement

Given an integer array `nums`, return the **third distinct maximum** number in this array. If the third maximum does not exist, return the **maximum** number.

### **Example 1:**

Inputnums=[3,2,1]

3

0

2

1

1

2

Output1

1

### **Example 2:**

Inputnums=[1,2]

1

0

2

1

Output2

2

### **Example 3:**

Inputnums=[2,2,3,1]

2

0

2

1

3

2

1

3

Output1

1

### **Constraints:**

- `1 <= nums.length <= 10^4`
- `-2^31 <= nums[i] <= 2^31 - 1`

**Follow up:** Can you find it in O(n) time?

## 💻 Accepted solution

**python**

```python
class Solution:
    def thirdMax(self, nums: List[int]) -> int:
        distinct = []
        for i in nums:
            if not i in distinct:
                distinct.append(i)
        
        if len(distinct) >= 3:
            distinct.sort(reverse=True)
            return distinct[2]
        else:
            distinct.sort()
            return distinct[-1]
```

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
- [`solution.py`](./solution.py)
<!-- SOLUTION-FILES:END -->

<details>
<summary>📋 Problem and submission metadata</summary>

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Platform problem ID** | third-maximum-number |
| **Canonical problem ID** | third-maximum-number |
| **Difficulty** | Easy |
| **Main topic** | Arrays and Strings Basics |
| **Subtopic** | Traversal and Counting |
| **Phase** | Phase 1: Array and String Patterns |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Frequency** | 3 |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/third-maximum-number |
| **Original problem** | https://leetcode.com/problems/third-maximum-number/description/ |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 5/5 |
| **Failed tests** | 0 |
| **Runtime** | 0.15 ms |
| **Memory** | 12.84 MB |
| **Last synced** | 2026-12-25 |

</details>

---
*Automatically synced by Code-push.*
