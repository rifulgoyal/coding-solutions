<div align="center">

# Absolute Value Without Built-in

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/absolute-value) 

</div>

## 📝 Problem statement

Given an integer `n`, return its absolute value without using any built-in absolute value function (such as `Math.abs`, `abs`, or `fabs`).

The absolute value of a number is its distance from zero, so it is always non-negative. For example, the absolute value of `-5` is `5`, and the absolute value of `5` is also `5`.

### **Example 1:**

**Input:** n = -5

**Output:** 5

### **Example 2:**

**Input:** n = 42

**Output:** 42

### **Constraints:**

- `-2^31 <= n <= 2^31 - 1`
- The input fits in a 32-bit signed integer.

## 💻 Accepted solution

**python**

```python
class Solution:
    def absolute_value(self, n: int) -> int:
        if n > 0:
            return n
        else:
            return -n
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
| **Platform problem ID** | absolute-value-without-built-in |
| **Canonical problem ID** | absolute-value |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Variables, I/O and Operators |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/absolute-value |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 50/50 |
| **Failed tests** | 0 |
| **Runtime** | 1.36 ms |
| **Memory** | 12.84 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
