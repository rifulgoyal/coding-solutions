<div align="center">

# Leap Year Check

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/leap-year-check) 

</div>

## 📝 Problem statement

Given an integer `year`, determine whether it is a leap year.

Return `true` if `year` is a leap year and `false` otherwise.

A year is a leap year if it is divisible by 4, except for century years (those divisible by 100), which are leap years only when they are also divisible by 400.

### **Example 1:**

**Input:** year = 2000

**Output:** true

### **Example 2:**

**Input:** year = 1900

**Output:** false

### **Constraints:**

- `year` is a positive integer.

## 💻 Accepted solution

**python**

```python
class Solution:
    def isLeapYear(self, year: int) -> bool:
        if (year % 4 == 0 and (year % 100 != 0 or year % 400 == 0 )):
            return True
        return False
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
| **Platform problem ID** | leap-year-check |
| **Canonical problem ID** | leap-year-check |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Conditionals |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/leap-year-check |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 6/6 |
| **Failed tests** | 0 |
| **Runtime** | 0.14 ms |
| **Memory** | 12.85 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
