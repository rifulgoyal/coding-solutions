<div align="center">

# Print Numbers from 1 to N \| DSA

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/print-1-to-n) 

</div>

## 📝 Problem statement

Given an integer `n`, return an array of the integers from 1 to `n` in increasing order.

The first element of the array is `1`, the last element is `n`, and every integer in between appears exactly once.

### **Example 1:**

**Input:** n = 5

**Output:** [1,2,3,4,5]

### **Example 2:**

**Input:** n = 3

**Output:** [1,2,3]

### **Constraints:**

- `1 <= n <= 1000`.
- `n` is a positive integer, so the result always contains at least one element.

## 💻 Accepted solution

**python**

```python
class Solution:
    def printNumbers(self, n: int) -> list[int]:
        res = []
        for i in range(1,n+1):
            res.append(i)
        return res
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
| **Platform problem ID** | print-numbers-from-1-to-n |
| **Canonical problem ID** | print-1-to-n |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Loops |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/print-1-to-n |
| **Language** | python |
| **Approach** | Simple Append |
| **Verdict** | Accepted |
| **Tests passed** | 36/36 |
| **Failed tests** | 0 |
| **Runtime** | 1.24 ms |
| **Memory** | 12.72 MB |
| **Last synced** | 2026-12-26 |

</details>

---
*Automatically synced by Code-push.*
