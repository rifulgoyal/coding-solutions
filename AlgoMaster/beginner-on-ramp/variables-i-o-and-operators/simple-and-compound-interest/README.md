<div align="center">

# Simple Interest and Compound Interest \| DSA

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/simple-and-compound-interest) 

</div>

## 📝 Problem statement

Given three numbers `principal`, `rate`, and `time`, return a two-element array `[simpleInterest, compoundInterest]`.

The simple interest is the interest earned on the original principal only:

`simpleInterest = principal * rate * time / 100`

The compound interest is the interest earned when each year's interest is added back to the balance, so the next year earns interest on a larger amount. With interest compounded annually:

`compoundInterest = principal * (1 + rate/100)^time - principal`

Round each value to two decimal places.

### **Example 1:**

**Input:** principal = 1000, rate = 5, time = 2

**Output:** [100,102.5]

### **Example 2:**

**Input:** principal = 10000, rate = 12, time = 2

**Output:** [2400,2544]

### **Constraints:**

- `principal > 0`
- `rate >= 0`
- `time >= 0` (integer number of years)

## 💻 Accepted solution

**python**

```python
class Solution:
    def interest(self, principal: float, rate: float, time: float) -> list[float]:
        s = ( principal * rate * time )/ 100
        c = principal * (1 + rate/100) ** time - principal
        return [round(s,2) , round(c,2)]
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
| **Platform problem ID** | simple-interest-and-compound-interest |
| **Canonical problem ID** | simple-and-compound-interest |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Variables, I/O and Operators |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/simple-and-compound-interest |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 48/48 |
| **Failed tests** | 0 |
| **Runtime** | 1.7 ms |
| **Memory** | 12.85 MB |
| **Last synced** | 2026-12-22 |

</details>

---
*Automatically synced by Code-push.*
