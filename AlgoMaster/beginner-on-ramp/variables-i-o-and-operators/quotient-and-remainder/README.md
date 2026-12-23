<div align="center">

# Quotient and Remainder of a Division

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/quotient-and-remainder) 

</div>

## 📝 Problem statement

Given two integers `dividend` and `divisor`, return an array `[quotient, remainder]` where `quotient` is the result of integer division (`dividend / divisor` keeping only the whole part) and `remainder` is what is left over (`dividend % divisor`).

The two values always satisfy the relationship `dividend = divisor * quotient + remainder`.

### **Example 1:**

**Input:** dividend = 17, divisor = 5

**Output:** [3,2]

### **Example 2:**

**Input:** dividend = 3, divisor = 8

**Output:** [0,3]

### **Constraints:**

- `divisor != 0`
- Both values fit in the 32-bit signed integer range: `-2^31 <= dividend, divisor <= 2^31 - 1`

## 💻 Accepted solution

**python**

```python
class Solution:
    def divide(self, dividend: int, divisor: int) -> list[int]:
        return [(dividend//divisor), dividend % divisor]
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
| **Platform problem ID** | quotient-and-remainder-of-a-division |
| **Canonical problem ID** | quotient-and-remainder |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Variables, I/O and Operators |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/quotient-and-remainder |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 8/8 |
| **Failed tests** | 0 |
| **Runtime** | 0.27 ms |
| **Memory** | 12.62 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
