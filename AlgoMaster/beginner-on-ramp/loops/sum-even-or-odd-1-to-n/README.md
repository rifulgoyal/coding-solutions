<div align="center">

# Sum of Even or Odd Numbers from 1 to N \| DSA

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/sum-even-or-odd-1-to-n) 

</div>

## 📝 Problem statement

Given an integer `n` and a string `parity` that is either `"even"` or `"odd"`, return the sum of all numbers of that parity from 1 to `n` inclusive.

For example, when `n` is 10 and `parity` is `"even"`, the numbers in range are 2, 4, 6, 8, and 10, which sum to 30. When `parity` is `"odd"`, the numbers are 1, 3, 5, 7, and 9, which sum to 25. If there is no matching number in the range, return `0`.

### **Example 1:**

**Input:** n = 10, parity = "even"

**Output:** 30

The even numbers from 1 to 10 are 2, 4, 6, 8, and 10. They add up to 30.

### **Example 2:**

**Input:** n = 9, parity = "odd"

**Output:** 25

The odd numbers from 1 to 9 are 1, 3, 5, 7, and 9, which sum to 25.

### **Constraints:**

- `0 <= n <= 10000`.
- `parity` is always either `"even"` or `"odd"`.
- The sum fits comfortably in a 32-bit signed integer for the given range. For much larger values of `n`, switch to a 64-bit type to avoid overflow.

## 💻 Accepted solution

**python**

```python
class Solution:
    def sum_by_parity(self, n: int, parity: str) -> int:
        if parity == "even":
            count = 2
            total = 0
            for i in range(n):
                if count > n:
                    break
                total += count
                count += 2
            return total
        else:
            count = 1
            total = 0
            for i in range(n):
                if count > n:
                    break
                total += count
                count += 2
            return total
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
| **Platform problem ID** | sum-of-even-or-odd-numbers-from-1-to-n |
| **Canonical problem ID** | sum-even-or-odd-1-to-n |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Loops |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/sum-even-or-odd-1-to-n |
| **Language** | python |
| **Approach** | Approach 4 |
| **Verdict** | Accepted |
| **Tests passed** | 45/45 |
| **Failed tests** | 0 |
| **Runtime** | 1.99 ms |
| **Memory** | 12.98 MB |
| **Last synced** | 2026-12-26 |

</details>

---
*Automatically synced by Code-push.*
