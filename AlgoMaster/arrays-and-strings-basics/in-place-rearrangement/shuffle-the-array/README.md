<div align="center">

# Shuffle the Array

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/shuffle-the-array) [![LeetCode](https://img.shields.io/badge/LeetCode-Original%20problem-111827?style=for-the-badge&logo=leetcode&logoColor=white)](https://leetcode.com/problems/shuffle-the-array/description/)

</div>

## 📝 Problem statement

Given the array `nums` consisting of `2n` elements in the form `[x1, x2, ..., xn, y1, y2, ..., yn]`.

Return the array in the form `[x1, y1, x2, y2, ..., xn, yn]`.

### **Example 1:**

Inputnums=[2,5,1,3,4,7]

2

0

5

1

1

2

3

3

4

4

7

5

Inputn=3

3

Output[2,3,5,4,1,7]

2

0

3

1

5

2

4

3

1

4

7

5

### **Example 2:**

Inputnums=[1,2,3,4,4,3,2,1]

1

0

2

1

3

2

4

3

4

4

3

5

2

6

1

7

Inputn=4

4

Output[1,4,2,3,3,2,4,1]

1

0

4

1

2

2

3

3

3

4

2

5

4

6

1

7

### **Example 3:**

Inputnums=[1,1,2,2]

1

0

1

1

2

2

2

3

Inputn=2

2

Output[1,2,1,2]

1

0

2

1

1

2

2

3

### **Constraints:**

- `1 <= n <= 500`
- `nums.length == 2n`
- `1 <= nums[i] <= 10^3`

## 💻 Accepted solution

**python**

```python
class Solution:
    def shuffle(self, nums: List[int], n: int) -> List[int]:
        result = []
        for i in range(n):
            result.append(nums[i])
            result.append(nums[n+i])
        return result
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
| **Platform problem ID** | shuffle-the-array |
| **Canonical problem ID** | shuffle-the-array |
| **Difficulty** | Easy |
| **Main topic** | Arrays and Strings Basics |
| **Subtopic** | In-place Rearrangement |
| **Phase** | Phase 1: Array and String Patterns |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Frequency** | 4 |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/shuffle-the-array |
| **Original problem** | https://leetcode.com/problems/shuffle-the-array/description/ |
| **Language** | python |
| **Approach** | New Approach |
| **Verdict** | Accepted |
| **Tests passed** | 100/100 |
| **Failed tests** | 0 |
| **Runtime** | 42.15 ms |
| **Memory** | 14.06 MB |
| **Last synced** | 2026-12-27 |

</details>

---
*Automatically synced by Code-push.*
