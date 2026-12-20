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

**java**

```java
class Solution {
    public String evenOrOdd(int n) {
         if (n % 2 == 0){
            return "Even";
         }
        else{
            return "Odd";
        }
    }
}
```

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
- [`solution.java`](./solution.java)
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
| **Language** | java |
| **Verdict** | Accepted |
| **Tests passed** | 6/6 |
| **Failed tests** | 0 |
| **Runtime** | 10.39 ms |
| **Memory** | 20.86 MB |
| **Last synced** | 2026-12-20 |

</details>

---
*Automatically synced by Code-push.*
