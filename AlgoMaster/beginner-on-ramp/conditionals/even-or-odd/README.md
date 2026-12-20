<div align="center">

# Even or Odd

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/even-or-odd) 

</div>

## 📝 Problem statement

Given an integer `n`, determine whether it is even or odd.

Return the string `"Even"` if `n` is divisible by 2, and `"Odd"` otherwise.

### **Example 1:**

**Input:** n = 4

**Output:** "Even"

### **Example 2:**

**Input:** n = -3

**Output:** "Odd"

### **Constraints:**

- `n` is an integer that fits in a 32-bit signed range.
- `n` can be negative, zero, or positive.

## 💻 Accepted solution

**python**

```python
class Solution:
    def evenOrOdd(self, n: int) -> str:
        if n % 2 == 0:
            return "Even"
        else:
            return "Odd"
```

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
- [`solution.java`](./solution.java)
- [`solution.py`](./solution.py)
<!-- SOLUTION-FILES:END -->

<details>
<summary>📋 Problem and submission metadata</summary>

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Platform problem ID** | even-or-odd |
| **Canonical problem ID** | even-or-odd |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Conditionals |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/even-or-odd |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 47/47 |
| **Failed tests** | 0 |
| **Runtime** | 0.44 ms |
| **Memory** | 12.84 MB |
| **Last synced** | 2026-12-20 |

</details>

---
*Automatically synced by Code-push.*
